/**
 * Gambar alat dokter. Tiap alat punya ukuran (w,h) dan "ujung" (tip) = titik yang dipakai
 * untuk mengenai sasaran saat diseret (mis. bola termometer, bulu sikat gigi).
 */
export type NamaAlat = 'termometer' | 'sirup' | 'kompres' | 'kapas' | 'salep' | 'plester' | 'stetoskop' | 'obatBatuk' | 'sikat' | 'gelas'

export interface InfoAlat {
  w: number
  h: number
  tip: { x: number; y: number }
  label: string
}

export const ALAT: Record<NamaAlat, InfoAlat> = {
  termometer: { w: 60, h: 190, tip: { x: 30, y: 172 }, label: 'Termometer' },
  sirup: { w: 150, h: 70, tip: { x: 34, y: 34 }, label: 'Sirup' },
  kompres: { w: 150, h: 70, tip: { x: 75, y: 35 }, label: 'Kompres' },
  kapas: { w: 110, h: 110, tip: { x: 55, y: 55 }, label: 'Kapas' },
  salep: { w: 70, h: 170, tip: { x: 35, y: 8 }, label: 'Salep' },
  plester: { w: 150, h: 64, tip: { x: 75, y: 32 }, label: 'Plester' },
  stetoskop: { w: 120, h: 170, tip: { x: 60, y: 140 }, label: 'Stetoskop' },
  obatBatuk: { w: 150, h: 70, tip: { x: 34, y: 34 }, label: 'Obat batuk' },
  sikat: { w: 70, h: 200, tip: { x: 35, y: 30 }, label: 'Sikat gigi' },
  gelas: { w: 100, h: 120, tip: { x: 50, y: 20 }, label: 'Air' },
}

export function GambarAlat({ nama }: { nama: NamaAlat }) {
  const { w, h } = ALAT[nama]
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{ overflow: 'visible', display: 'block' }}>
      {gambar(nama)}
    </svg>
  )
}

function sendok(warna: string) {
  return (
    <g>
      <rect x="58" y="28" width="88" height="14" rx="7" fill="#CFD8DC" stroke="#90A4AE" strokeWidth="3" />
      <ellipse cx="34" cy="34" rx="30" ry="24" fill="#ECEFF1" stroke="#90A4AE" strokeWidth="3" />
      <ellipse cx="34" cy="35" rx="21" ry="15" fill={warna} />
      <ellipse cx="27" cy="30" rx="6" ry="3" fill="#fff" opacity="0.7" />
    </g>
  )
}

function gambar(nama: NamaAlat) {
  switch (nama) {
    case 'termometer':
      return (
        <g>
          <rect x="16" y="6" width="28" height="160" rx="14" fill="#FFFFFF" stroke="#90A4AE" strokeWidth="4" />
          <rect x="25" y="40" width="10" height="120" rx="5" fill="#FFCDD2" />
          <rect x="25" y="110" width="10" height="56" rx="5" fill="#E53935" />
          <circle cx="30" cy="172" r="15" fill="#E53935" stroke="#B71C1C" strokeWidth="3" />
          {[50, 70, 90, 110, 130].map((y) => (
            <path key={y} d={`M16 ${y} h8`} stroke="#90A4AE" strokeWidth="3" />
          ))}
        </g>
      )
    case 'sirup':
      return sendok('#F06292')
    case 'obatBatuk':
      return sendok('#FFB74D')
    case 'kompres':
      return (
        <g>
          <rect x="6" y="8" width="138" height="54" rx="18" fill="#B3E5FC" stroke="#4FC3F7" strokeWidth="4" />
          <path d="M26 24 h98 M26 40 h98" stroke="#E1F5FE" strokeWidth="6" strokeLinecap="round" />
          <path d="M40 66 q4 8 0 12 q-4 -4 0 -12 Z M110 66 q4 8 0 12 q-4 -4 0 -12 Z" fill="#4FC3F7" />
        </g>
      )
    case 'kapas':
      return (
        <g>
          {[
            [40, 42, 26], [68, 40, 24], [55, 64, 28], [34, 66, 20], [78, 66, 20],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" stroke="#E0E0E0" strokeWidth="3" />
          ))}
          <circle cx="58" cy="56" r="16" fill="#FFE082" opacity="0.6" />
        </g>
      )
    case 'salep':
      return (
        <g>
          <rect x="26" y="2" width="18" height="22" rx="4" fill="#FFFFFF" stroke="#90A4AE" strokeWidth="3" />
          <path d="M14 24 L56 24 L62 150 Q35 166 8 150 Z" fill="#AED581" stroke="#7CB342" strokeWidth="4" />
          <rect x="18" y="70" width="34" height="40" rx="6" fill="#F1F8E9" />
          <path d="M35 80 v20 M25 90 h20" stroke="#E53935" strokeWidth="6" strokeLinecap="round" />
          <path d="M8 152 L62 152 L60 166 L10 166 Z" fill="#7CB342" />
        </g>
      )
    case 'plester':
      return <Plester />
    case 'stetoskop':
      return (
        <g>
          <path d="M30 8 Q20 70 60 90 Q100 70 90 8" fill="none" stroke="#546E7A" strokeWidth="8" strokeLinecap="round" />
          <circle cx="30" cy="8" r="7" fill="#37474F" />
          <circle cx="90" cy="8" r="7" fill="#37474F" />
          <path d="M60 90 Q60 110 60 122" stroke="#546E7A" strokeWidth="8" strokeLinecap="round" />
          <circle cx="60" cy="140" r="24" fill="#B0BEC5" stroke="#546E7A" strokeWidth="6" />
          <circle cx="60" cy="140" r="12" fill="#ECEFF1" />
        </g>
      )
    case 'sikat':
      return (
        <g>
          <rect x="24" y="52" width="22" height="146" rx="11" fill="#4FC3F7" stroke="#0288D1" strokeWidth="3" />
          <rect x="14" y="12" width="42" height="44" rx="8" fill="#E3F2FD" stroke="#0288D1" strokeWidth="3" />
          {[20, 28, 36, 44].map((x) => (
            <path key={x} d={`M${x} 14 v40`} stroke="#90CAF9" strokeWidth="3" />
          ))}
          <path d="M12 16 Q35 -4 58 16 Q35 8 12 16 Z" fill="#FFFFFF" stroke="#B3E5FC" strokeWidth="2" />
          <circle cx="24" cy="10" r="5" fill="#80DEEA" />
          <circle cx="44" cy="8" r="5" fill="#80DEEA" />
        </g>
      )
    case 'gelas':
      return (
        <g>
          <path d="M10 10 L90 10 L80 114 L20 114 Z" fill="#E1F5FE" stroke="#81D4FA" strokeWidth="4" opacity="0.95" />
          <path d="M16 40 L84 40 L80 110 L20 110 Z" fill="#4FC3F7" opacity="0.7" />
          <path d="M24 20 L22 100" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
        </g>
      )
  }
}

export function Plester({ x = 0, y = 0, putar = 0 }: { x?: number; y?: number; putar?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${putar} 75 32)`}>
      <rect x="4" y="8" width="142" height="48" rx="24" fill="#FFCC80" stroke="#E0A458" strokeWidth="3" />
      <rect x="52" y="12" width="46" height="40" rx="8" fill="#FFE0B2" />
      {[18, 30, 112, 124].map((cx) =>
        [22, 42].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" fill="#E0A458" />),
      )}
    </g>
  )
}
