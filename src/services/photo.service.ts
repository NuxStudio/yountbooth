import { requireSupabase } from './supabase'

export interface StripRecord {
  id: string
  storage_path: string
  template_id: string | null
  is_favorite: boolean
  created_at: string
  url: string
}

/** Menyimpan strip ke galeri pribadi. Hanya dipanggil setelah pengguna menekan tombol Save. */
export async function saveStrip(userId: string, blob: Blob, format: 'png' | 'jpg', templateId: string): Promise<void> {
  const sb = requireSupabase()
  const path = `${userId}/${crypto.randomUUID()}.${format}`
  const up = await sb.storage.from('photos').upload(path, blob, { contentType: blob.type, upsert: false })
  if (up.error) throw new Error(`Upload failed: ${up.error.message}`)
  const ins = await sb.from('photo_results').insert({ user_id: userId, kind: 'strip', bucket: 'photos', storage_path: path, template_id: templateId })
  if (ins.error) {
    await sb.storage.from('photos').remove([path])
    throw new Error(`Could not save: ${ins.error.message}`)
  }
}

export async function listStrips(): Promise<StripRecord[]> {
  const sb = requireSupabase()
  const { data, error } = await sb
    .from('photo_results')
    .select('id, storage_path, template_id, is_favorite, created_at')
    .eq('kind', 'strip')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  if (!data?.length) return []
  const signed = await sb.storage.from('photos').createSignedUrls(data.map((r) => r.storage_path), 3600)
  const urls = new Map((signed.data ?? []).map((s) => [s.path, s.signedUrl]))
  return data.map((r) => ({ ...r, url: urls.get(r.storage_path) ?? '' }))
}

export async function removeStrip(rec: Pick<StripRecord, 'id' | 'storage_path'>): Promise<void> {
  const sb = requireSupabase()
  const rm = await sb.storage.from('photos').remove([rec.storage_path])
  if (rm.error) throw new Error(rm.error.message)
  const del = await sb.from('photo_results').delete().eq('id', rec.id)
  if (del.error) throw new Error(del.error.message)
}

export async function setFavorite(id: string, value: boolean): Promise<void> {
  const { error } = await requireSupabase().from('photo_results').update({ is_favorite: value }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function fetchBlob(url: string): Promise<Blob> {
  const res = await fetch(url)
  if (!res.ok) throw new Error('Download failed')
  return res.blob()
}
