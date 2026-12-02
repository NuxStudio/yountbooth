import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { getRoomByCode, listParticipants, type Participant, type Room } from '@/services/room.service'
import { supabase } from '@/services/supabase'

/** Memuat room + peserta, lalu menjaganya tetap segar lewat Supabase Realtime dan polling cadangan 5 detik. */
export function useRoom(code: string | undefined, initialRoom?: Room | null) {
  const { user } = useAuth()
  const [room, setRoom] = useState<Room | null>(initialRoom ?? null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loading, setLoading] = useState(!initialRoom)
  const [notMember, setNotMember] = useState(false)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (!code || !user) return
    try {
      const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('room_request_timeout')), 8000))
      const r = await Promise.race([getRoomByCode(code), timeout])
      if (!r) { setNotMember(true); return }
      setNotMember(false)
      setRoom(r)
      setParticipants(await Promise.race([
        listParticipants(r.id),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error('room_request_timeout')), 8000)),
      ]))
      setError('')
    } catch {
      setError('Failed to load room data. Please retry.')
    } finally {
      setLoading(false)
    }
  }, [code, user])

  useEffect(() => { void refresh() }, [refresh])

  useEffect(() => {
    const t = setInterval(() => void refresh(), 1500)
    return () => clearInterval(t)
  }, [refresh])

  const roomId = room?.id
  useEffect(() => {
    if (!supabase || !roomId) return
    const ch = supabase
      .channel(`room-state-${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_participants', filter: `room_id=eq.${roomId}` }, () => void refresh())
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` }, () => void refresh())
      .subscribe()
    return () => { void supabase?.removeChannel(ch) }
  }, [roomId, refresh])

  return { room, participants, loading, notMember, error, refresh, isHost: Boolean(room && user && room.host_id === user.id), userId: user?.id }
}
