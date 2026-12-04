# Klinik Dokter Cilik

Game main dokter-dokteran untuk anak, berbahasa Indonesia. Anak memilih pasien di ruang tunggu lalu merawatnya:

- **Demam**: ukur suhu dengan termometer, beri sirup, tempel kompres
- **Lutut luka**: bersihkan dengan kapas, oles salep, tempel plester
- **Batuk**: cari 3 detak jantung dengan stetoskop, beri obat batuk
- **Sakit gigi**: sikat sampai bersih, lalu kumur

Pasien yang sembuh memberi stiker untuk buku stiker. Semua gambar dibuat sendiri (SVG), dan narator memakai suara edge-tts.

## Menjalankan

```bash
npm install
npm run dev                 # buka http://localhost:5173
python3 scripts/suara.py    # buat ulang suara narator (butuh uv + ffmpeg)
```

## APK Android

Setiap push ke `main` membuat GitHub Actions membangun game, membungkusnya di `android/` (WebView + WebViewAssetLoader, layar mendatar), lalu menerbitkan Release `apk-v1.0.N`. Aplikasi mengecek dan memasang pembaruan sendiri dari Releases.
