import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { getTemplate } from '@/templates'
import type { TemplateConfig } from '@/types/template'

interface TemplateState {
  selected: TemplateConfig | undefined
  select: (id: string) => void
}

const Ctx = createContext<TemplateState | null>(null)
const KEY = 'yountbooth:template'

function readInitial(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

/** Template yang dipilih dipakai bersama oleh mode Real-Time dan LDR. */
export function TemplateProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string | null>(readInitial)

  const select = useCallback((next: string) => {
    setId(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* abaikan */
    }
  }, [])

  const value = useMemo(() => ({ selected: getTemplate(id), select }), [id, select])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSelectedTemplate(): TemplateState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSelectedTemplate harus dipakai di dalam TemplateProvider')
  return v
}
