import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import NotConfigured from '@/components/room/NotConfigured'
import { useAuth } from '@/contexts/AuthContext'
import { useSelectedTemplate } from '@/contexts/TemplateContext'
import { allTemplates, categories } from '@/templates'
import { CATEGORY_LABELS } from '@/types/template'
import { LOOKS, type LookKey } from '@/engine/filterEngine'
import { createRoom, friendlyError } from '@/services/room.service'

export default function CreateRoom() {
  const { configured, ensureUser } = useAuth()
  const { selected, select } = useSelectedTemplate()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [shots, setShots] = useState(4)
  const [timer, setTimer] = useState(3)
  const [max, setMax] = useState(2)
  const [look, setLook] = useState<LookKey>('original')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const templateId = selected?.id ?? 'seoul-diary'

  if (!configured) return <NotConfigured what="Create Room" />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    let timeoutId: number | undefined
    try {
      await Promise.race([
        ensureUser(),
        new Promise<never>((_, reject) => {
          timeoutId = window.setTimeout(() => reject(new Error('room_request_timeout')), 20000)
        }),
      ])
      const room = await Promise.race([
        createRoom({ templateId, shots, timer, look, max, name: name.trim() || 'Host' }),
        new Promise<never>((_, reject) => {
          window.setTimeout(() => reject(new Error('room_request_timeout')), 20000)
        }),
      ])
      navigate(`/ldr/room/${room.code}`, { replace: true, state: { room } })
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      if (timeoutId) window.clearTimeout(timeoutId)
      setBusy(false)
    }
  }

  return (
    <section className="page-narrow">
      <h1 className="display">Create Room</h1>
      <form className="stack" onSubmit={submit}>
        <label className="field"><span>Your name</span>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Host" />
        </label>
        <label className="field"><span>Template</span>
          <select value={templateId} onChange={(e) => select(e.target.value)}>
            {categories.map((c) => (
              <optgroup key={c} label={CATEGORY_LABELS[c]}>
                {allTemplates.filter((t) => t.category === c).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <fieldset className="field"><legend>Photos</legend>
          <div className="chips">{[2, 3, 4, 6].map((n) => <button key={n} type="button" className={`chip ${shots === n ? 'is-on' : ''}`} aria-pressed={shots === n} onClick={() => setShots(n)}>{n}</button>)}</div>
        </fieldset>
        <fieldset className="field"><legend>Countdown</legend>
          <div className="chips">{[3, 5, 10].map((n) => <button key={n} type="button" className={`chip ${timer === n ? 'is-on' : ''}`} aria-pressed={timer === n} onClick={() => setTimer(n)}>{n}s</button>)}</div>
        </fieldset>
        <fieldset className="field"><legend>People in the room</legend>
          <div className="chips">{[2, 3, 4].map((n) => <button key={n} type="button" className={`chip ${max === n ? 'is-on' : ''}`} aria-pressed={max === n} onClick={() => setMax(n)}>{n}</button>)}</div>
        </fieldset>
        <label className="field"><span>Look</span>
          <select value={look} onChange={(e) => setLook(e.target.value as LookKey)}>
            {(Object.keys(LOOKS) as LookKey[]).map((k) => <option key={k} value={k}>{LOOKS[k].label}</option>)}
          </select>
        </label>
        <p className="muted small">Rooms last 6 hours. Everyone in the room sees each other on live video, and the photos taken are kept only until the room expires.</p>
        {error && <p className="notice" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create room'}</button>
      </form>
    </section>
  )
}
