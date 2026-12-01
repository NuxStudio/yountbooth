import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/services/supabase'

const KEY = 'yountbooth:favorites'

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function write(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids))
  } catch {
    /* abaikan */
  }
}

/** Favorit disimpan di perangkat; kalau sudah login (bukan tamu) juga disinkronkan ke akun. */
export function useFavorites() {
  const { user, isAnonymous } = useAuth()
  const [ids, setIds] = useState<string[]>(read)
  const registeredId = user && !isAnonymous ? user.id : null

  useEffect(() => {
    if (!supabase || !registeredId) return
    void supabase.from('user_favorites').select('template_id').then(({ data }) => {
      if (!data) return
      setIds((prev) => {
        const merged = Array.from(new Set([...prev, ...data.map((r) => r.template_id as string)]))
        write(merged)
        return merged
      })
    })
  }, [registeredId])

  const toggle = useCallback(
    (id: string) => {
      setIds((prev) => {
        const adding = !prev.includes(id)
        const next = adding ? [...prev, id] : prev.filter((x) => x !== id)
        write(next)
        if (supabase && registeredId) {
          // Builder Supabase baru terkirim saat di-then(), jadi bungkus dengan Promise.resolve.
          const query = adding
            ? supabase.from('user_favorites').upsert({ user_id: registeredId, template_id: id })
            : supabase.from('user_favorites').delete().eq('user_id', registeredId).eq('template_id', id)
          void Promise.resolve(query).then(() => undefined)
        }
        return next
      })
    },
    [registeredId],
  )

  return { favorites: ids, isFavorite: (id: string) => ids.includes(id), toggle }
}
