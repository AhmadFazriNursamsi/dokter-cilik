#!/usr/bin/env python3
"""Buat suara narator (public/suara/*.mp3) dengan edge-tts, suara id-ID-GadisNeural.
   python3 scripts/suara.py          # hanya yang belum ada
   python3 scripts/suara.py --semua  # buat ulang semua"""
import os, subprocess, sys, tempfile, time

BARIS = {
    "halo": "Halo, Dokter Cilik! Pasien sudah menunggu. Ayo pilih satu pasien!",
    "demam_mulai": "Badannya panas. Ayo ukur suhunya. Tempelkan termometer ke mulutnya!",
    "demam_panas": "Wah, panas sekali! Ayo beri sirup obat.",
    "demam_kompres": "Sekarang tempelkan kompres di dahinya.",
    "luka_mulai": "Aduh, lututnya luka. Bersihkan dulu kotorannya dengan kapas!",
    "luka_salep": "Sudah bersih! Sekarang oleskan salep di lukanya.",
    "luka_plester": "Terakhir, tempelkan plester.",
    "batuk_mulai": "Uhuk, uhuk! Dengarkan dadanya dengan stetoskop. Cari tiga detak jantung, ya!",
    "batuk_obat": "Sudah ketemu! Sekarang beri obat batuk.",
    "gigi_mulai": "Giginya kotor dan sakit. Ayo sikat giginya sampai bersih!",
    "gigi_kumur": "Bersih! Sekarang kumur-kumur dengan air.",
    "hebat": "Hebat!",
    "pintar": "Pintar sekali!",
    "bagus": "Bagus!",
    "sembuh": "Hore! Pasien sudah sembuh. Terima kasih, Dokter! Kamu dapat stiker!",
    "stiker_buku": "Ini koleksi stikermu!",
}

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "suara")
os.makedirs(OUT, exist_ok=True)
semua = "--semua" in sys.argv
for kunci, teks in BARIS.items():
    tujuan = os.path.join(OUT, kunci + ".mp3")
    if os.path.exists(tujuan) and not semua:
        continue
    with tempfile.TemporaryDirectory() as d:
        mentah = os.path.join(d, "a.mp3")
        for coba in range(4):  # layanan edge-tts kadang gagal sesaat
            r = subprocess.run(["uvx", "edge-tts", "-v", "id-ID-GadisNeural", "--rate=-4%", "--pitch=+12Hz",
                                "-t", teks, "--write-media", mentah], capture_output=True, text=True)
            if r.returncode == 0:
                break
            time.sleep(2 + coba * 2)
        else:
            sys.exit(f"gagal {kunci}: {r.stderr[-300:]}")
        # buang hening di awal & akhir, mono 64 kbps (kecil untuk APK)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mentah, "-af",
                        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-13:TP=-1:LRA=7",
                        "-ac", "1", "-b:a", "64k", tujuan], check=True)
    print("ok", kunci)
