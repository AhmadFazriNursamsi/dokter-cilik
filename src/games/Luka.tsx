import { useEffect, useMemo, useRef, useState } from 'react'
import { Plester } from '../art/Alat'
import { AlatSeret, Petunjuk } from '../Alat'
import { LatarDekat } from '../art/Latar'
import { jarak, type Titik } from '../stage'
import { sfx, ucap } from '../suara'
import { RAK, type PropsGame } from './tata'

const LUKA = { x: 640, y: 420 }

/** Lutut luka (tampak dekat): bersihkan kotoran dengan kapas → oles salep → tempel plester. */
export function Luka({ pasien, setEkspresi, selesai }: PropsGame) {
  const [langkah, setLangkah] = useState<'kapas' | 'salep' | 'plester' | 'beres'>('kapas')
  const kotoranAwal = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + Math.random() * 0.5
        const r = 20 + Math.random() * 35
        return { x: LUKA.x + Math.cos(a) * r * 1.3, y: LUKA.y + Math.sin(a) * r, hp: 1, s: 7 + Math.random() * 6 }
      }),
    [],
  )
  const [kotoran, setKotoran] = useState(kotoranAwal)
  const [salep, setSalep] = useState(0)
  const [plester, setPlester] = useState(false)
  const terakhir = useRef<Titik | null>(null)
  const timer = useRef<number[]>([])
  const { kulit, baju } = pasien.rupa

  useEffect(() => {
    ucap('luka_mulai')
    const t = timer.current
    return () => t.forEach(clearTimeout)
  }, [])

  function gosokKapas(u: Titik) {
    let kena = false
    const baru = kotoran.map((k) => {
      if (k.hp > 0 && jarak(u, k) < 95) {
        kena = true
        return { ...k, hp: Math.max(0, k.hp - 0.2) }
      }
      return k
    })
    if (!kena) return
    sfx.gosok(3200)
    // Sisa sedikit (>= 80% bersih): sisanya ikut hilang agar anak tidak terjebak
    const bersih = baru.filter((k) => k.hp <= 0).length / baru.length
    setKotoran(bersih >= 0.8 ? baru.map((k) => ({ ...k, hp: 0 })) : baru)
    if (bersih >= 0.8) {
      sfx.ding()
      setEkspresi('biasa')
      ucap('luka_salep')
      setLangkah('salep')
    }
  }

  function olesSalep(u: Titik) {
    const prev = terakhir.current
    terakhir.current = u
    if (!prev || jarak(u, LUKA) > 150) return
    const tambah = jarak(u, prev) / 900
    if (tambah <= 0) return
    sfx.gosok(1500)
    const n = Math.min(1, salep + tambah)
    setSalep(n)
    if (n >= 1) {
      sfx.ding()
      ucap('luka_plester')
      setLangkah('plester')
    }
  }

  return (
    <>
      <svg className="adegan-dekat" viewBox="0 0 1280 720" width="1280" height="720">
        <LatarDekat />
        {/* celana pendek */}
        <rect x="120" y="290" width="300" height="270" rx="50" fill={baju} />
        {/* kaki */}
        <rect x="360" y="335" width="640" height="176" rx="88" fill={kulit} />
        <ellipse cx={LUKA.x} cy={LUKA.y} rx="118" ry="108" fill={kulit} />
        {/* kaus kaki & sepatu */}
        <rect x="930" y="330" width="90" height="182" rx="30" fill="#FFFFFF" stroke="#E0E0E0" strokeWidth="4" />
        <path d="M990 320 Q1080 310 1100 420 Q1110 520 1000 524 L990 524 Z" fill="#5C6BC0" />
        {/* luka */}
        <path
          d={`M${LUKA.x - 70} ${LUKA.y - 20} Q${LUKA.x - 40} ${LUKA.y - 70} ${LUKA.x + 10} ${LUKA.y - 50} Q${LUKA.x + 75} ${LUKA.y - 45} ${LUKA.x + 70} ${LUKA.y + 10} Q${LUKA.x + 60} ${LUKA.y + 65} ${LUKA.x} ${LUKA.y + 55} Q${LUKA.x - 75} ${LUKA.y + 50} ${LUKA.x - 70} ${LUKA.y - 20} Z`}
          fill="#EF9A9A"
        />
        <g stroke="#E53935" strokeWidth="6" strokeLinecap="round" opacity={plester ? 0 : 0.9}>
          <path d={`M${LUKA.x - 45} ${LUKA.y - 15} l60 -18`} />
          <path d={`M${LUKA.x - 35} ${LUKA.y + 12} l75 -14`} />
          <path d={`M${LUKA.x - 20} ${LUKA.y + 35} l50 -8`} />
        </g>
        {/* kotoran */}
        {kotoran.map((k, i) => (
          <g key={i} opacity={k.hp}>
            <circle cx={k.x} cy={k.y} r={k.s} fill="#795548" />
            <circle cx={k.x + 6} cy={k.y + 4} r={k.s * 0.6} fill="#8D6E63" />
          </g>
        ))}
        {/* salep (kilap putih) */}
        <ellipse cx={LUKA.x} cy={LUKA.y} rx="85" ry="68" fill="#F1F8E9" opacity={salep * 0.65} />
        {plester && <Plester x={LUKA.x - 105} y={LUKA.y - 45} putar={-8} />}
      </svg>
      {plester && <div className="kilau" style={{ left: LUKA.x - 60, top: LUKA.y - 140 }}>✨</div>}

      {langkah === 'kapas' && (
        <>
          <AlatSeret nama="kapas" rumah={RAK[0]} aktif onGerak={gosokKapas} />
          <Petunjuk kunci="kapas" dari={RAK[0]} ke={LUKA} />
        </>
      )}
      {langkah === 'salep' && (
        <>
          <AlatSeret
            nama="salep"
            rumah={RAK[0]}
            aktif
            onGerak={olesSalep}
            onLepas={() => {
              terakhir.current = null
              return false
            }}
          />
          <Petunjuk kunci="salep" dari={RAK[0]} ke={LUKA} />
        </>
      )}
      {langkah === 'plester' && (
        <>
          <AlatSeret
            nama="plester"
            rumah={RAK[0]}
            aktif
            onLepas={(u) => {
              if (jarak(u, LUKA) < 190) {
                sfx.tempel()
                setPlester(true)
                setEkspresi('senang')
                setLangkah('beres')
                timer.current.push(window.setTimeout(selesai, 1300))
                return true
              }
              return false
            }}
          />
          <Petunjuk kunci="plester" dari={RAK[0]} ke={LUKA} />
        </>
      )}
    </>
  )
}
