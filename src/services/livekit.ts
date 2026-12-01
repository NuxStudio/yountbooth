import { requireSupabase } from './supabase'

/** Token dibuat oleh Edge Function (rahasia API LiveKit hanya ada di server). */
export async function fetchLiveKitToken(roomId: string): Promise<{ token: string; url: string }> {
  const { data, error } = await requireSupabase().functions.invoke('livekit-token', { body: { roomId } })
  if (error || !data?.token || !data?.url) {
    throw new Error('Could not get a video token. Check that the livekit-token function is deployed and its secrets are set.')
  }
  return data as { token: string; url: string }
}
