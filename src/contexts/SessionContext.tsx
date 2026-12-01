import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { PhotoSource } from '@/engine/canvasRenderer'

interface SessionState {
  photos: PhotoSource[]
  footer: string
  setSession: (photos: PhotoSource[], footer: string) => void
  clear: () => void
}

const Ctx = createContext<SessionState | null>(null)

/** Foto yang baru diambil, disimpan di memori saja (tidak ke server) untuk dibawa ke editor. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<PhotoSource[]>([])
  const [footer, setFooter] = useState('')
  const setSession = useCallback((p: PhotoSource[], f: string) => {
    setPhotos(p)
    setFooter(f)
  }, [])
  const clear = useCallback(() => setPhotos([]), [])
  const value = useMemo(() => ({ photos, footer, setSession, clear }), [photos, footer, setSession, clear])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function usePhotoSession(): SessionState {
  const v = useContext(Ctx)
  if (!v) throw new Error('usePhotoSession harus dipakai di dalam SessionProvider')
  return v
}
