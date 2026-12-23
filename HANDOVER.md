# Handover IPA — 23 Desember 2026

- Basis: main `0cb592d`, branch kerja `ux-gerbang-ipa`.
- Tiga portal mendapat gerbang yang sesuai dengan ilustrasi sampul seri dan
  palet asli: SD biru langit–indigo, SMP teal–biru, SMA indigo–violet.
- Kotak petunjuk pembeli PDF menjelaskan kode VLI dari email/WhatsApp.
- `cloudflare/{sd,smp,sma}/` berisi overlay berlisensi. Dibanding paket
  produksi sebelumnya, hanya aktivasi.html, akses.css, room.webp berubah.
- `cloudflare/build.mjs` menyatukan materi repositori dengan overlay,
  mempertahankan jalur sampul lama. `cloudflare/test.mjs` menguji secara lokal.
- Materi, Worker aktivasi, klien JS, SW pembersih cache, data lisensi dan
  sesi tidak diubah. Jangan mengganti SW produksi dengan SW sumber.
- Tes browser lima ukuran layar dan SQLite sintetis (master, kuota 5 per
  produk, pembatasan produk, logout, admin ditolak) lulus.
- Penting: sumber materi lengkap tidak boleh dipublikasikan di GitHub
  Pages tanpa proteksi Worker. Lihat README dan PROJECT_STATUS.md.

- Produksi Direct Upload sukses: SD `29e8ec5d`, SMP `e6d206ec`, SMA `8bae4b01`. PR #1; commit implementasi `a55382c`.
