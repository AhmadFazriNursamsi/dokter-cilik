import { useEffect, useRef, useState } from 'react'
import { Anak } from '../art/Anak'
import { GambarAlat } from '../art/Alat'
import { AlatSeret, Petunjuk } from '../Alat'
import { jarak } from '../stage'
import { sfx, ucap } from '../suara'
import { ANAK, RAK, titikAnak, type PropsGame } from './tata'

/** Demam: ukur suhu dengan termometer → beri sirup → tempel kompres di dahi. */
export function Demam({ pasien, ekspresi, setEkspresi, selesai }: PropsGame) {
  const [langkah, setLangkah] = useState<'termometer' | 'baca' | 'sirup' | 'kompres' | 'beres'>('termometer')
  const [suhu, setSuhu] = useState(36)
  const [demam, setDemam] = useState(1)
  const [kompres, setKompres] = useState(false)
  const timer = useRef<number[]>([])
  const mulut = titikAnak('mulut')
  const dahi = titikAnak('dahi')

  useEffect(() => {
    ucap('demam_mulai')
    const t = timer.current
    return () => t.forEach(clearTimeout)
  }, [])

  const nanti = (ms: number, f: () => void) => timer.current.push(window.setTimeout(f, ms))

  function bacaSuhu() {
    setLangkah('baca')
    setEkspresi('biasa')
    let s = 36
    const naik = window.setInterval(() => {
      s = Math.min(38.6, s + 0.2)
      setSuhu(Math.round(s * 10) / 10)
      sfx.bip()
      if (s >= 38.6) {
        clearInterval(naik)
        sfx.ding()
        ucap('demam_panas')
        nanti(1600, () => setLangkah('sirup'))
      }
    }, 140)
    timer.current.push(naik)
  }

  return (
    <>
      <div className="pasien-besar" style={{ left: ANAK.x, top: ANAK.y }}>
        <Anak rupa={pasien.rupa} ekspresi={ekspresi} demam={demam} kompres={kompres} lebar={ANAK.lebar} />
      </div>

      {(langkah === 'baca' || langkah === 'sirup') && (
        <>
          <div className="alat-terpasang" style={{ left: mulut.x - 30, top: mulut.y - 172, transform: 'rotate(130deg)', transformOrigin: '30px 172px' }}>
            {langkah === 'baca' && <GambarAlat nama="termometer" />}
          </div>
          <div className={`gelembung-suhu ${suhu >= 37.5 ? 'panas' : ''}`} style={{ left: mulut.x + 120, top: mulut.y - 190 }}>
            {suhu.toFixed(1).replace('.', ',')}°C
          </div>
        </>
      )}

      {langkah === 'termometer' && (
        <>
          <AlatSeret
            nama="termometer"
            rumah={RAK[0]}
            aktif
            onLepas={(u) => {
              if (jarak(u, mulut) < 140) {
                sfx.tempel()
                bacaSuhu()
                return true
              }
              return false
            }}
          />
          <Petunjuk kunci="termometer" dari={RAK[0]} ke={mulut} />
        </>
      )}

      {langkah === 'sirup' && (
        <>
          <AlatSeret
            nama="sirup"
            rumah={RAK[0]}
            aktif
            onLepas={(u) => {
              if (jarak(u, mulut) < 150) {
                setEkspresi('mangap')
                sfx.teguk()
                setDemam(0.5)
                nanti(800, () => {
                  setEkspresi('biasa')
                  ucap('demam_kompres')
                  setLangkah('kompres')
                })
                return true
              }
              return false
            }}
          />
          <Petunjuk kunci="sirup" dari={RAK[0]} ke={mulut} />
        </>
      )}

      {langkah === 'kompres' && (
        <>
          <AlatSeret
            nama="kompres"
            rumah={RAK[0]}
            aktif
            onLepas={(u) => {
              if (jarak(u, dahi) < 160) {
                sfx.tempel()
                setKompres(true)
                setDemam(0)
                setEkspresi('senang')
                setLangkah('beres')
                nanti(1300, selesai)
                return true
              }
              return false
            }}
          />
          <Petunjuk kunci="kompres" dari={RAK[0]} ke={dahi} />
        </>
      )}
    </>
  )
}
