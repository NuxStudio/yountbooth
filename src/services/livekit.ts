import { requireSupabase } from './supabase'

/** Token dibuat oleh Edge Function (rahasia API LiveKit hanya ada di server). */
export async function fetchLiveKitToken(roomId: string): Promise<{ token: string; url: string }> {
  const invoke = requireSupabase().functions.invoke('livekit-token', { body: { roomId } })
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('LiveKit server is taking too long to respond. Try again.')), 12000)
  })
  const { data, error } = await Promise.race([invoke, timeout])
  if (error || !data?.token || !data?.url) {
    const serverError = data?.error as string | undefined
    if (serverError === 'not_a_member') throw new Error('You are not a member of this room. Leave and join again with the room link.')
    if (serverError === 'room_expired') throw new Error('This room has expired. Create or join a new room.')
    if (serverError === 'livekit_credentials_missing') throw new Error('LiveKit credentials are missing in Supabase. Set LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and LIVEKIT_URL.')
    throw new Error('LiveKit video is not configured yet. Deploy livekit-token and set LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and LIVEKIT_URL in Supabase.')
  }
  return data as { token: string; url: string }
}
