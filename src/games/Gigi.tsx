import { useEffect, useMemo, useRef, useState } from 'react'
import { AlatSeret, Petunjuk } from '../Alat'
import { LatarDekat } from '../art/Latar'
import { jarak, type Titik } from '../stage'
import { sfx, ucap } from '../suara'
import { RAK, type PropsGame } from './tata'

const MULUT = { x: 620, y: 410 }

interface Gigi { x: number; y: number; w: number; h: number; atas: boolean }

function susunGigi(): Gigi[] {
  const g: Gigi[] = []
  for (let i = 0; i < 6; i++) {
    const t = (i - 2.5) / 2.5 // -1..1
    g.push({ x: MULUT.x + t * 190 - 30, y: MULUT.y - 150 + Math.abs(t) * 30, w: 60, h: 70, atas: true })
    g.push({ x: MULUT.x + t * 170 - 28, y: MULUT.y + 90 - Math.abs(t) * 30, w: 56, h: 64, atas: false })
  }
  return g
}

/** Gigi kotor (tampak dekat): sikat sampai bersih → kumur dengan air. */
export function Gigi({ pasien, setEkspresi, selesai }: PropsGame) {
  const [langkah, setLangkah] = useState<'sikat' | 'kumur' | 'beres'>('sikat')
  const gigi = useMemo(susunGigi, [])
  const nodaAwal = useMemo(() => {
    const pilih = [...gigi.keys()].sort(() => Math.random() - 0.5).slice(0, 7)
    return pilih.map((i, n) => ({
      x: gigi[i].x + gigi[i].w / 2 + (Math.random() - 0.5) * 20,
      y: gigi[i].y + gigi[i].h / 2 + (Math.random() - 0.5) * 20,
      hp: 1,
      sisa: n < 2, // sisa makanan hijau
    }))
  }, [gigi])
  const [noda, setNoda] = useState(nodaAwal)
  const [busa, setBusa] = useState<{ id: number; x: number; y: number }[]>([])
  const [kilap, setKilap] = useState(false)
  const idBusa = useRef(0)
  const timer = useRef<number[]>([])

  useEffect(() => {
    ucap('gigi_mulai')
    const t = timer.current
    return () => t.forEach(clearTimeout)
  }, [])

  function sikat(u: Titik) {
    let kena = false
    const baru = noda.map((n) => {
      if (n.hp > 0 && jarak(u, n) < 90) {
        kena = true
        return { ...n, hp: Math.max(0, n.hp - 0.16) }
      }
      return n
    })
    if (jarak(u, MULUT) < 260 && Math.random() < 0.35) {
      const id = ++idBusa.current
      setBusa((b) => [...b.slice(-30), { id, x: u.x + (Math.random() - 0.5) * 40, y: u.y + (Math.random() - 0.5) * 40 }])
    }
    if (!kena) return
    sfx.gosok(4000)
    const bersih = baru.filter((n) => n.hp <= 0).length / baru.length
    setNoda(bersih >= 0.8 ? baru.map((n) => ({ ...n, hp: 0 })) : baru)
    if (bersih >= 0.8) {
      sfx.ding()
      ucap('gigi_kumur')
      setLangkah('kumur')
    }
  }

  const { kulit } = pasien.rupa
  return (
    <>
      <svg className="adegan-dekat" viewBox="0 0 1280 720" width="1280" height="720">
        <LatarDekat />
        <ellipse cx={MULUT.x} cy={MULUT.y} rx="420" ry="330" fill={kulit} />
        <path d={`M${MULUT.x - 40} ${MULUT.y - 300} Q${MULUT.x} ${MULUT.y - 270} ${MULUT.x + 40} ${MULUT.y - 300}`} stroke="rgba(0,0,0,0.15)" strokeWidth="10" fill="none" strokeLinecap="round" />
        <ellipse cx={MULUT.x} cy={MULUT.y} rx="300" ry="215" fill="#E57373" />
        <ellipse cx={MULUT.x} cy={MULUT.y} rx="262" ry="178" fill="#5D1A1A" />
        <ellipse cx={MULUT.x} cy={MULUT.y + 95} rx="160" ry="70" fill="#F48FB1" />
        {gigi.map((g, i) => (
          <rect key={i} x={g.x} y={g.y} width={g.w} height={g.h} rx="18" fill="#FFFFFF" stroke="#E0E0E0" strokeWidth="3" />
        ))}
        {noda.map((n, i) => (
          <g key={i} opacity={n.hp}>
            {n.sisa ? (
              <path d={`M${n.x - 14} ${n.y} q8 -16 18 -4 q12 -8 12 8 q-6 12 -20 8 q-12 4 -10 -12 Z`} fill="#8BC34A" />
            ) : (
              <ellipse cx={n.x} cy={n.y} rx="17" ry="13" fill="#D4A017" opacity="0.85" />
            )}
          </g>
        ))}
        {kilap &&
          gigi.filter((_, i) => i % 3 === 0).map((g, i) => (
            <text key={i} x={g.x + g.w / 2} y={g.y + 10} fontSize="30" textAnchor="middle" className="kilau-gigi">
              ✨
            </text>
          ))}
      </svg>
      {busa.map((b) => (
        <div key={b.id} className="busa" style={{ left: b.x - 14, top: b.y - 14 }} />
      ))}

      {langkah === 'sikat' && (
        <>
          <AlatSeret nama="sikat" rumah={RAK[0]} aktif onGerak={sikat} />
          <Petunjuk kunci="sikat" dari={RAK[0]} ke={MULUT} />
        </>
      )}
      {langkah === 'kumur' && (
        <>
          <AlatSeret
            nama="gelas"
            rumah={RAK[0]}
            aktif
            onLepas={(u) => {
              if (jarak(u, MULUT) < 280) {
                sfx.gelembung()
                setBusa([])
                setKilap(true)
                setEkspresi('senang')
                setLangkah('beres')
                timer.current.push(window.setTimeout(selesai, 1500))
                return true
              }
              return false
            }}
          />
          <Petunjuk kunci="kumur" dari={RAK[0]} ke={MULUT} />
        </>
      )}
    </>
  )
}
