export type Keluhan = 'demam' | 'luka' | 'batuk' | 'gigi'
export type GayaRambut = 'pendek' | 'panjang' | 'kuncir' | 'keriting' | 'jilbab'

export interface Rupa {
  kulit: string
  rambut: GayaRambut
  warnaRambut: string // untuk jilbab: warna jilbab
  baju: string
}

export interface Pasien {
  id: number
  nama: string
  rupa: Rupa
  keluhan: Keluhan[]
  nangis: boolean
}

export const IKON: Record<Keluhan, string> = {
  demam: '🌡️',
  luka: '🩹',
  batuk: '🩺',
  gigi: '🦷',
}

export const JUDUL_KELUHAN: Record<Keluhan, string> = {
  demam: 'Demam',
  luka: 'Lutut luka',
  batuk: 'Batuk',
  gigi: 'Sakit gigi',
}

const NAMA_L = ['Raka', 'Dimas', 'Bima', 'Fajar', 'Arya', 'Galih', 'Rizky', 'Adit']
const NAMA_P = ['Nara', 'Ayu', 'Salsa', 'Putri', 'Intan', 'Laras', 'Citra', 'Nisa']
const KULIT = ['#F8D7BA', '#EDB98F', '#D49A6A', '#A86F48']
const RAMBUT = ['#2B1B12', '#3E2617', '#1C1C1C', '#5A3418']
const JILBAB = ['#F48FB1', '#81D4FA', '#B39DDB', '#FFCC80', '#A5D6A7']
const BAJU = ['#FF8A65', '#4FC3F7', '#81C784', '#FFD54F', '#BA68C8', '#F06292', '#4DB6AC']
const SEMUA_KELUHAN: Keluhan[] = ['demam', 'luka', 'batuk', 'gigi']

const acak = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

let nomor = 0

export function pasienBaru(hindari: string[] = []): Pasien {
  const lakiLaki = Math.random() < 0.5
  let nama = acak(lakiLaki ? NAMA_L : NAMA_P)
  for (let i = 0; i < 10 && hindari.includes(nama); i++) nama = acak(lakiLaki ? NAMA_L : NAMA_P)
  const rambut: GayaRambut = lakiLaki
    ? acak(['pendek', 'pendek', 'keriting'] as GayaRambut[])
    : acak(['panjang', 'kuncir', 'jilbab', 'keriting'] as GayaRambut[])
  const jumlah = Math.random() < 0.55 ? 1 : 2
  const keluhan = [...SEMUA_KELUHAN].sort(() => Math.random() - 0.5).slice(0, jumlah)
  return {
    id: ++nomor,
    nama,
    rupa: {
      kulit: acak(KULIT),
      rambut,
      warnaRambut: rambut === 'jilbab' ? acak(JILBAB) : acak(RAMBUT),
      baju: acak(BAJU),
    },
    keluhan,
    nangis: Math.random() < 0.4,
  }
}

// ---------- Stiker hadiah ----------

export const STIKER = ['⭐', '🌈', '🚀', '🦄', '🐱', '🐶', '🍓', '🦋', '🌻', '🐳', '🍩', '🎈', '🐼', '🦖', '🍉', '🐥', '🌙', '🚂']

const KUNCI_STIKER = 'dokter-cilik:stiker'

export function bacaStiker(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_STIKER) || '[]')
  } catch {
    return []
  }
}

export function tambahStiker(s: string) {
  const a = bacaStiker()
  a.push(s)
  try {
    localStorage.setItem(KUNCI_STIKER, JSON.stringify(a))
  } catch {
    /* penyimpanan penuh/dimatikan */
  }
}

export function stikerAcak() {
  return acak(STIKER)
}
