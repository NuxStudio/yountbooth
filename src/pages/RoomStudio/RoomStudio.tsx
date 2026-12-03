import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Copy, Download, LogOut, MessageCircle, Play } from 'lucide-react'
import NotConfigured from '@/components/room/NotConfigured'
import VideoTile from '@/components/room/VideoTile'
import TemplateCanvas from '@/components/templates/TemplateCanvas'
import { useAuth } from '@/contexts/AuthContext'
import { useSound } from '@/hooks/useSound'
import { useLiveKit } from '@/hooks/useLiveKit'
import { useRoom } from '@/hooks/useRoom'
import { DEFAULT_ADJUST, DEFAULT_CROP, LOOKS, processPhoto, type LookKey } from '@/engine/filterEngine'
import { composeSplitFrame } from '@/engine/photoComposer'
import { downloadBlob, exportStrip, type ExportFormat } from '@/engine/exportImage'
import {
  finishSession, friendlyError, GAP_MS, getLatestSession, inviteLink, listParticipants, serverClockOffset,
  startSession, updateRoom, type BoothSession,
} from '@/services/room.service'
import { downloadShot, listShots, uploadShot } from '@/services/storage.service'
import { supabase } from '@/services/supabase'
import { allTemplates, categories, getTemplate } from '@/templates'
import { CATEGORY_LABELS } from '@/types/template'
import { DEVICE_KEY } from '@/pages/JoinRoom/JoinRoom'
import { usePhotoSession } from '@/contexts/SessionContext'
import { useSelectedTemplate } from '@/contexts/TemplateContext'

const POSES = ['', 'Heart hands together', 'Back to back', 'Peace sign', 'Funny faces', 'Lean in close', 'Blow a kiss', 'Wave at each other']
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

type Phase = 'idle' | 'running' | 'composing' | 'done'

