import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { PhotoSource } from '@/engine/canvasRenderer'

interface SessionState {
  photos: PhotoSource[]
  footer: string
  restoring: boolean
  ready: boolean
  setSession: (photos: PhotoSource[], footer: string) => void
  clear: () => void
}

const Ctx = createContext<SessionState | null>(null)
const KEY = 'yountbooth:editor-session'

interface StoredSession { photos: string[]; footer: string }

function readStored(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? JSON.parse(raw) as StoredSession : null
  } catch {
    return null
  }
}

function photoToDataUrl(photo: PhotoSource): string {
  const canvas = document.createElement('canvas')
  const w = photo.width
  const h = photo.height
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  ctx.drawImage(photo, 0, 0, w, h)
  return canvas.toDataURL('image/jpeg', 0.92)
}

/** Foto yang baru diambil, disimpan untuk editor; refresh tidak boleh mengosongkan hasil. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [initial] = useState<StoredSession | null>(readStored)
  const [photos, setPhotos] = useState<PhotoSource[]>([])
  const [footer, setFooter] = useState(initial?.footer ?? '')
  const [restoring, setRestoring] = useState(Boolean(initial?.photos.length))
  const [ready, setReady] = useState(!initial?.photos.length)

  useEffect(() => {
    if (!initial?.photos.length) {
      setRestoring(false)
      setReady(true)
      return
    }
    setRestoring(true)
    let cancelled = false
    Promise.all(initial.photos.map((src) => new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('Could not restore photo'))
      img.src = src
    }))).then((restored) => {
      if (!cancelled) setPhotos(restored)
    }).catch(() => {
      if (!cancelled) setPhotos([])
    }).finally(() => {
      if (!cancelled) {
        setRestoring(false)
        setReady(true)
      }
    })
    return () => { cancelled = true }
  }, [initial])

  const setSession = useCallback((p: PhotoSource[], f: string) => {
    setRestoring(false)
    setReady(true)
    setPhotos(p)
    setFooter(f)
    try {
      const stored: StoredSession = { photos: p.map(photoToDataUrl).filter(Boolean), footer: f }
      sessionStorage.setItem(KEY, JSON.stringify(stored))
    } catch {
      // Browser storage penuh atau tidak tersedia: tetap pertahankan foto di memori.
    }
  }, [])

  const clear = useCallback(() => {
    setPhotos([])
    setFooter('')
    setRestoring(false)
    setReady(true)
    try { sessionStorage.removeItem(KEY) } catch { /* abaikan */ }
  }, [])

  const value = useMemo(() => ({ photos, footer, restoring, ready, setSession, clear }), [photos, footer, restoring, ready, setSession, clear])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function usePhotoSession(): SessionState {
  const v = useContext(Ctx)
  if (!v) throw new Error('usePhotoSession harus dipakai di dalam SessionProvider')
  return v
}
