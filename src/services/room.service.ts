import { requireSupabase } from './supabase'

export interface Room {
  id: string
  code: string
  host_id: string
  template_id: string
  shots: number
  timer_seconds: number
  look: string
  pose: string
  max_participants: number
  status: 'waiting' | 'active' | 'completed' | 'expired'
  created_at: string
  expires_at: string
}
export interface Participant { id: string; room_id: string; user_id: string; display_name: string; joined_at: string }
export interface BoothSession {
  id: string
  room_id: string
  started_by: string
  scheduled_at: string
  shots: number
  timer_seconds: number
  status: 'countdown' | 'completed' | 'cancelled'
  created_at: string
}

/** Jeda antara foto yang diambil dan hitung mundur foto berikutnya (ms). Harus sama di semua klien. */
export const GAP_MS = 1500

const MESSAGES: Record<string, string> = {
  room_not_found: 'That room code does not exist. Check the code and try again.',
  room_expired: 'This room has expired. Ask the host to create a new one.',
  room_full: 'This room is full.',
  not_host: 'Only the host can do that.',
  session_in_progress: 'A session is already running.',
  not_authenticated: 'Please try again in a moment.',
  room_request_timeout: 'The room server did not respond. Check your internet connection, then try again.',
}

export function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : ''
  for (const k of Object.keys(MESSAGES)) if (msg.includes(k)) return MESSAGES[k]
  return msg || 'Something went wrong. Please try again.'
}

export interface CreateRoomInput { templateId: string; shots: number; timer: number; look: string; max: number; name: string }

export async function createRoom(i: CreateRoomInput): Promise<Room> {
  const { data, error } = await requireSupabase().rpc('create_room', {
    p_template_id: i.templateId, p_shots: i.shots, p_timer: i.timer, p_look: i.look, p_max: i.max, p_name: i.name,
  })
  if (error) throw error
  return data as Room
}

export async function joinRoom(code: string, name: string): Promise<Room> {
  const { data, error } = await requireSupabase().rpc('join_room', { p_code: code, p_name: name })
  if (error) throw error
  return data as Room
}

export async function getRoomByCode(code: string): Promise<Room | null> {
  const { data, error } = await requireSupabase().from('rooms').select('*').eq('code', code.toUpperCase()).maybeSingle()
  if (error) throw error
  return (data as Room | null) ?? null
}

export async function listParticipants(roomId: string): Promise<Participant[]> {
  const { data, error } = await requireSupabase().from('room_participants').select('*').eq('room_id', roomId).order('joined_at')
  if (error) throw error
  return (data ?? []) as Participant[]
}

export async function updateRoom(roomId: string, patch: Partial<Pick<Room, 'template_id' | 'shots' | 'timer_seconds' | 'look' | 'pose'>>): Promise<void> {
  const { error } = await requireSupabase().from('rooms').update(patch).eq('id', roomId)
  if (error) throw error
}

export async function startSession(roomId: string): Promise<BoothSession> {
  const { data, error } = await requireSupabase().rpc('start_session', { p_room_id: roomId })
  if (error) throw error
  return data as BoothSession
}

export async function finishSession(sessionId: string): Promise<void> {
  const { error } = await requireSupabase().rpc('finish_session', { p_session_id: sessionId })
  if (error) throw error
}

export async function getLatestSession(roomId: string): Promise<BoothSession | null> {
  const { data, error } = await requireSupabase()
    .from('booth_sessions').select('*').eq('room_id', roomId).order('created_at', { ascending: false }).limit(1).maybeSingle()
  if (error) throw error
  return (data as BoothSession | null) ?? null
}

/** Selisih jam server - jam perangkat (ms). Diambil dari sampel dengan latensi terkecil. */
export async function serverClockOffset(samples = 5): Promise<number> {
  const sb = requireSupabase()
  let best: { rtt: number; offset: number } | null = null
  for (let i = 0; i < samples; i++) {
    const t0 = Date.now()
    const { data, error } = await sb.rpc('server_time')
    const t1 = Date.now()
    if (error || !data) continue
    const rtt = t1 - t0
    const offset = Date.parse(data as string) - (t0 + rtt / 2)
    if (!best || rtt < best.rtt) best = { rtt, offset }
  }
  return best?.offset ?? 0
}

export function inviteLink(code: string): string {
  const base = import.meta.env.VITE_PUBLIC_URL || window.location.origin
  return `${base.replace(/\/$/, '')}/ldr/join/${code}`
}
