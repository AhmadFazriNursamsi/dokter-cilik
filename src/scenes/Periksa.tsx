import { useState } from 'react'
import { Anak, type Ekspresi } from '../art/Anak'
import { LatarPeriksa } from '../art/Latar'
import { IKON, JUDUL_KELUHAN, type Pasien } from '../data'
import { Batuk } from '../games/Batuk'
import { Demam } from '../games/Demam'
import { Gigi } from '../games/Gigi'
import { Luka } from '../games/Luka'
import type { PropsGame } from '../games/tata'
import { puji } from '../suara'

const GAME = { demam: Demam, luka: Luka, batuk: Batuk, gigi: Gigi } satisfies Record<string, (p: PropsGame) => unknown>

export function Periksa({ pasien, sembuh, kembali }: { pasien: Pasien; sembuh: () => void; kembali: () => void }) {
  const [ke, setKe] = useState(0)
  const [ekspresi, setEkspresi] = useState<Ekspresi>(pasien.nangis ? 'nangis' : 'sedih')
  const [jeda, setJeda] = useState(false)
  const keluhan = pasien.keluhan[ke]
  const Game = GAME[keluhan]

  function selesai() {
    puji()
    if (ke + 1 >= pasien.keluhan.length) {
      setEkspresi('senang')
      window.setTimeout(sembuh, 900)
      return
    }
    setJeda(true)
    setEkspresi('biasa')
    window.setTimeout(() => {
      setKe(ke + 1)
      setJeda(false)
    }, 1400)
  }

  return (
    <>
      <LatarPeriksa />
      <div className="kepala-periksa">
        <button className="tombol-bulat" onClick={kembali} aria-label="Kembali">
          ←
        </button>
        <div className="potret">
          <Anak rupa={pasien.rupa} ekspresi={ekspresi} lebar={110} />
        </div>
        <div className="nama-periksa">{pasien.nama}</div>
        <div className="daftar-keluhan">
          {pasien.keluhan.map((k, i) => (
            <div key={k} className={`chip ${i < ke || (i === ke && jeda) ? 'beres' : ''} ${i === ke && !jeda ? 'kini' : ''}`}>
              {IKON[k]} {JUDUL_KELUHAN[k]} {i < ke || (i === ke && jeda) ? '✅' : ''}
            </div>
          ))}
        </div>
      </div>
      <div className="rak" />
      {!jeda && <Game key={ke} pasien={pasien} ekspresi={ekspresi} setEkspresi={setEkspresi} selesai={selesai} />}
      {jeda && <div className="bintang-besar">⭐</div>}
    </>
  )
}
