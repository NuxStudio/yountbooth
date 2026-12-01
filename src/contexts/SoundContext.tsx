import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

interface SoundState {
  enabled: boolean
  toggle: () => void
}

const SoundContext = createContext<SoundState | null>(null)
const KEY = 'yountbooth:sound'

function readInitial(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(readInitial)

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev
      try {
        localStorage.setItem(KEY, next ? 'on' : 'off')
      } catch {
        /* storage bisa gagal (mode privat), abaikan */
      }
      return next
    })
  }, [])

  const value = useMemo(() => ({ enabled, toggle }), [enabled, toggle])
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

export function useSoundSetting(): SoundState {
  const ctx = useContext(SoundContext)
  if (!ctx) throw new Error('useSoundSetting harus dipakai di dalam SoundProvider')
  return ctx
}
