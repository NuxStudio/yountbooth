import { useEffect, useRef, useState } from 'react'
import { Room as LKRoom, RoomEvent, type Participant } from 'livekit-client'
import { fetchLiveKitToken } from '@/services/livekit'

export type LKStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'disconnected' | 'error'

const EVENTS = [
  RoomEvent.ParticipantConnected, RoomEvent.ParticipantDisconnected, RoomEvent.TrackSubscribed,
  RoomEvent.TrackUnsubscribed, RoomEvent.TrackPublished, RoomEvent.TrackUnpublished,
  RoomEvent.LocalTrackPublished, RoomEvent.LocalTrackUnpublished, RoomEvent.TrackMuted, RoomEvent.TrackUnmuted,
] as const

export function useLiveKit(roomId: string | undefined, deviceId?: string) {
  const [participants, setParticipants] = useState<Participant[]>([])
  const [status, setStatus] = useState<LKStatus>('idle')
  const [error, setError] = useState('')
  const [cameraError, setCameraError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const device = useRef(deviceId)
  device.current = deviceId

  useEffect(() => {
    if (!roomId) return
    let cancelled = false
    const room = new LKRoom({ adaptiveStream: true, dynacast: true })
    const refresh = () => setParticipants([room.localParticipant, ...Array.from(room.remoteParticipants.values())])

    EVENTS.forEach((ev) => room.on(ev, refresh))
    room.on(RoomEvent.Reconnecting, () => setStatus('reconnecting'))
    room.on(RoomEvent.Reconnected, () => { setStatus('connected'); refresh() })
    room.on(RoomEvent.Disconnected, () => { if (!cancelled) setStatus('disconnected') })

    void (async () => {
      try {
        setStatus('connecting')
        const { token, url } = await fetchLiveKitToken(roomId)
        if (cancelled) return
        await room.connect(url, token)
        if (cancelled) { void room.disconnect(); return }
        setStatus('connected')
        refresh()
        try {
          await room.localParticipant.setCameraEnabled(true, device.current ? { deviceId: device.current } : undefined)
          setCameraError('')
        } catch {
          setCameraError('Your camera could not be turned on. Allow camera access in the browser and reload this page.')
        }
        refresh()
      } catch (e) {
        if (cancelled) return
        setStatus('error')
        const message = e instanceof Error ? e.message : 'Could not connect to the video room.'
        setError(message.includes('Could not fetch region settings')
          ? 'LiveKit rejected the API key for this project/domain. Create the key inside the LiveKit project that owns your project URL, then update Supabase secrets.'
          : message)
      }
    })()

    return () => {
      cancelled = true
      void room.disconnect()
    }
  }, [roomId, attempt])

  const retry = () => setAttempt((v) => v + 1)

  return { participants, status, error, cameraError, retry }
}
