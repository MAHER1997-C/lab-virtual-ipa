# IPAS SD · Progres visual 3D

29 Desember 2026 · Cabang `preview/ipas-sd-tumbuhan-3d` dari main `2b416476a73d5f5ebc3a2d47f4d91587256883f3`.

## 01 · Tubuh Manusia
[Pratinjau privat](https://maheer-ipas-sd-tubuh-uji-3d.maher-8896.chatgpt.site). Model rangka, paru dan jantung, tubuh transparan, fokus dada dan transisi dua arah 950 ms. Revisi di repositori Sites b1f7c08. Uji logika transisi berhasil, pemeriksaan visual gerak di perangkat fisik masih terbuka. Kode seri ini belum digabung ke main.

## 02 · Tumbuhan dan Siklus Hidup
Sumber `sd/lab_virtual_3d_ipas_sd_tumbuhan_siklus_hidup.html`, blob e0bbeecb5a4eef8e48b12614809bdd6850b7a40c cocok dengan GitHub. Lingkup visual meliputi Tumbuhan & Fotosintesis, Metamorfosis Kupu-kupu dan Piramida Rantai Makanan. Pertahankan 16 titik materi beserta kuis, kontrol, jalur partikel dan integrasi ayat. Pratinjau privat terpisah dari produksi. Jangan menerbitkan paket pratinjau sebagai aplikasi publik tanpa gerbang lisensi.

### Hasil implementasi 29 Desember 2026

[Pratinjau privat seri Tumbuhan](https://maheer-ipas-sd-tumbuhan-3d.maher-8896.chatgpt.site) berhasil diterbitkan. Revisi Sites a4d10d5. Khusus pratinjau, Three.js, OrbitControls dan Tailwind disajikan lokal, Beranda menuju portal berlisensi dan registrasi SW ditiadakan. Main, Cloudflare Pages produksi dan D1 tidak berubah.

| Tahap | Perubahan | Commit |
| --- | --- | --- |
| 1 | Catatan awal dan ruang lingkup | c7125e8 |
| 2 | Palet hijau, tata letak kontrol dan panel responsif khusus seri ini | f7d3d8c |
| 3 | Geometri daun, kelopak, rumput, pola sayap kupu-kupu, ulat, tepi tingkat piramida dan bulu elang | b001385 |
| 4 | Integrasi HTML, kamera fokus 780 ms, penyesuaian bidang pandang dengan layar dan mode bedah | 90c437d |
| 5 | Uji regresi | 54f1096 |

### Hasil uji dan cara mengulang

Dari akar checkout dengan riwayat basis tersedia dan three@0.128.0 terpasang, jalankan `node tests/ipas-botani.cjs`. Pengujian lokal memakai pustaka Three.js r128, berkas asli sebagai pembanding dan pengganti renderer tanpa GPU. Blok MODULES_DATA identik. Geometri valid, semua 16 ID terhubung ke objek, posisi pin dan invers proyeksi lolos pada 375×812, 844×390, 1280×720 dengan perkiraan tinggi panel, termasuk kondisi piramida 0% dan 100%. Fokus kamera pada 16 item dan jeda animasi lolos.

Browser uji gagal membuat konteks WebGL. Tampilan nyata, performa, input sentuh dan kuis ujung ke ujung belum diverifikasi. Sebelum produksi, uji di HP dan desktop dengan WebGL aktif.

1. Putar tanaman, pilih daun dan bunga, geser X-Ray dan cahaya, cek jalur air dan hasil fotosintesis.
2. Pilih tahap 0–4, cek telur, ulat, kepompong dan kepakan sayap. Uji reset kamera.
3. Buka piramida hingga 100%, sentuh keempat tingkat dan pengurai. Pastikan kartu tidak menutupi kontrol.
4. Cek kuis, ayat, jeda dan rotasi layar di setiap modul. Pertahankan overlay lisensi dan SW produksi sesuai HANDOVER.md.

Seri Bumi & Antariksa dan Fisika Dasar & Energi belum dikerjakan pada tahap ini.

## 03 · Dua mode dan habitat Tumbuhan · 29 Desember 2026

[Pratinjau privat](https://maheer-ipas-sd-tumbuhan-3d.maher-8896.chatgpt.site) · Sites 30a4512 · GitHub e5a3766. Status pratinjau. Produksi, gerbang, nilai kuis, 16 entri MODULES_DATA dan data pelanggan dipertahankan.

- Mode Guru mempertahankan kontrol kelas dan menambah Panduan. Belajar Mandiri memakai pertanyaan pembuka, pencarian objek, sorotan, centang, efek suara lama, ringkasan satu kalimat dan penjelasan lengkap. Ketuk bintang untuk melihat progres semua modul atau mengulang modul aktif. Jumlah temuan unik dan pilihan mode disimpan lokal per peramban, tanpa profil siswa atau sinkronisasi antarperangkat. Progres eksplorasi bukan nilai penguasaan.
- Latar asli dibuat khusus dengan AI lalu dikonversi ke WebP. Kebun untuk fotosintesis, hutan untuk metamorfosis dan sawah untuk piramida. Model 3D masih berupa ilustrasi interaktif. Tekstur daun, kelopak, tanah, rumput, kerikil dan bayangan ditambahkan untuk memperkuat konteks.
- Referensi GitHub ditinjau 29 Desember 2026. [Three.js r128](https://github.com/mrdoob/three.js/tree/r128) berlisensi MIT tetap digunakan. [EZ-Tree](https://github.com/dgreenheck/ez-tree) berlisensi MIT menjadi referensi pembentukan vegetasi dari kode. Tidak ada kode, gambar atau model yang diambil dari EZ-Tree. Aset dan kode baru ada di sd/assets dan HTML seri.
- Browser uji tanpa WebGL berhasil memakai jalur CPU dengan proyeksi kamera dan objek interaktif yang sama. Jalur CPU menyederhanakan pencahayaan, tekstur, detail kecil dan bayangan. Pengujian desktop 1363×936, bingkai HP 375×812 dan 844×390 mencakup perpindahan mode, pin akar dan telur, progres 1/6 dan 1/5, ulang terpisah, penyimpanan saat buka ulang, masuk dan keluar kuis, penghilangan petunjuk kuis dan penyesuaian header mendatar. Regresi Node lulus untuk geometri, identitas data, fokus, proyeksi dan jeda. Pemeriksaan jalur WebGL di GPU, perangkat fisik, mutu suara dan kuis lengkap masih terbuka.
- [Pedoman lintas seri di main](https://github.com/MAHER1997-C/lab-virtual-ipa/blob/main/AGENTS.md) 9b598c0 dan salinan cabang ini 2ee72bf. Baca sebelum melanjutkan. Selanjutnya terapkan dua mode dan lingkungan yang sesuai pada seri lain. Perubahan aplikasi belum masuk main.
