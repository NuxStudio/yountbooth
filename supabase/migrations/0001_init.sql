-- YountBooth: skema awal. Jalankan di Supabase SQL Editor atau `supabase db push`.
-- Prasyarat: aktifkan "Allow anonymous sign-ins" di Authentication > Providers.

-- ===== TABEL =====
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) <= 40),
  created_at timestamptz not null default now()
);

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{6,10}$'),
  host_id uuid not null references auth.users(id) on delete cascade,
  template_id text not null default 'seoul-diary' check (char_length(template_id) <= 60),
  shots int not null default 4 check (shots in (2, 3, 4, 6)),
  timer_seconds int not null default 3 check (timer_seconds in (3, 5, 10)),
  look text not null default 'original' check (char_length(look) <= 20),
  pose text not null default '' check (char_length(pose) <= 80),
  max_participants int not null default 2 check (max_participants between 2 and 4),
  status text not null default 'waiting' check (status in ('waiting', 'active', 'completed', 'expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '6 hours')
);

create table public.room_participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  joined_at timestamptz not null default now(),
  unique (room_id, user_id)
);

create table public.booth_sessions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  started_by uuid not null references auth.users(id) on delete cascade,
  scheduled_at timestamptz not null,
  shots int not null check (shots in (2, 3, 4, 6)),
  timer_seconds int not null check (timer_seconds in (3, 5, 10)),
  status text not null default 'countdown' check (status in ('countdown', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create table public.photo_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  room_id uuid references public.rooms(id) on delete cascade,
  session_id uuid references public.booth_sessions(id) on delete cascade,
  kind text not null check (kind in ('shot', 'strip')),
  bucket text not null check (bucket in ('photos', 'room-photos')),
  storage_path text not null,
  shot_index int check (shot_index is null or shot_index between 0 and 5),
  template_id text,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  check ((kind = 'shot' and session_id is not null and room_id is not null and shot_index is not null) or kind = 'strip')
);

create table public.user_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id text not null check (char_length(template_id) <= 60),
  created_at timestamptz not null default now(),
  primary key (user_id, template_id)
);

create index rooms_host_idx on public.rooms (host_id);
create index rooms_expires_idx on public.rooms (expires_at);
create index participants_room_idx on public.room_participants (room_id);
create index participants_user_idx on public.room_participants (user_id);
create index sessions_room_idx on public.booth_sessions (room_id, created_at desc);
create index photos_user_idx on public.photo_results (user_id, created_at desc);
create index photos_session_idx on public.photo_results (session_id);

-- ===== PROFIL OTOMATIS =====
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===== HELPER =====
create or replace function public.is_room_member(p_room uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.room_participants where room_id = p_room and user_id = auth.uid())
$$;

create or replace function public.is_registered() returns boolean
language sql stable as $$
  select auth.uid() is not null and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
$$;

-- Jam server, dipakai klien untuk menyamakan countdown.
create or replace function public.server_time() returns timestamptz
language sql stable as $$ select clock_timestamp() $$;

-- ===== RPC ROOM =====
create or replace function public.create_room(
  p_template_id text, p_shots int, p_timer int, p_look text, p_max int, p_name text
) returns public.rooms
language plpgsql security definer set search_path = public as $$
declare
  v_room public.rooms;
  v_code text;
  v_alpha constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  i int;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  loop
    v_code := '';
    for i in 1..6 loop
      v_code := v_code || substr(v_alpha, 1 + floor(random() * length(v_alpha))::int, 1);
    end loop;
    begin
      insert into public.rooms (code, host_id, template_id, shots, timer_seconds, look, max_participants)
      values (v_code, auth.uid(), p_template_id, p_shots, p_timer, coalesce(p_look, 'original'), p_max)
      returning * into v_room;
      exit;
    exception when unique_violation then
      null; -- kode bentrok, coba lagi
    end;
  end loop;
  insert into public.room_participants (room_id, user_id, display_name)
  values (v_room.id, auth.uid(), left(coalesce(nullif(trim(p_name), ''), 'Host'), 40));
  return v_room;
end $$;

create or replace function public.join_room(p_code text, p_name text) returns public.rooms
language plpgsql security definer set search_path = public as $$
declare
  v_room public.rooms;
  v_name text := left(coalesce(nullif(trim(p_name), ''), 'Guest'), 40);
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  select * into v_room from public.rooms where code = upper(trim(p_code));
  if not found then raise exception 'room_not_found'; end if;
  if v_room.status = 'expired' or v_room.expires_at < now() then raise exception 'room_expired'; end if;
  if exists (select 1 from public.room_participants where room_id = v_room.id and user_id = auth.uid()) then
    update public.room_participants set display_name = v_name where room_id = v_room.id and user_id = auth.uid();
  else
    if (select count(*) from public.room_participants where room_id = v_room.id) >= v_room.max_participants then
      raise exception 'room_full';
    end if;
    insert into public.room_participants (room_id, user_id, display_name) values (v_room.id, auth.uid(), v_name);
  end if;
  return v_room;
