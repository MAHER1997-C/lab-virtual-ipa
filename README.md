# Lab Virtual 3D IPA (SD, SMP/MTs & SMA/MA) — MaheerStudio

Repository gabungan untuk deployment **GitHub Pages** mencakup 3 jenjang IPA (tanpa mengganggu deployment Cloudflare Pages):

- `/sd/` — **Lab Virtual 3D IPAS SD/MI** (4 Seri • 13 Modul)
- `/smp/` — **Lab Virtual 3D IPA SMP/MTs** (4 Seri • 12 Modul)
- `/sma/` — **Lab Virtual 3D IPA SMA/MA** (4 Seri • 12 Modul)

## Aktivasi GitHub Pages
1. Buka tab **Settings → Pages** di repository GitHub.
2. Pada **Build and deployment → Source**, pilih **Deploy from a branch**.
3. Pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.

## Produksi berlisensi (Cloudflare Pages)

Situs berbayar menggunakan tiga proyek Cloudflare Pages terpisah. Folder
`sd/`, `smp/`, dan `sma/` adalah materi sumber, bukan paket berlisensi.
Jangan deploy folder mentah atau root GitHub Pages sebagai produk berbayar:
materi tanpa Worker tidak memerlukan lisensi. Simpan materi berbayar di
repo private dan publikasikan hanya demo yang memang gratis.

Build paket dengan Node 22+:

```sh
node cloudflare/build.mjs
node --experimental-sqlite cloudflare/test.mjs
```

Zip isi masing-masing folder hasil build (bukan folder induknya), lalu
Direct Upload ke proyek Cloudflare yang sesuai. Pertahankan binding D1
yang sudah ada; gunakan preview terlebih dahulu. Overlay menyertakan
Worker, klien aktivasi, SW pembersih cache, serta tema spesifik produk.
