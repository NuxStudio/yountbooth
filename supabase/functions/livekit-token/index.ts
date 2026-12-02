// Membuat token LiveKit di server. LIVEKIT_API_SECRET tidak pernah dikirim ke browser.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { AccessToken } from 'npm:livekit-server-sdk@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return json(401, { error: 'not_authenticated' })

    const { roomId } = await req.json()
    if (typeof roomId !== 'string') return json(400, { error: 'bad_request' })

    // RLS: baris room hanya terlihat oleh anggota room.
    const { data: room } = await supabase.from('rooms').select('id, status, expires_at').eq('id', roomId).maybeSingle()
    if (!room) return json(403, { error: 'not_a_member' })
    if (room.status === 'expired' || new Date(room.expires_at) < new Date()) return json(410, { error: 'room_expired' })

    const { data: me } = await supabase
      .from('room_participants').select('display_name').eq('room_id', roomId).eq('user_id', user.id).maybeSingle()
    if (!me) return json(403, { error: 'not_a_member' })

    const livekitKey = Deno.env.get('LIVEKIT_API_KEY')
    const livekitSecret = Deno.env.get('LIVEKIT_API_SECRET')
    const livekitUrl = Deno.env.get('LIVEKIT_URL')
    if (!livekitKey || !livekitSecret || !livekitUrl) {
      return json(500, { error: 'livekit_credentials_missing' })
    }

    const at = new AccessToken(livekitKey, livekitSecret, {
      identity: user.id,
      name: me.display_name,
      ttl: '2h',
    })
    at.addGrant({ roomJoin: true, room: roomId, canPublish: true, canSubscribe: true, canPublishData: true })
    return json(200, { token: await at.toJwt(), url: livekitUrl })
  } catch (e) {
    console.error(e)
    return json(500, { error: 'server_error' })
  }
})
