import type { Rupa } from '../data'

export type Ekspresi = 'sedih' | 'nangis' | 'biasa' | 'senang' | 'mangap'

/** Titik penting tubuh dalam koordinat gambar (viewBox 400x540). */
export const TITIK_ANAK = {
  dahi: { x: 200, y: 118 },
  hidung: { x: 200, y: 222 },
  mulut: { x: 200, y: 262 },
  dada: { x: 200, y: 470 },
}

interface Props {
  rupa: Rupa
  ekspresi: Ekspresi
  demam?: number // 0..1, pipi merah + keringat
  kompres?: boolean
  lebar?: number
  jubah?: boolean // jas dokter (layar judul)
}

function gelap(hex: string, f = 0.82) {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.round(((n >> 16) & 255) * f)
  const g = Math.round(((n >> 8) & 255) * f)
  const b = Math.round((n & 255) * f)
  return `rgb(${r},${g},${b})`
}

export function Anak({ rupa, ekspresi, demam = 0, kompres = false, lebar = 400, jubah = false }: Props) {
  const { kulit, rambut, warnaRambut: wr, baju } = rupa
  const jilbab = rambut === 'jilbab'
  const garis = '#3B2418'

  return (
    <svg viewBox="0 0 400 540" width={lebar} height={(lebar * 540) / 400} style={{ overflow: 'visible' }}>
      {/* ---- rambut belakang ---- */}
      {rambut === 'panjang' && <path d="M84 170 Q70 330 112 372 L288 372 Q330 330 316 170 Z" fill={wr} />}
      {rambut === 'kuncir' && (
        <g fill={wr}>
          <ellipse cx="62" cy="170" rx="42" ry="56" transform="rotate(-18 62 170)" />
          <ellipse cx="338" cy="170" rx="42" ry="56" transform="rotate(18 338 170)" />
        </g>
      )}
      {jilbab && <path d="M58 200 Q52 52 200 46 Q348 52 342 200 L360 420 Q200 470 40 420 Z" fill={wr} />}

      {/* ---- badan ---- */}
      <path d="M48 540 Q50 398 150 368 L250 368 Q350 398 352 540 Z" fill={jubah ? '#FFFFFF' : baju} stroke={jubah ? '#D6E4EA' : 'none'} strokeWidth="3" />
      {jubah && (
        <g>
          <path d="M150 368 L200 470 L250 368 Z" fill={baju} />
          <path d="M150 368 L190 470 L170 540" fill="none" stroke="#D6E4EA" strokeWidth="4" />
          <path d="M250 368 L210 470 L230 540" fill="none" stroke="#D6E4EA" strokeWidth="4" />
          <path d="M120 420 Q110 470 150 480 Q190 470 180 430" fill="none" stroke="#5C6B73" strokeWidth="7" strokeLinecap="round" />
          <circle cx="182" cy="428" r="12" fill="#B0BEC5" stroke="#5C6B73" strokeWidth="4" />
          <rect x="262" y="440" width="44" height="34" rx="6" fill="#E3F2FD" stroke="#90CAF9" strokeWidth="3" />
          <path d="M276 457 h16 M284 449 v16" stroke="#E53935" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {!jubah && !jilbab && <path d="M162 368 Q200 400 238 368" fill="none" stroke={gelap(baju)} strokeWidth="8" strokeLinecap="round" />}

      {/* ---- leher & telinga ---- */}
      {!jilbab && <rect x="168" y="292" width="64" height="86" rx="24" fill={gelap(kulit, 0.93)} />}
      {!jilbab && (
        <g fill={kulit}>
          <ellipse cx="84" cy="200" rx="22" ry="30" />
          <ellipse cx="316" cy="200" rx="22" ry="30" />
        </g>
      )}

      {/* ---- kepala ---- */}
      <ellipse cx="200" cy="190" rx={jilbab ? 108 : 118} ry={jilbab ? 116 : 122} fill={kulit} />

      {/* ---- rambut depan ---- */}
      {rambut === 'pendek' && (
        <path d="M80 182 Q74 62 200 56 Q326 62 320 182 Q306 128 268 112 Q246 134 214 116 Q186 138 150 112 Q104 124 80 182 Z" fill={wr} />
      )}
      {rambut === 'panjang' && (
        <path d="M82 196 Q72 58 200 54 Q328 58 318 196 Q300 110 236 100 Q200 138 160 104 Q100 118 82 196 Z" fill={wr} />
      )}
      {rambut === 'kuncir' && (
        <g>
          <path d="M82 186 Q76 60 200 56 Q324 60 318 186 Q290 104 200 102 Q110 104 82 186 Z" fill={wr} />
          <circle cx="96" cy="128" r="11" fill="#FF6F91" />
          <circle cx="304" cy="128" r="11" fill="#FF6F91" />
        </g>
      )}
      {rambut === 'keriting' && (
        <g fill={wr}>
          {[
            [92, 150], [104, 106], [138, 76], [178, 60], [222, 60], [262, 76], [296, 106], [308, 150],
            [150, 104], [200, 92], [250, 104],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i > 7 ? 30 : 34} />
          ))}
        </g>
      )}
      {jilbab && <path d="M86 176 Q90 66 200 64 Q310 66 314 176 Q290 112 200 108 Q110 112 86 176 Z" fill={wr} />}
      {jilbab && <path d="M92 250 Q120 320 200 330 Q280 320 308 250 L330 330 Q200 380 70 330 Z" fill={wr} />}

      {/* ---- pipi ---- */}
      <g fill="#FF8A80" opacity={0.35 + demam * 0.45}>
        <ellipse cx="128" cy="238" rx="24" ry="15" />
        <ellipse cx="272" cy="238" rx="24" ry="15" />
      </g>
      {demam > 0 && <ellipse cx="200" cy="150" rx="96" ry="60" fill="#FF5252" opacity={demam * 0.18} />}

      {/* ---- alis & mata ---- */}
      <Mata ekspresi={ekspresi} garis={garis} />

      {/* ---- hidung ---- */}
      <path d="M192 226 Q200 234 208 226" fill="none" stroke={gelap(kulit, 0.7)} strokeWidth="5" strokeLinecap="round" />

      {/* ---- mulut ---- */}
      <Mulut ekspresi={ekspresi} />

      {/* ---- keringat demam ---- */}
      {demam > 0.3 && (
        <g fill="#81D4FA" stroke="#4FC3F7" strokeWidth="2">
          <path d="M300 112 Q310 130 300 140 Q290 130 300 112 Z" />
          <path d="M94 136 Q102 150 94 158 Q86 150 94 136 Z" />
        </g>
      )}

      {/* ---- kompres ---- */}
      {kompres && (
        <g>
          <rect x="128" y="92" width="144" height="48" rx="16" fill="#B3E5FC" stroke="#4FC3F7" strokeWidth="4" />
          <path d="M150 104 h100 M150 118 h100" stroke="#E1F5FE" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  )
}

function Mata({ ekspresi, garis }: { ekspresi: Ekspresi; garis: string }) {
  const sedih = ekspresi === 'sedih' || ekspresi === 'nangis'
  return (
    <g>
      {/* alis */}
      <g stroke={garis} strokeWidth="7" strokeLinecap="round" fill="none">
        {sedih ? (
          <>
            <path d="M132 168 L170 156" />
            <path d="M230 156 L268 168" />
          </>
        ) : (
          <>
            <path d="M132 160 Q151 150 170 158" />
            <path d="M230 158 Q249 150 268 160" />
          </>
        )}
      </g>
      {ekspresi === 'senang' && (
        <g stroke={garis} strokeWidth="8" strokeLinecap="round" fill="none">
          <path d="M136 200 Q153 180 170 200" />
          <path d="M230 200 Q247 180 264 200" />
        </g>
      )}
      {ekspresi === 'nangis' && (
        <g>
          <g stroke={garis} strokeWidth="8" strokeLinecap="round" fill="none">
            <path d="M136 192 Q153 204 170 192" />
            <path d="M230 192 Q247 204 264 192" />
          </g>
          <g fill="#4FC3F7" opacity="0.85">
            <path d="M146 204 Q138 232 150 244 Q162 232 154 204 Z" />
            <path d="M246 204 Q238 232 250 244 Q262 232 254 204 Z" />
          </g>
        </g>
      )}
      {(ekspresi === 'biasa' || ekspresi === 'sedih' || ekspresi === 'mangap') && (
        <g>
          <ellipse cx="153" cy="196" rx="13" ry={ekspresi === 'sedih' ? 15 : 17} fill={garis} />
          <ellipse cx="247" cy="196" rx="13" ry={ekspresi === 'sedih' ? 15 : 17} fill={garis} />
          <circle cx="158" cy="189" r="5" fill="#fff" />
          <circle cx="252" cy="189" r="5" fill="#fff" />
          {ekspresi === 'sedih' && (
            <g fill="#4FC3F7" opacity="0.7">
              <circle cx="140" cy="214" r="5" />
            </g>
          )}
        </g>
      )}
    </g>
  )
}

function Mulut({ ekspresi }: { ekspresi: Ekspresi }) {
  switch (ekspresi) {
    case 'senang':
      return (
        <g>
          <path d="M160 252 Q200 304 240 252 Z" fill="#9C2F2F" />
          <path d="M178 278 Q200 296 222 278 Q200 268 178 278 Z" fill="#FF8A80" />
        </g>
      )
    case 'mangap':
      return (
        <g>
          <ellipse cx="200" cy="264" rx="22" ry="26" fill="#7A1F1F" />
          <ellipse cx="200" cy="278" rx="14" ry="9" fill="#FF8A80" />
        </g>
      )
    case 'nangis':
      return (
        <g>
          <path d="M172 276 Q200 244 228 276 Q200 268 172 276 Z" fill="#7A1F1F" />
        </g>
      )
    case 'sedih':
      return <path d="M176 272 Q200 252 224 272" fill="none" stroke="#7A3B2E" strokeWidth="7" strokeLinecap="round" />
    default:
      return <path d="M178 260 Q200 276 222 260" fill="none" stroke="#7A3B2E" strokeWidth="7" strokeLinecap="round" />
  }
}
