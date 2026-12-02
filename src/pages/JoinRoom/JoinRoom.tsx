import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import NotConfigured from '@/components/room/NotConfigured'
import { useAuth } from '@/contexts/AuthContext'
import { useCamera } from '@/hooks/useCamera'
import { friendlyError, joinRoom } from '@/services/room.service'

export const DEVICE_KEY = 'yountbooth:deviceId'

export default function JoinRoom() {
  const { code = '' } = useParams()
  const { configured, ensureUser } = useAuth()
  const navigate = useNavigate()
  const camera = useCamera()
  const [name, setName] = useState('')
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { try { sessionStorage.removeItem(DEVICE_KEY) } catch { /* abaikan */ } }, [])

  if (!configured) return <NotConfigured what="Join Room" />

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
        joinRoom(code, name.trim() || 'Guest'),
        new Promise<never>((_, reject) => {
          timeoutId = window.setTimeout(() => reject(new Error('room_request_timeout')), 20000)
        }),
      ])
      const used = camera.deviceId
      camera.stop() // lepas kamera supaya LiveKit bisa memakainya
      try { if (used) sessionStorage.setItem(DEVICE_KEY, used) } catch { /* abaikan */ }
      navigate(`/ldr/room/${room.code}`, { replace: true, state: { room } })
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      if (timeoutId) window.clearTimeout(timeoutId)
      setBusy(false)
    }
  }

  return (
    <section className="booth-page">
      <h1 className="display">Join room {code.toUpperCase()}</h1>
      <div className="booth-grid">
        <div>
          <div className="stage">
            <video ref={camera.setVideo} className="stage-video is-mirror" playsInline muted autoPlay />
            {camera.status !== 'ready' && (
              <div className="stage-empty">
                {camera.status === 'starting' && <p>Starting camera…</p>}
                {camera.status === 'idle' && (<><p>Check your camera before you join. Nothing is sent until you join.</p><button type="button" className="btn btn-primary" onClick={() => void camera.start()}>Enable camera</button></>)}
                {camera.status === 'error' && (<><p role="alert">{camera.error?.message}</p><button type="button" className="btn btn-primary" onClick={() => void camera.start()}>Try again</button></>)}
              </div>
            )}
          </div>
        </div>
        <form className="panel" onSubmit={submit}>
          <label className="field"><span>Your name</span>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Guest" required />
          </label>
          {camera.devices.length > 1 && (
            <label className="field"><span>Camera</span>
              <select value={camera.deviceId ?? ''} onChange={(e) => camera.setDeviceId(e.target.value || undefined)}>
                <option value="">Automatic</option>
                {camera.devices.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || `Camera ${i + 1}`}</option>)}
              </select>
            </label>
          )}
          <label className="check">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>I agree to share my camera live with the people in this room, and that the photos we take are stored privately until the room expires.</span>
          </label>
          {error && <p className="notice" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={busy || !agree || !name.trim()}>{busy ? 'Joining…' : 'Join room'}</button>
        </form>
      </div>
    </section>
  )
}
