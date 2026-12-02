import { requireSupabase } from './supabase'

/** Token dibuat oleh Edge Function (rahasia API LiveKit hanya ada di server). */
export async function fetchLiveKitToken(roomId: string): Promise<{ token: string; url: string }> {
  const invoke = requireSupabase().functions.invoke('livekit-token', { body: { roomId } })
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('LiveKit server is taking too long to respond. Try again.')), 12000)
  })
  const { data, error } = await Promise.race([invoke, timeout])
  if (error || !data?.token || !data?.url) {
    throw new Error('Could not get a video token. Check that the livekit-token function is deployed and its secrets are set.')
  }
  return data as { token: string; url: string }
}
