// Hapus room kedaluwarsa beserta file fotonya. Jadwalkan tiap jam (lihat DEPLOYMENT.md).
// Wajib header x-cron-secret yang sama dengan secret CRON_SECRET.
import { createClient } from 'npm:@supabase/supabase-js@2'

Deno.serve(async (req) => {
  if (req.headers.get('x-cron-secret') !== Deno.env.get('CRON_SECRET')) {
    return new Response('forbidden', { status: 403 })
  }
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const bucket = db.storage.from('room-photos')
  const { data: rooms, error } = await db.from('rooms').select('id').lt('expires_at', new Date().toISOString()).limit(100)
  if (error) return new Response(error.message, { status: 500 })

  let removed = 0
  for (const room of rooms ?? []) {
    const { data: sessions } = await bucket.list(room.id)
    for (const s of sessions ?? []) {
      const { data: files } = await bucket.list(`${room.id}/${s.name}`)
      const paths = (files ?? []).map((f) => `${room.id}/${s.name}/${f.name}`)
      if (paths.length) await bucket.remove(paths)
    }
    await db.from('rooms').delete().eq('id', room.id) // cascade: peserta, sesi, hasil foto
    removed++
  }
  return new Response(JSON.stringify({ removed }), { headers: { 'Content-Type': 'application/json' } })
})
