import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Camera, Download, FlipHorizontal, ImagePlus, RotateCcw, SwitchCamera, X } from 'lucide-react'
import TemplateCanvas from '@/components/templates/TemplateCanvas'
import { useCamera } from '@/hooks/useCamera'
import { useSound } from '@/hooks/useSound'
import { useSelectedTemplate } from '@/contexts/TemplateContext'
import { usePhotoSession } from '@/contexts/SessionContext'
import { allTemplates, categories, getTemplate } from '@/templates'
import { CATEGORY_LABELS } from '@/types/template'
import { RESOLUTIONS, type ResolutionKey } from '@/services/camera.service'
import type { PhotoSource } from '@/engine/canvasRenderer'
import { downloadBlob, exportStrip, type ExportFormat } from '@/engine/exportImage'

const SHOT_OPTIONS = [2, 3, 4, 6]
const TIMER_OPTIONS = [3, 5, 10]

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('bad image'))
    }
    img.src = url
  })
}

export default function RealtimeBooth() {
  const camera = useCamera()
  const { play } = useSound()
  const { selected, select } = useSelectedTemplate()
  const session = usePhotoSession()
  const navigate = useNavigate()
  const location = useLocation()
  const tpl = selected ?? getTemplate('seoul-diary')!

  const restoreResult = (location.state as { restoreRealtimeResult?: boolean } | null)?.restoreRealtimeResult
  const [phase, setPhase] = useState<'setup' | 'result'>(() => restoreResult && session.photos.length ? 'result' : 'setup')
  const [shotCount, setShotCount] = useState(4)
  const [timer, setTimer] = useState(3)
  const [busy, setBusy] = useState(false)
  const [secs, setSecs] = useState<number | null>(null)
  const [taken, setTaken] = useState(0)
  const [flash, setFlash] = useState(false)
  const [photos, setPhotos] = useState<PhotoSource[]>(() => restoreResult ? session.photos : [])
  const [footer, setFooter] = useState(() => restoreResult ? session.footer : '')
  const [notice, setNotice] = useState('')
  const [exporting, setExporting] = useState(false)
  const runId = useRef(0)

  // Batalkan sesi yang sedang berjalan saat halaman ditinggalkan.
  useEffect(
    () => () => {
      runId.current++
    },
    [],
  )

  const finish = useCallback(
    (shots: PhotoSource[]) => {
      camera.stop()
      const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
      setFooter(date)
      session.setSession(shots, date)
      setPhotos(shots)
      setPhase('result')
      play('done')
    },
    [camera, play, session],
  )

  const startSession = async () => {
    if (busy || camera.status !== 'ready') return
    const mine = ++runId.current
    const alive = () => mine === runId.current
    setNotice('')
    setBusy(true)
    setTaken(0)
    play('start')
    const shots: HTMLCanvasElement[] = []
    try {
      for (let i = 0; i < shotCount; i++) {
        for (let s = timer; s > 0; s--) {
          setSecs(s)
          play('tick')
          await wait(1000)
          if (!alive()) return
        }
        setSecs(null)
        play('shutter')
        setFlash(true)
        const frame = camera.capture()
        if (!frame) throw new Error('frame')
        shots.push(frame)
        setTaken(i + 1)
        await wait(300)
        if (!alive()) return
        setFlash(false)
        if (i < shotCount - 1) {
          await wait(700)
          if (!alive()) return
        }
      }
      finish(shots)
    } catch {
      if (alive()) setNotice('Could not capture a photo. Check that the camera preview is showing, then try again.')
    } finally {
      if (alive()) {
        setBusy(false)
        setSecs(null)
        setFlash(false)
      }
    }
  }

  const cancelSession = () => {
    runId.current++
    setBusy(false)
    setSecs(null)
    setFlash(false)
    setTaken(0)
  }

  const onUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length < shotCount) {
      setNotice(`Choose ${shotCount} photos to fill the strip (you chose ${files.length}).`)
      return
    }
    try {
      const imgs = await Promise.all(files.slice(0, shotCount).map(loadImage))
      setNotice('')
      finish(imgs)
    } catch {
      setNotice('One of those files could not be opened as an image.')
    }
  }

  const retake = () => {
    setPhotos([])
    setPhase('setup')
    setNotice('')
    void camera.start()
  }

  const download = async (format: ExportFormat) => {
    setExporting(true)
    try {
      const blob = await exportStrip(tpl, photos, { count: photos.length, footerText: footer, format })
      downloadBlob(blob, `yountbooth-${tpl.id}.${format}`)
      play('click')
    } catch {
      setNotice('Could not export the image. Try again.')
    } finally {
      setExporting(false)
    }
  }

  const templatePicker = (
    <label className="field">
      <span>Template</span>
      <select value={tpl.id} onChange={(e) => select(e.target.value)} disabled={busy}>
        {categories.map((c) => (
          <optgroup key={c} label={CATEGORY_LABELS[c]}>
            {allTemplates.filter((t) => t.category === c).map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  )

  if (phase === 'result') {
    return (
      <section className="booth-page">
        <h1 className="display">Your photo strip</h1>
        <div className="result">
          <div className="result-strip">
            <TemplateCanvas template={tpl} count={photos.length} scale={0.7} photos={photos} footerText={footer} />
          </div>
          <div className="result-side">
            {templatePicker}
            <div className="btn-row">
              <button type="button" className="btn btn-primary" onClick={() => download('png')} disabled={exporting}>
                <Download size={16} /> Download PNG
              </button>
              <button type="button" className="btn btn-cream" onClick={() => download('jpg')} disabled={exporting}>
                <Download size={16} /> Download JPG
              </button>
            </div>
            <button type="button" className="btn btn-ghost" onClick={retake}>
              <RotateCcw size={16} /> Retake all photos
            </button>
            <button
              type="button"
              className="btn btn-cream"
              onClick={() => {
                session.setSession(photos, footer)
                window.setTimeout(() => navigate('/editor', { state: { backTo: '/real-time', restoreRealtimeResult: true } }), 0)
              }}
            >Edit and decorate</button>
            <Link to="/templates" className="text-link">Browse all templates</Link>
            {notice && <p className="notice" role="alert">{notice}</p>}
          </div>
        </div>
      </section>
    )
  }

  const ready = camera.status === 'ready'

  return (
    <section className="booth-page">
      <h1 className="display">Real-Time Booth</h1>
      <p className="lead">Your camera, your moment, your memories.</p>

      <div className="booth-grid">
        <div>
          <div className="stage">
            <video
              ref={camera.setVideo}
              className={`stage-video ${camera.mirror ? 'is-mirror' : ''}`}
              playsInline
              muted
              autoPlay
            />
            {!ready && (
              <div className="stage-empty">
                {camera.status === 'starting' && <p>Starting camera…</p>}
                {camera.status === 'idle' && (
                  <>
                    <Camera size={36} aria-hidden="true" />
                    <p>Turn on your camera to see yourself here. Nothing is uploaded or saved.</p>
                    <button type="button" className="btn btn-primary" onClick={() => { play('click'); void camera.start() }}>
                      Enable camera
                    </button>
                  </>
                )}
                {camera.status === 'error' && (
                  <>
                    <p role="alert">{camera.error?.message}</p>
                    <button type="button" className="btn btn-primary" onClick={() => void camera.start()}>
                      Try again
                    </button>
                  </>
                )}
              </div>
            )}
            <AnimatePresence>
              {secs !== null && (
                <motion.div
                  key={`${taken}-${secs}`}
                  className="count"
                  initial={{ scale: 1.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  aria-live="assertive"
                >
                  {secs}
                </motion.div>
              )}
            </AnimatePresence>
            {flash && <motion.div className="flash" initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} transition={{ duration: 0.4 }} />}
            {busy && <div className="shot-label">Photo {Math.min(taken + 1, shotCount)} of {shotCount}</div>}
          </div>

          <div className="stage-controls">
            {busy ? (
              <button type="button" className="btn btn-ghost" onClick={cancelSession}>
                <X size={16} /> Cancel
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={startSession} disabled={!ready}>
                Start ({shotCount} photos)
              </button>
            )}
            <button type="button" className="icon-btn" onClick={() => camera.switchFacing()} disabled={busy || !ready} aria-label="Switch front and rear camera">
              <SwitchCamera size={20} />
            </button>
            <button type="button" className={`icon-btn ${camera.mirror ? 'is-on' : ''}`} onClick={() => camera.setMirror((m) => !m)} disabled={busy} aria-pressed={camera.mirror} aria-label="Mirror preview">
              <FlipHorizontal size={20} />
            </button>
          </div>
          {notice && <p className="notice" role="alert">{notice}</p>}
        </div>

        <aside className="panel" aria-label="Booth settings">
          <fieldset className="field" disabled={busy}>
            <legend>Photos</legend>
            <div className="chips">
              {SHOT_OPTIONS.map((n) => (
                <button key={n} type="button" className={`chip ${shotCount === n ? 'is-on' : ''}`} aria-pressed={shotCount === n} onClick={() => setShotCount(n)}>{n}</button>
              ))}
            </div>
          </fieldset>
          <fieldset className="field" disabled={busy}>
            <legend>Countdown</legend>
            <div className="chips">
              {TIMER_OPTIONS.map((n) => (
                <button key={n} type="button" className={`chip ${timer === n ? 'is-on' : ''}`} aria-pressed={timer === n} onClick={() => setTimer(n)}>{n}s</button>
              ))}
            </div>
          </fieldset>
          {templatePicker}
          <label className="field">
            <span>Quality</span>
            <select value={camera.resolution} onChange={(e) => camera.setResolution(e.target.value as ResolutionKey)} disabled={busy}>
              {(Object.keys(RESOLUTIONS) as ResolutionKey[]).map((k) => (
                <option key={k} value={k}>{RESOLUTIONS[k].label}</option>
              ))}
            </select>
          </label>
          {camera.devices.length > 1 && (
            <label className="field">
              <span>Camera</span>
              <select value={camera.deviceId ?? ''} onChange={(e) => camera.setDeviceId(e.target.value || undefined)} disabled={busy}>
                <option value="">Automatic</option>
                {camera.devices.map((d, i) => (
                  <option key={d.deviceId} value={d.deviceId}>{d.label || `Camera ${i + 1}`}</option>
                ))}
              </select>
            </label>
          )}
          <div className="panel-preview">
            <TemplateCanvas template={tpl} count={shotCount} scale={0.3} />
          </div>
          <label className="btn btn-ghost file-btn">
            <ImagePlus size={16} /> Upload {shotCount} photos instead
            <input type="file" accept="image/*" multiple hidden onChange={onUpload} disabled={busy} />
          </label>
        </aside>
      </div>
    </section>
  )
}
