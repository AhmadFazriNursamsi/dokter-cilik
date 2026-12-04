import { useEffect } from 'react'
import { STIKER, bacaStiker } from '../data'
import { ucap } from '../suara'

export function BukuStiker({ kembali }: { kembali: () => void }) {
  const punya = bacaStiker()
  const jumlah = (s: string) => punya.filter((x) => x === s).length

  useEffect(() => {
    ucap('stiker_buku')
  }, [])

  return (
    <div className="buku">
      <div className="buku-kepala">
        <button className="tombol-bulat" onClick={kembali} aria-label="Kembali">
          ←
        </button>
        <h1>Buku Stiker</h1>
        <div className="buku-total">{punya.length} stiker</div>
      </div>
      <div className="buku-isi">
        {STIKER.map((s) => (
          <div key={s} className={`slot-stiker ${jumlah(s) ? '' : 'kosong'}`}>
            <span>{jumlah(s) ? s : '?'}</span>
            {jumlah(s) > 1 && <b>×{jumlah(s)}</b>}
          </div>
        ))}
      </div>
    </div>
  )
}
