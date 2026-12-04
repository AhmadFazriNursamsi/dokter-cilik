# Dokter Cilik — panduan untuk Claude Code

Game anak "main dokter-dokteran" (React 19 + Vite + TypeScript). Repo PUBLIK github.com/AhmadFazriNursamsi/dokter-cilik. Dibuat 4 Des 2026 untuk keluarga user (tanpa Play Store). JANGAN meniru Doctor Kids/Bubadu (tokoh, gambar, tampilan): semua aset buatan sendiri.

- Bahasa Indonesia sederhana. Setiap revisi: commit + push (APK otomatis dibangun).
- Panggung tetap 1280x720 diskalakan (`src/stage.tsx`); semua koordinat game memakai ukuran ini.
- Tokoh: `src/art/Anak.tsx` (SVG, ekspresi sedih/nangis/biasa/senang/mangap, rambut pendek/panjang/kuncir/keriting/jilbab). Alat: `src/art/Alat.tsx` (tip = titik kena). Seret: `src/Alat.tsx` (AlatSeret + Petunjuk tangan setelah 5 dtk diam).
- Permainan: `src/games/{Demam,Luka,Batuk,Gigi}.tsx`, susunan di `src/games/tata.ts`. Tambah keluhan baru: tipe di `data.ts` (Keluhan, IKON, JUDUL_KELUHAN) + GAME di `scenes/Periksa.tsx` + suara di `scripts/suara.py`.
- Suara narator: `python3 scripts/suara.py` (uvx edge-tts id-ID-GadisNeural) -> `public/suara/*.mp3`. Efek suara: Web Audio di `src/suara.ts`.
- Uji: `?uji=demam,luka` memaksa keluhan pasien pertama. Uji otomatis dengan Playwright (uv run --with playwright==1.55.0) + screenshot.
- APK: `android/` (package id.laravelia.doktercilik, Java, WebView + androidx.webkit WebViewAssetLoader di https://appassets.androidplatform.net/assets/index.html, sensorLandscape, layar penuh, tombol kembali = konfirmasi keluar). CI `.github/workflows/apk.yml`: npm build -> salin dist ke assets -> gradle -> Release `apk-v1.0.<run>`. AppUpdater = salinan dari Liliya (repo dokter-cilik).
- Kunci tanda tangan: PKCS12 di `~/.config/dokter-cilik/` (dokter-cilik.p12 + keystore-password.txt, alias `dokter`), secret CI DC_KEYSTORE_BASE64/DC_KEYSTORE_PASSWORD/DC_KEY_ALIAS. HILANG = pembaruan APK tidak bisa dipasang di atas versi lama -> user wajib simpan cadangan.
