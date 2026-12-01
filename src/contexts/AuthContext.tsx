import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { isSupabaseConfigured, requireSupabase, supabase } from '@/services/supabase'

interface AuthState {
  user: User | null
  /** true untuk sesi tamu (anonim). Tamu bisa ikut room LDR tapi tidak bisa menyimpan ke galeri. */
  isAnonymous: boolean
  loading: boolean
  configured: boolean
  ensureUser: () => Promise<User>
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (email: string, password: string) => Promise<string | null>
  signOut: () => Promise<void>
}

const Ctx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!supabase) return
    void supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  const ensureUser = useCallback(async () => {
    const sb = requireSupabase()
    const { data } = await sb.auth.getSession()
    if (data.session) return data.session.user
    const res = await sb.auth.signInAnonymously()
    if (res.error || !res.data.user) {
      throw new Error('Could not start a guest session. Anonymous sign-ins must be enabled in Supabase (see DEPLOYMENT.md).')
    }
    return res.data.user
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await requireSupabase().auth.signInWithPassword({ email, password })
    return error ? error.message : null
  }, [])

  const signUp = useCallback(async (email: string, password: string) => {
    const { data, error } = await requireSupabase().auth.signUp({ email, password })
    if (error) return error.message
    return data.session ? null : 'Check your email to confirm your account, then sign in.'
  }, [])

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut()
  }, [])

  const value = useMemo<AuthState>(
    () => ({ user, isAnonymous: user?.is_anonymous === true, loading, configured: isSupabaseConfigured, ensureUser, signIn, signUp, signOut }),
    [user, loading, ensureUser, signIn, signUp, signOut],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth(): AuthState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return v
}
