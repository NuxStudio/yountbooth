# Deploy YountBooth (Vercel + Supabase + LiveKit)

Semua langkah di bawah memakai paket gratis. Kerjakan berurutan.

## 0. Persiapan
- Node.js LTS, akun GitHub, akun Supabase, akun LiveKit Cloud, akun Vercel.
- Di folder proyek: `npm install` lalu `npm run dev` untuk memastikan Real-Time Booth jalan dulu.

## 1. Supabase
1. supabase.com > New project. Pilih region terdekat (mis. Singapore). Simpan password database.
2. Project Settings > API: salin **Project URL** dan **anon public key**.
3. Authentication > Providers > aktifkan **Allow anonymous sign-ins** (dipakai tamu LDR).
4. Authentication > Providers > Email: untuk uji coba cepat, matikan *Confirm email*. Untuk produksi, biarkan menyala.

## 2. Migrasi database
SQL Editor > New query > tempel seluruh isi `supabase/migrations/0001_init.sql` > Run.
Ini membuat 6 tabel, aturan RLS, fungsi room, publikasi Realtime, dan dua bucket privat (`photos`, `room-photos`).
Cek: Table Editor menampilkan `rooms`, `room_participants`, `booth_sessions`, `photo_results`, `profiles`, `user_favorites`; Storage menampilkan dua bucket (keduanya Private).

## 3. LiveKit Cloud
1. cloud.livekit.io > buat project.
2. Settings > Keys: buat API key. Catat **API Key**, **API Secret**, dan **WebSocket URL** (`wss://xxxx.livekit.cloud`).
3. TURN/relay sudah termasuk di LiveKit Cloud, jadi video bisa jalan lintas jaringan.

## 4. Edge Function (token LiveKit dibuat di server)
Di terminal proyek (Windows: pakai `npx supabase`):
```
npx supabase login
npx supabase link --project-ref <PROJECT_REF>
npx supabase secrets set LIVEKIT_API_KEY=... LIVEKIT_API_SECRET=... LIVEKIT_URL=wss://xxxx.livekit.cloud CRON_SECRET=<teks-acak-panjang>
npx supabase functions deploy livekit-token
npx supabase functions deploy cleanup-rooms --no-verify-jwt
```
`PROJECT_REF` ada di URL dashboard / Project Settings. Rahasia LiveKit hanya ada di secret Supabase, tidak pernah masuk ke browser.

## 5. Bersihkan room kedaluwarsa (jadwal tiap jam)
Aktifkan ekstensi `pg_cron` dan `pg_net` (Database > Extensions), lalu di SQL Editor:
```sql
select cron.schedule('cleanup-rooms', '0 * * * *', $$
  select net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/cleanup-rooms',
    headers := jsonb_build_object('x-cron-secret', '<CRON_SECRET>')
  )
$$);
```
Fungsi ini menghapus file foto room dan baris room yang sudah lewat 6 jam.

## 6. Jalankan lokal
Salin `.env.example` jadi `.env`, isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`, restart `npm run dev`.
Jangan isi LIVEKIT_* di `.env` frontend.

## 7. Deploy ke Vercel
1. Push proyek ke GitHub (`.env` sudah di `.gitignore`).
2. vercel.com > Add New > Project > pilih repo. Framework: **Vite**.
3. Environment Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (opsional `VITE_PUBLIC_URL`, isi dengan domain finalmu).
4. Deploy. `vercel.json` sudah mengatur agar semua alamat (mis. `/ldr/join/ABC123`) membuka aplikasi.

## 8. Domain sendiri
Vercel > Project > Settings > Domains > tambah domain, ikuti instruksi DNS. Setelah aktif:
- Supabase > Authentication > URL Configuration: isi **Site URL** dengan domain barumu.
- Isi `VITE_PUBLIC_URL=https://domainmu.com` di Vercel lalu redeploy (opsional; tanpa ini, link undangan memakai alamat situs yang sedang dibuka, bukan localhost).

## 9. Tes kamera
Buka situs lewat `https://` (atau `localhost`). Real-Time Booth > Enable camera > izinkan. Coba ganti kamera depan/belakang di HP, ambil 4 foto, download PNG dan JPG.

## 10. Tes LDR di dua perangkat berbeda jaringan
1. Perangkat A (laptop, Wi-Fi): LDR Booth > Create Room > izinkan kamera.
2. Salin link undangan (atau WhatsApp). Perangkat B (HP, **data seluler**): buka link > Enable camera > isi nama > centang persetujuan > Join.
3. Keduanya harus melihat video satu sama lain dan status "Room ready".
4. A menekan **Start session**. Kedua layar harus menampilkan hitung mundur yang sama, lalu strip bersama muncul dengan foto A dan B berdampingan.
5. Tes tambahan: matikan Wi-Fi di A beberapa detik (harus muncul "Reconnecting…" lalu pulih), dan tunggu 6 jam / ubah `expires_at` di tabel untuk melihat layar "Room expired".

## Troubleshooting
- **Layar merah/kosong**: buka DevTools (F12) > Console, baca error merah.
- **"Backend is not configured"**: `.env` belum terisi atau server dev belum direstart.
- **"Could not start a guest session"**: aktifkan Anonymous sign-ins (langkah 1.3).
- **"Could not get a video token"**: function `livekit-token` belum di-deploy atau secret belum di-set; cek Supabase > Edge Functions > Logs.
- **Kamera tidak muncul di LDR**: izinkan kamera di browser; tutup aplikasi lain yang memakai kamera.
- **Video tidak saling terlihat**: pastikan URL LiveKit diawali `wss://` dan API key/secret benar.
- **Foto tidak sampai ke peserta lain**: cek bucket `room-photos` ada dan migrasi sukses; lihat tab Network untuk error 403.
- **Link undangan salah domain**: isi `VITE_PUBLIC_URL` lalu redeploy.
- **Halaman 404 saat refresh di Vercel**: pastikan `vercel.json` ikut ter-commit.