end $$;

-- Waktu mulai ditentukan SERVER (now + 6 detik), semua klien menghitung mundur dari timestamp yang sama.
create or replace function public.start_session(p_room_id uuid) returns public.booth_sessions
language plpgsql security definer set search_path = public as $$
declare
  v_room public.rooms;
  v_session public.booth_sessions;
begin
  select * into v_room from public.rooms where id = p_room_id;
  if not found or v_room.host_id <> auth.uid() then raise exception 'not_host'; end if;
  if v_room.status = 'expired' or v_room.expires_at < now() then raise exception 'room_expired'; end if;
  if exists (
    select 1 from public.booth_sessions
    where room_id = p_room_id and status = 'countdown' and created_at > now() - interval '3 minutes'
  ) then raise exception 'session_in_progress'; end if;
  insert into public.booth_sessions (room_id, started_by, scheduled_at, shots, timer_seconds)
  values (p_room_id, auth.uid(), clock_timestamp() + interval '3 seconds', v_room.shots, v_room.timer_seconds)
  returning * into v_session;
  update public.rooms set status = 'active' where id = p_room_id;
  return v_session;
end $$;

create or replace function public.finish_session(p_session_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_room_id uuid;
begin
  select s.room_id into v_room_id from public.booth_sessions s
  join public.rooms r on r.id = s.room_id
  where s.id = p_session_id and r.host_id = auth.uid();
  if v_room_id is null then raise exception 'not_host'; end if;
  update public.booth_sessions set status = 'completed' where id = p_session_id;
  update public.rooms set status = 'completed' where id = v_room_id and status <> 'expired';
end $$;

create or replace function public.cleanup_expired_rooms() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.rooms set status = 'expired' where expires_at < now() and status <> 'expired';
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function public.create_room, public.join_room, public.start_session,
  public.finish_session, public.cleanup_expired_rooms from public, anon;
grant execute on function public.create_room, public.join_room, public.start_session, public.finish_session to authenticated;
grant execute on function public.server_time to authenticated, anon;

-- ===== ROW LEVEL SECURITY =====
alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.room_participants enable row level security;
alter table public.booth_sessions enable row level security;
alter table public.photo_results enable row level security;
alter table public.user_favorites enable row level security;

create policy profiles_own on public.profiles for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy rooms_read on public.rooms for select to authenticated
  using (host_id = auth.uid() or public.is_room_member(id));
create policy rooms_host_update on public.rooms for update to authenticated
  using (host_id = auth.uid()) with check (host_id = auth.uid());

create policy participants_read on public.room_participants for select to authenticated
  using (public.is_room_member(room_id));
create policy participants_leave on public.room_participants for delete to authenticated
  using (user_id = auth.uid());

create policy sessions_read on public.booth_sessions for select to authenticated
  using (public.is_room_member(room_id));

create policy photos_read on public.photo_results for select to authenticated
  using (user_id = auth.uid() or (kind = 'shot' and public.is_room_member(room_id)));
create policy photos_insert on public.photo_results for insert to authenticated
  with check (
    user_id = auth.uid()
    and ((kind = 'shot' and bucket = 'room-photos' and public.is_room_member(room_id))
      or (kind = 'strip' and bucket = 'photos' and public.is_registered()))
  );
create policy photos_update on public.photo_results for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy photos_delete on public.photo_results for delete to authenticated
  using (user_id = auth.uid());

create policy favorites_own on public.user_favorites for all to authenticated
  using (user_id = auth.uid() and public.is_registered())
  with check (user_id = auth.uid() and public.is_registered());

-- ===== REALTIME =====
alter publication supabase_realtime add table public.rooms, public.room_participants, public.booth_sessions;

-- ===== STORAGE (bucket privat) =====
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('photos', 'photos', false, 10485760, array['image/png', 'image/jpeg']),
  ('room-photos', 'room-photos', false, 5242880, array['image/jpeg'])
on conflict (id) do nothing;

-- photos/<user_id>/<file>: hanya pemilik, hanya akun terdaftar yang boleh menyimpan.
create policy photos_obj_read on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy photos_obj_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_registered());
create policy photos_obj_delete on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- room-photos/<room_id>/<session_id>/<user_id>-<n>.jpg: hanya anggota room.
create policy room_obj_read on storage.objects for select to authenticated
  using (bucket_id = 'room-photos' and public.is_room_member(((storage.foldername(name))[1])::uuid));
create policy room_obj_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'room-photos' and public.is_room_member(((storage.foldername(name))[1])::uuid));

-- Izin tabel untuk klien terautentikasi, termasuk sesi anonymous yang dipakai fitur LDR.
-- Kebijakan RLS tetap membatasi baris yang boleh dibaca atau diubah.
grant usage on schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.rooms to authenticated;
grant select, insert, update, delete on public.room_participants to authenticated;
grant select, insert, update, delete on public.booth_sessions to authenticated;
grant select, insert, update, delete on public.photo_results to authenticated;
grant select, insert, update, delete on public.user_favorites to authenticated;
