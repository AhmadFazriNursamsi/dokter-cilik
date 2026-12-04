import { useEffect, useRef, useState } from 'react'
import { Anak } from '../art/Anak'
import { AlatSeret, Petunjuk } from '../Alat'
import { jarak, type Titik } from '../stage'
import { sfx, ucap } from '../suara'
import { ANAK, RAK, dariGambarAnak, titikAnak, type PropsGame } from './tata'

const TITIK_DETAK = [dariGambarAnak(140, 450), dariGambarAnak(262, 450), dariGambarAnak(200, 512)]

/** Batuk: cari 3 titik detak di dada dengan stetoskop → beri obat batuk. */
export function Batuk({ pasien, ekspresi, setEkspresi, selesai }: PropsGame) {
  const [langkah, setLangkah] = useState<'stetoskop' | 'obat' | 'beres'>('stetoskop')
  const [ketemu, setKetemu] = useState<boolean[]>([false, false, false])
  const [dekat, setDekat] = useState(-1)
  const [uhuk, setUhuk] = useState(false)
  const timer = useRef<number[]>([])
  const mulut = titikAnak('mulut')
  const dada = titikAnak('dada')

  useEffect(() => {
    ucap('batuk_mulai')
    const t = timer.current
    return () => t.forEach(clearTimeout)
  }, [])

  // "Uhuk!" muncul berkala sampai obat diberikan
  useEffect(() => {
    if (langkah === 'beres') return
    const iv = window.setInterval(() => {
      setUhuk(true)
      window.setTimeout(() => setUhuk(false), 900)
    }, 3200)
    return () => clearInterval(iv)
  }, [langkah])

  function dengar(u: Titik) {
    let terdekat = -1
    TITIK_DETAK.forEach((t, i) => {
      if (!ketemu[i] && jarak(u, t) < 170) terdekat = i
    })
    setDekat(terdekat)
    const i = TITIK_DETAK.findIndex((t, j) => !ketemu[j] && jarak(u, t) < 80)
    if (i < 0) return
    sfx.detak()
    const baru = ketemu.map((k, j) => k || j === i)
    setKetemu(baru)
    if (baru.every(Boolean)) {
      timer.current.push(
        window.setTimeout(() => {
          sfx.ding()
          ucap('batuk_obat')
          setLangkah('obat')
        }, 700),
      )
    }
  }

  return (
    <>
      <div className="pasien-besar" style={{ left: ANAK.x, top: ANAK.y }}>
        <Anak rupa={pasien.rupa} ekspresi={ekspresi} lebar={ANAK.lebar} />
      </div>
      {uhuk && (
        <div className="uhuk" style={{ left: mulut.x + 70, top: mulut.y - 60 }}>
          Uhuk!
        </div>
      )}

      {TITIK_DETAK.map((t, i) => (
        <div
          key={i}
          className={`titik-detak ${ketemu[i] ? 'ketemu' : ''} ${dekat === i ? 'dekat' : ''}`}
          style={{ left: t.x - 30, top: t.y - 30 }}
        >
          {ketemu[i] ? '❤️' : ''}
        </div>
      ))}

      {langkah === 'stetoskop' && (
        <>
          <AlatSeret
            nama="stetoskop"
            rumah={RAK[0]}
            aktif
            onGerak={dengar}
            onLepas={() => {
              setDekat(-1)
              return false
            }}
          />
          <Petunjuk kunci="stetoskop" dari={RAK[0]} ke={dada} />
        </>
      )}
      {langkah === 'obat' && (
        <>
          <AlatSeret
            nama="obatBatuk"
            rumah={RAK[0]}
            aktif
            onLepas={(u) => {
              if (jarak(u, mulut) < 150) {
                sfx.teguk()
                setEkspresi('mangap')
                setLangkah('beres')
                timer.current.push(
                  window.setTimeout(() => setEkspresi('senang'), 700),
                  window.setTimeout(selesai, 1700),
                )
                return true
              }
              return false
            }}
          />
          <Petunjuk kunci="obat" dari={RAK[0]} ke={mulut} />
        </>
      )}
    </>
  )
}