export default function RoomStudio() {
  const { code = '' } = useParams()
  const navigate = useNavigate()
  const { configured, ensureUser } = useAuth()
  const { play } = useSound()
  const { photos: sessionPhotos, setSession } = usePhotoSession()
  const { select } = useSelectedTemplate()

  const [ready, setReady] = useState(false)
  const [fatal, setFatal] = useState('')

  useEffect(() => {
    if (!configured) return
    let cancelled = false
    let timer: number | undefined
    Promise.race([
      ensureUser(),
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error('room_request_timeout')), 12000)
      }),
    ]).then(() => {
      if (!cancelled) setReady(true)
    }).catch((e) => {
      if (!cancelled) setFatal(friendlyError(e))
    }).finally(() => {
      if (timer) window.clearTimeout(timer)
    })
    return () => { cancelled = true }
  }, [configured, ensureUser])

  const location = useLocation()
  const initialRoom = (location.state as { room?: import('@/services/room.service').Room } | null)?.room
  const restoreLdrResult = (location.state as { restoreLdrResult?: boolean } | null)?.restoreLdrResult
  const { room, participants, loading, notMember, error: roomError, refresh, isHost, userId } = useRoom(ready ? code : undefined, initialRoom)
  const deviceId = useMemo(() => { try { return sessionStorage.getItem(DEVICE_KEY) ?? undefined } catch { return undefined } }, [])
  const lk = useLiveKit(room?.id, deviceId)

  const [phase, setPhase] = useState<Phase>(() => restoreLdrResult && sessionPhotos.length ? 'done' : 'idle')
  const [secs, setSecs] = useState<number | null>(null)
  const [hint, setHint] = useState('')
  const [flash, setFlash] = useState(false)
  const [strip, setStrip] = useState<HTMLCanvasElement[]>(() => restoreLdrResult ? sessionPhotos as HTMLCanvasElement[] : [])
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState(false)
  const [exporting, setExporting] = useState(false)

  const localVideo = useRef<HTMLVideoElement | null>(null)
  const setLocalVideo = useCallback((el: HTMLVideoElement | null) => { localVideo.current = el }, [])
  const handled = useRef(new Set<string>())
  const offsetRef = useRef(0)
  const live = useRef({ room, lk: lk.participants, play, isHost, userId })
  live.current = { room, lk: lk.participants, play, isHost, userId }

  // Beri tahu kalau ada peserta yang terputus dari video.
  const seen = useRef(new Map<string, string>())
  useEffect(() => {
    const now = new Map(lk.participants.map((p) => [p.identity, p.name || 'Guest']))
    seen.current.forEach((name, id) => { if (!now.has(id)) setNotice(`${name} disconnected. They can rejoin with the same link.`) })
    seen.current = now
  }, [lk.participants])

  useEffect(() => { if (notMember) navigate(`/ldr/join/${code}`, { replace: true }) }, [notMember, navigate, code])

  const captureLocal = (): Promise<Blob | null> => {
    const v = localVideo.current
    if (!v || !v.videoWidth) return Promise.resolve(null)
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    const ctx = c.getContext('2d')
    if (!ctx) return Promise.resolve(null)
    ctx.translate(c.width, 0)
    ctx.scale(-1, 1) // sama seperti pratinjau cermin
    ctx.drawImage(v, 0, 0)
    return new Promise((res) => c.toBlob((b) => res(b), 'image/jpeg', 0.9))
  }

  const compose = async (s: BoothSession, expected: string[]): Promise<HTMLCanvasElement[]> => {
    const deadline = Date.now() + 30000
    let rows = await listShots(s.id)
    for (;;) {
      const counts = new Map<string, number>()
      rows.forEach((r) => counts.set(r.user_id, (counts.get(r.user_id) ?? 0) + 1))
      if (expected.every((id) => (counts.get(id) ?? 0) >= s.shots) || Date.now() > deadline) break
      await wait(1500)
      rows = await listShots(s.id)
    }
    const order = (await listParticipants(s.room_id)).map((p) => p.user_id).filter((id) => rows.some((r) => r.user_id === id))
    const look = (live.current.room?.look ?? 'original') as LookKey
    const frames: HTMLCanvasElement[] = []
    for (let i = 0; i < s.shots; i++) {
      const imgs: ImageBitmap[] = []
      for (const uid of order) {
        const row = rows.find((r) => r.user_id === uid && r.shot_index === i)
        if (row) { try { imgs.push(await downloadShot(row.storage_path)) } catch { /* lewati foto ini */ } }
      }
      if (!imgs.length) continue
      frames.push(processPhoto(composeSplitFrame(imgs, 800, 600), DEFAULT_CROP, 800, 600, { ...DEFAULT_ADJUST, look }, i + 1))
    }
    return frames
  }

  const runSession = async (s: BoothSession) => {
    const me = live.current.userId
    if (handled.current.has(s.id) || !me) return
    handled.current.add(s.id)
    setStrip([])
    setNotice('')
    setPhase('running')
    try {
      offsetRef.current = await serverClockOffset()
      const offset = offsetRef.current
      const T0 = Date.parse(s.scheduled_at)
      const timerMs = s.timer_seconds * 1000
      const expected = live.current.lk.map((p) => p.identity)
      const uploads: Promise<void>[] = []
      live.current.play('start')
      for (let i = 0; i < s.shots; i++) {
        // Waktu foto ditentukan server (scheduled_at), bukan timer lokal, jadi semua perangkat tetap serempak.
        const captureAt = T0 + (i + 1) * timerMs + i * GAP_MS
        for (;;) {
          const left = captureAt - (Date.now() + offset)
          if (left <= 0) break
          if (left <= timerMs) { setSecs(Math.ceil(left / 1000)); setHint('') } else { setSecs(null); setHint(i === 0 ? 'Get ready…' : 'Next photo…') }
          await wait(Math.min(left, 100))
        }
        setSecs(null)
        if (Date.now() + offset - captureAt > 1500) continue // terlambat bergabung: lewati foto ini
        live.current.play('shutter')
        setFlash(true)
        setTimeout(() => setFlash(false), 300)
        const blob = await captureLocal()
        if (blob) uploads.push(uploadShot(s.room_id, s.id, me, i, blob).catch(() => setNotice('One of your photos could not be uploaded.')))
        setHint('')
      }
      setPhase('composing')
      setHint('Waiting for everyone’s photos…')
      await Promise.all(uploads)
      const frames = await compose(s, expected)
      setStrip(frames)
      setHint('')
      setPhase('done')
      live.current.play('done')
      if (frames.length === 0) setNotice('No photos arrived. Check everyone’s camera and try again.')
      if (live.current.isHost) void finishSession(s.id).catch(() => undefined)
      void refresh()
    } catch (e) {
      setPhase('idle')
      setHint('')
      setSecs(null)
      setNotice(friendlyError(e))
    }
  }
  const runRef = useRef(runSession)
  runRef.current = runSession

  const maybeRun = useCallback(async (s: BoothSession) => {
    if (s.status !== 'countdown' || handled.current.has(s.id)) return
    const offset = offsetRef.current || (await serverClockOffset())
    offsetRef.current = offset
    const span = s.shots * (s.timer_seconds * 1000 + GAP_MS) + 3000
    if (Date.now() + offset > Date.parse(s.scheduled_at) + span) return // sesi lama
    void runRef.current(s)
  }, [])

  // Sesi baru dari host: Realtime, dengan polling 2 detik sebagai cadangan.
  const roomId = room?.id
  useEffect(() => {
    if (!roomId || !ready || !supabase) return
    const client = supabase
    const ch = client
      .channel(`room-sessions-${roomId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'booth_sessions', filter: `room_id=eq.${roomId}` },
        (p) => void maybeRun(p.new as BoothSession))
      .subscribe()
    const poll = setInterval(async () => {
      try { const s = await getLatestSession(roomId); if (s) void maybeRun(s) } catch { /* coba lagi nanti */ }
    }, 500)
    return () => { clearInterval(poll); void client.removeChannel(ch) }
  }, [roomId, ready, maybeRun])

  if (!configured) return <NotConfigured what="Room" />
  if (fatal) return <section className="page-narrow"><h1 className="display">Room</h1><p className="notice" role="alert">{fatal}</p><Link to="/ldr" className="btn btn-ghost">Back</Link></section>
  if (!ready || loading || !room) return (
    <section className="page-narrow">
      <h1 className="display">Opening room…</h1>
      {roomError && <p className="notice" role="alert">{roomError}</p>}
      {roomError && <button type="button" className="btn btn-primary" onClick={() => void refresh()}>Retry</button>}
    </section>
  )

  const expired = room.status === 'expired' || new Date(room.expires_at).getTime() < Date.now()
  if (expired) {
    return (
      <section className="page-narrow">
        <h1 className="display">Room expired</h1>
        <p className="lead">This room has closed. Rooms last 6 hours.</p>
        <Link to="/ldr/create" className="btn btn-primary">Create a new room</Link>
      </section>
    )
  }

  const tpl = getTemplate(room.template_id) ?? getTemplate('seoul-diary')!
  const link = inviteLink(room.code)
  const online = new Set(lk.participants.map((p) => p.identity))
  const everyoneHere = participants.length >= 2 && participants.every((p) => online.has(p.user_id))
  const roomState = phase === 'running' ? 'Session in progress' : phase === 'composing' ? 'Making your strip…' : phase === 'done' ? 'Session complete' : everyoneHere ? 'Room ready' : 'Waiting room'
  const conn = { idle: 'Starting…', connecting: 'Connecting video…', connected: 'Connected', reconnecting: 'Reconnecting…', disconnected: 'Disconnected', error: 'Connection failed' }[lk.status]
  const busy = phase === 'running' || phase === 'composing'
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const input = document.createElement('textarea')
      input.value = link
      input.style.position = 'fixed'
      input.style.opacity = '0'
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      input.remove()
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }
  const patch = async (p: Parameters<typeof updateRoom>[1]) => { try { await updateRoom(room.id, p); await refresh() } catch (e) { setNotice(friendlyError(e)) } }
  const start = async () => {
    setNotice('')
    try { void runSession(await startSession(room.id)) } catch (e) { setNotice(friendlyError(e)) }
  }
  const download = async (format: ExportFormat) => {
    setExporting(true)
    try { downloadBlob(await exportStrip(tpl, strip, { count: strip.length, footerText: date, format }), `yountbooth-${room.code}.${format}`) } catch { setNotice('Could not export the image.') } finally { setExporting(false) }
  }

  return (
    <section className="studio">
      <div className="studio-main">
        <div className="studio-status">
          <span className={`dot ${lk.status}`} aria-hidden="true" />
          <strong>{roomState}</strong>
          <span className="muted">{conn}</span>
        </div>
        {lk.status === 'error' && (
          <div className="notice" role="alert">
            <p>{lk.error}</p>
            <button type="button" className="btn btn-primary" onClick={lk.retry}>Retry video connection</button>
          </div>
        )}
        {lk.cameraError && <p className="notice" role="alert">{lk.cameraError}</p>}

        <div className="tiles-wrap">
          <div className="tiles">
            {lk.participants.map((p) => <VideoTile key={p.identity} participant={p} local={p.identity === userId} onVideo={p.identity === userId ? setLocalVideo : undefined} />)}
          </div>
          {busy && room.pose && <div className="pose">Pose: {room.pose}</div>}
          <AnimatePresence>
            {secs !== null && phase === 'running' && (
              <motion.div key={`${secs}`} className="count" initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} aria-live="assertive">{secs}</motion.div>
            )}
          </AnimatePresence>
          {hint && <div className="hint">{hint}</div>}
          {flash && <motion.div className="flash" initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} transition={{ duration: 0.4 }} />}
        </div>

        {phase === 'done' && strip.length > 0 && (
          <div className="result">
            <div className="result-strip"><TemplateCanvas template={tpl} count={strip.length} scale={0.6} photos={strip} footerText={date} /></div>
            <div className="result-side">
              <h2 className="display">Your shared strip</h2>
              <div className="btn-row">
                <button type="button" className="btn btn-primary" onClick={() => download('png')} disabled={exporting}><Download size={16} /> PNG</button>
                <button type="button" className="btn btn-cream" onClick={() => download('jpg')} disabled={exporting}><Download size={16} /> JPG</button>
                <button
                  type="button"
                  className="btn btn-cream"
                  onClick={() => {
                    select(tpl.id)
                    setSession(strip, date)
                    navigate('/editor', { state: { backTo: `/ldr/room/${code}`, restoreLdrResult: true } })
                  }}
                >Edit and decorate</button>
              </div>
              <p className="muted small">Photos stay in this room until it expires. Download yours to keep it.</p>
            </div>
          </div>
        )}
      </div>

      <aside className="panel studio-side" aria-label="Studio controls">
        <div className="field">
          <span>Invite</span>
          <code className="invite">{link}</code>
          <div className="btn-row">
            <button type="button" className="btn btn-cream" onClick={copy}><Copy size={16} /> {copied ? 'Copied' : 'Copy link'}</button>
            <a className="btn btn-ghost" href={`https://wa.me/?text=${encodeURIComponent(`Join my YountBooth room: ${link}`)}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> WhatsApp</a>
          </div>
          <div className="room-code-row">
            <span className="muted small">Room code</span>
            <strong className="room-code">{room.code}</strong>
            <button type="button" className="chip" onClick={async () => {
              try {
                await navigator.clipboard.writeText(room.code)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              } catch {
                setNotice(`Room code: ${room.code}`)
              }
            }}>{copied ? 'Copied!' : 'Copy code'}</button>
          </div>
        </div>

        <div className="field">
          <span>People ({participants.length}/{room.max_participants})</span>
          <ul className="people">
            {participants.map((p) => (
              <li key={p.id}><span className={`dot ${online.has(p.user_id) ? 'connected' : 'disconnected'}`} aria-hidden="true" /> {p.display_name}{p.user_id === room.host_id ? ' (host)' : ''}{online.has(p.user_id) ? '' : ' - offline'}</li>
            ))}
          </ul>
        </div>

        {isHost ? (
          <>
            <label className="field"><span>Template</span>
              <select value={room.template_id} disabled={busy} onChange={(e) => void patch({ template_id: e.target.value })}>
                {categories.map((c) => (
                  <optgroup key={c} label={CATEGORY_LABELS[c]}>{allTemplates.filter((t) => t.category === c).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>
                ))}
              </select>
            </label>
            <fieldset className="field" disabled={busy}><legend>Photos</legend>
              <div className="chips">{[2, 3, 4, 6].map((n) => <button key={n} type="button" className={`chip ${room.shots === n ? 'is-on' : ''}`} aria-pressed={room.shots === n} onClick={() => void patch({ shots: n })}>{n}</button>)}</div>
            </fieldset>
            <fieldset className="field" disabled={busy}><legend>Countdown</legend>
              <div className="chips">{[3, 5, 10].map((n) => <button key={n} type="button" className={`chip ${room.timer_seconds === n ? 'is-on' : ''}`} aria-pressed={room.timer_seconds === n} onClick={() => void patch({ timer_seconds: n })}>{n}s</button>)}</div>
            </fieldset>
            <label className="field"><span>Look</span>
              <select value={room.look} disabled={busy} onChange={(e) => void patch({ look: e.target.value })}>
                {(Object.keys(LOOKS) as LookKey[]).map((k) => <option key={k} value={k}>{LOOKS[k].label}</option>)}
              </select>
            </label>
            <label className="field"><span>Pose idea</span>
              <select value={room.pose} disabled={busy} onChange={(e) => void patch({ pose: e.target.value })}>
                {POSES.map((p) => <option key={p} value={p}>{p || 'None'}</option>)}
              </select>
            </label>
            <button type="button" className="btn btn-primary" onClick={start} disabled={busy || lk.status !== 'connected'}><Play size={16} /> {phase === 'done' ? 'Start another session' : 'Start session'}</button>
            {!everyoneHere && <p className="muted small">Tip: wait until everyone shows as online before you start.</p>}
          </>
        ) : (
          <>
            <dl className="summary">
              <dt>Template</dt><dd>{tpl.name}</dd>
              <dt>Photos</dt><dd>{room.shots}</dd>
              <dt>Countdown</dt><dd>{room.timer_seconds}s</dd>
              <dt>Look</dt><dd>{LOOKS[room.look as LookKey]?.label ?? 'Original'}</dd>
              {room.pose && (<><dt>Pose</dt><dd>{room.pose}</dd></>)}
            </dl>
            <p className="muted small">The host starts the session. Your countdown will match theirs.</p>
          </>
        )}
        {notice && <p className="notice" role="status">{notice}</p>}
        {roomError && <p className="notice" role="alert">{friendlyError(roomError)}</p>}
        <Link to="/ldr" className="text-link leave"><LogOut size={14} /> Leave room</Link>
      </aside>
    </section>
  )
}
