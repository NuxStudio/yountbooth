import { requireSupabase } from './supabase'

export interface ShotRow { user_id: string; shot_index: number; storage_path: string }

/** Unggah satu foto LDR ke bucket privat room-photos lalu catat barisnya. */
export async function uploadShot(roomId: string, sessionId: string, userId: string, index: number, blob: Blob): Promise<void> {
  const sb = requireSupabase()
  const path = `${roomId}/${sessionId}/${userId}-${index}.jpg`
  const up = await sb.storage.from('room-photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false })
  if (up.error && !/exists|duplicate/i.test(up.error.message)) throw new Error(up.error.message)
  const ins = await sb.from('photo_results').insert({
    user_id: userId, room_id: roomId, session_id: sessionId, kind: 'shot', bucket: 'room-photos', storage_path: path, shot_index: index,
  })
  if (ins.error) throw new Error(ins.error.message)
}

export async function listShots(sessionId: string): Promise<ShotRow[]> {
  const { data, error } = await requireSupabase()
    .from('photo_results').select('user_id, shot_index, storage_path').eq('session_id', sessionId).eq('kind', 'shot')
  if (error) throw new Error(error.message)
  return (data ?? []) as ShotRow[]
}

export async function downloadShot(path: string): Promise<ImageBitmap> {
  const { data, error } = await requireSupabase().storage.from('room-photos').download(path)
  if (error || !data) throw new Error(error?.message ?? 'download failed')
  return createImageBitmap(data)
}
