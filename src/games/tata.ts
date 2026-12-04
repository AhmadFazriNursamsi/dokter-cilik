import { TITIK_ANAK, type Ekspresi } from '../art/Anak'
import type { Pasien } from '../data'
import type { Titik } from '../stage'

/** Letak pasien (tampak setengah badan) di ruang periksa. */
export const ANAK = { x: 330, y: 148, lebar: 420 }
const K = ANAK.lebar / 400

export function titikAnak(nama: keyof typeof TITIK_ANAK): Titik {
  const p = TITIK_ANAK[nama]
  return { x: ANAK.x + p.x * K, y: ANAK.y + p.y * K }
}

export function dariGambarAnak(x: number, y: number): Titik {
  return { x: ANAK.x + x * K, y: ANAK.y + y * K }
}

/** Rak alat di kanan layar. */
export const RAK = [
  { x: 1180, y: 300 },
  { x: 1180, y: 520 },
]

export interface PropsGame {
  pasien: Pasien
  ekspresi: Ekspresi
  setEkspresi: (e: Ekspresi) => void
  selesai: () => void
}
