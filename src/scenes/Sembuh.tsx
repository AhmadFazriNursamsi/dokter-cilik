import { useEffect, useMemo, useRef, useState } from 'react'
import { Anak } from '../art/Anak'
import { LatarPeriksa } from '../art/Latar'
import { stikerAcak, tambahStiker, type Pasien } from '../data'
import { sfx, ucap } from '../suara'

const WARNA = ['#FF8A65', '#4FC3F7', '#81C784', '#FFD54F', '#BA68C8', '#F06292']

export function Sembuh({ pasien, lanjut }: { pasien: Pasien; lanjut: () => void }) {
  const stiker = useMemo(stikerAcak, [])
  const [buka, setBuka] = useState(false)
  const konfeti = useMemo(
    () => Array.from({ length: 40 }, (_, i) => ({ x: Math.random() * 1280, d: Math.random() * 1.5, w: WARNA[i % WARNA.length], r: Math.random() * 360 })),
    [],
  )

  const disimpan = useRef(false)

  useEffect(() => {
    sfx.hore()
    ucap('sembuh')
    if (!disimpan.current) {
      disimpan.current = true // StrictMode menjalankan efek dua kali saat pengembangan
      tambahStiker(stiker)
    }
    const t = window.setTimeout(() => setBuka(true), 1200)
    return () => clearTimeout(t)
  }, [stiker])

  return (
    <>
      <LatarPeriksa poster={false} />
      {konfeti.map((k, i) => (
        <div key={i} className="konfeti" style={{ left: k.x, background: k.w, animationDelay: `${k.d}s`, rotate: `${k.r}deg` }} />
      ))}
      <div className="pasien-besar loncat" style={{ left: 150, top: 160 }}>
        <Anak rupa={pasien.rupa} ekspresi="senang" lebar={400} />
      </div>
      <div className="teks-sembuh">
        Hore!<br />
        <span>{pasien.nama} sudah sembuh!</span>
      </div>
      {buka && (
        <div className="hadiah">
          <div className="hadiah-label">Kamu dapat stiker!</div>
          <div className="stiker-besar">{stiker}</div>
          <button className="tombol-main kecil" onClick={lanjut}>
            Pasien berikutnya ➜
          </button>
        </div>
      )}
    </>
  )
}
