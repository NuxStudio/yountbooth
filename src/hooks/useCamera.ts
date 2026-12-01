import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CameraError, listVideoInputs, openCamera, stopStream,
  type Facing, type ResolutionKey,
} from '@/services/camera.service'

export type CameraStatus = 'idle' | 'starting' | 'ready' | 'error'

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const ticket = useRef(0)
  const wanted = useRef(false)

  const [status, setStatus] = useState<CameraStatus>('idle')
  const [error, setError] = useState<CameraError | null>(null)
  const [facing, setFacing] = useState<Facing>('user')
  const [deviceId, setDeviceId] = useState<string | undefined>(undefined)
  const [resolution, setResolution] = useState<ResolutionKey>('720')
  const [mirror, setMirror] = useState(true)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])

  // Ref callback: stream otomatis terpasang walau elemen <video> baru muncul belakangan.
  const setVideo = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el
    if (el && streamRef.current) {
      el.srcObject = streamRef.current
      void el.play().catch(() => undefined)
    }
  }, [])

  const start = useCallback(async () => {
    wanted.current = true
    const mine = ++ticket.current
    stopStream(streamRef.current)
    streamRef.current = null
    setStatus('starting')
    setError(null)
    try {
      const stream = await openCamera({ facing, deviceId, resolution })
      if (mine !== ticket.current) {
        stopStream(stream)
        return
      }
      streamRef.current = stream
      const v = videoRef.current
      if (v) {
        v.srcObject = stream
        await v.play().catch(() => undefined)
      }
      setStatus('ready')
      setDevices(await listVideoInputs())
    } catch (e) {
      if (mine !== ticket.current) return
      setError(e instanceof CameraError ? e : new CameraError('unknown', 'The camera could not be started.'))
      setStatus('error')
    }
  }, [facing, deviceId, resolution])

  const stop = useCallback(() => {
    wanted.current = false
    ticket.current++
    stopStream(streamRef.current)
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setStatus('idle')
  }, [])

  // Kamera sudah menyala lalu pengguna ganti kamera/resolusi: mulai ulang otomatis.
  useEffect(() => {
    if (wanted.current) void start()
  }, [start])

  // Matikan semua track saat meninggalkan halaman.
  useEffect(
    () => () => {
      ticket.current++
      stopStream(streamRef.current)
      streamRef.current = null
    },
    [],
  )

  const switchFacing = useCallback(() => {
    setDeviceId(undefined)
    setFacing((f) => {
      const next: Facing = f === 'user' ? 'environment' : 'user'
      setMirror(next === 'user')
      return next
    })
  }, [])

  const capture = useCallback((): HTMLCanvasElement | null => {
    const v = videoRef.current
    if (!v || !v.videoWidth || !v.videoHeight) return null
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    const ctx = c.getContext('2d')
    if (!ctx) return null
    if (mirror) {
      ctx.translate(c.width, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(v, 0, 0)
    return c
  }, [mirror])

  return {
    setVideo, status, error, start, stop, capture,
    facing, switchFacing, deviceId, setDeviceId,
    resolution, setResolution, mirror, setMirror, devices,
  }
}
