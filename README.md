# GIS Guru Sukabumi V4 — H2 (134 sekolah)

## Menjalankan
1. Ekstrak ZIP ke folder baru `GIS-Guru-V4-H2`. Simpan V3/H1 dan proyek QGIS sebagai cadangan.
2. Buka folder baru ini di VS Code (folder yang berisi index.html).
3. Hentikan server versi lama dengan Ctrl+C, lalu jalankan `py -m http.server 8000` (atau `python -m http.server 8000`).
4. Buka http://localhost:8000/ dan lakukan hard refresh Ctrl+F5. Alternatif: port 8001.
5. Internet diperlukan untuk Leaflet 1.9.4 (unpkg) dan basemap OpenStreetMap. Tidak perlu npm, backend, atau database.

## Cakupan dan keputusan
- Batas 7 kecamatan, 33 kelurahan, serta titik label H1 tidak diubah.
- 134 dari 177 sekolah dari Dapodik/mitra Dinas Pendidikan Kota Sukabumi (30 November 2026) lolos audit awal. 43 lainnya tetap dalam master CSV di luar aplikasi dan menunggu verifikasi. Tidak ada koreksi koordinat atau data guru rekaan.
- 95 SD, 39 SMP; 90 negeri, 44 swasta. NPSN dikonversi ke string agar pencarian dan relasi stabil. GeoJSON web berisi 12 atribut operasional; atribut audit mentah tetap pada file ekspor QGIS pengguna, tidak didistribusikan pada web. QGIS menginferensikan kolom hitungan `jumlah_sekolah_koordinat_sama` menjadi boolean; kolom ini tidak digunakan pada web.
- Navigasi klik, zoom, pan, label, breadcrumb, hover, dan tombol kembali/reset mengikuti V3. Daftar wilayah tetap berbasis viewport (bounding box), breadcrumb mengikuti pusat peta atau sekolah dipilih. Sekolah yang terlihat dapat berada di kelurahan tetangga apabila viewport melintasi batas. Jumlah sekolah pada daftar wilayah adalah jumlah dalam wilayah tersebut yang cocok dengan filter, bukan jumlah semua sekolah yang terdaftar pada mitra.
- Marker SD dan SMP dibedakan dengan label/warna. Clustering grid 48 pixel tanpa plugin baru, hitungan cluster hanya untuk titik dalam viewport sesuai filter. Sel grid tetap; dua titik dekat di sisi berbeda batas grid mungkin tidak tergabung. Klik cluster memperbesar peta; pada zoom maksimum popup menampilkan daftar sekolah dalam cluster. Marker terpilih tetap individual. Jika hanya satu sekolah sesuai filter terlihat pada zoom detail, panel detail otomatis muncul.
- Pencarian nama sekolah/NPSN mengikuti filter aktif; hasil dapat dipilih dari level mana pun. Popup marker dan panel sekolah memuat identitas dan alamat; data guru ditandai belum tersedia. Filter tidak direset oleh tombol Seluruh kota (pilih Semua untuk menghapus filter).
- Tidak ada backend atau data guru. Jangan gunakan jumlah sekolah terpetakan sebagai jumlah keseluruhan atau indikator kebutuhan guru.

## Audit dan uji teknis
- 134 titik valid, 134 NPSN unik, 134 koordinat unik, semuanya cocok dengan tepat satu poligon kelurahan. ID wilayah cocok dengan atribut sumber, hasil audit Python dan Spatial Join QGIS. Koordinat sama dengan CSV uji.
- `node --check assets/js/app.js` dan `node --check assets/js/core.js` lulus.
- `node tests/core.test.cjs` — 12 pengujian lulus; hasil ada di tests/results.txt.
- Unit tests memeriksa data, relasi, zoom, filter, pencarian dan clustering murni. Browser live belum dapat diuji karena DNS/CDN Leaflet tidak tersedia di lingkungan pengembangan; regresi H1 dan uji fitur H2 wajib dilakukan di komputer pengguna.

## H2-QA — checklist pengguna
- [ ] Peta OSM dan 7 kecamatan muncul; total 33 kelurahan dan 134 sekolah.
- [ ] Klik poligon/label kecamatan memasuki kelurahan; hover bekerja.
- [ ] Klik poligon/label kelurahan memasuki sekolah dengan titik nyata.
- [ ] Scroll in/out, tombol +/−, pan, breadcrumb, kembali dan reset bekerja seperti H1.
- [ ] Marker SD/SMP terlihat dan cluster memperbesar peta saat diklik.
- [ ] Jika cluster masih ada pada zoom maksimum, klik dan pilih sekolah dalam daftar popup (N/A jika tidak ditemukan cluster).
- [ ] Klik marker sekolah menampilkan popup dan panel identitas sekolah yang sesuai, tanpa angka guru palsu.
- [ ] Cari NPSN 20221653 dan pilih hasilnya; detail SD NEGERI DAYEUH LUHUR KULON muncul.
- [ ] Cari nama sekolah (contoh: DAYEUH LUHUR KULON).
- [ ] Filter SD = 95; SMP = 39; Negeri (semua jenjang) = 90; Swasta = 44; Semua = 134.
- [ ] Kombinasi filter bekerja pada marker, daftar, statistik wilayah dan hasil pencarian.
- [ ] Zoom out dari sekolah kembali ke layer wilayah dan popup hilang.
- [ ] Panel detail otomatis jika hanya satu sekolah terlihat pada zoom detail.
- [ ] Tampilan menginformasikan 134/177 sekolah; 43 menunggu verifikasi, guru belum tersedia.
- [ ] Tidak ada error JavaScript pada F12 Console. Laporkan kegagalan CDN/tile secara terpisah.

Serahkan hasil H2-QA beserta screenshot jika ada masalah. Verifikasi 43 sekolah dilakukan sebagai jalur terpisah dengan mitra; jangan mengubah koordinat tanpa sumber. H2 belum selesai sampai pengujian browser selesai; cakupan 177 sekolah belum lengkap.
