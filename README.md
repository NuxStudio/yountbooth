# YountBooth

Little Moments, Forever Memories. Photobooth online: React + TypeScript + Vite, Supabase, LiveKit.

## Menjalankan (Windows + VS Code)
1. Install Node.js LTS dari nodejs.org
2. Buka folder ini di VS Code, lalu buka Terminal
3. `npm install`
4. `npm run dev` lalu buka alamat yang muncul (biasanya http://localhost:5173)
5. Cek tipe: `npm run typecheck`. Build produksi: `npm run build`. Cek template: `npm run test:templates`

Real-Time Booth, galeri template, dan editor langsung jalan tanpa backend. LDR dan My Gallery butuh Supabase + LiveKit: ikuti **DEPLOYMENT.md**.

## Fitur
- 48 template orisinal dari satu engine canvas (thumbnail = hasil ekspor)
- Real-Time Booth: kamera asli, countdown, 2/3/4/6 foto, upload foto, download PNG/JPG
- Photo Editor: 12 look, brightness/contrast/saturasi/warmth/blur/grain/vignette/glow, crop (rotate/zoom/geser), stiker dan teks yang bisa digeser, kustomisasi warna/border/font/spasi
- LDR Booth: room, link undangan, video LiveKit, countdown berbasis jam server, strip bersama
- My Gallery: akun, simpan privat, favorit, hapus (hanya jika pengguna menekan Save)

## Struktur
`src/engine` (render, filter, ekspor) · `src/templates` · `src/services` · `src/hooks` · `src/pages` · `supabase/migrations` · `supabase/functions`

## Status
Semua fase 1-8 sudah ditulis. Yang sudah diverifikasi otomatis: 48 template unik dan bisa dirender untuk 2/3/4/6 foto, engine dan service lolos typecheck, dan seluruh file lolos pengecekan sintaks. Yang BELUM diuji end-to-end (perlu akun dan perangkat nyata): kamera di berbagai browser, video LDR lintas jaringan, sinkronisasi countdown, RLS/storage di Supabase, dan deploy Vercel. Gunakan daftar tes di DEPLOYMENT.md (bagian 9 dan 10).

Tidak ada: penghapusan latar belakang (backdrop). Itu butuh model segmentasi (mis. MediaPipe) dan sengaja tidak dipalsukan dengan CSS.
