import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && key)

/** null kalau .env belum diisi. Semua layar yang butuh backend menampilkan petunjuk, bukan error. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null

export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new Error('Backend is not configured. Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.')
  return supabase
}
