import { Anak } from '../art/Anak'
import { LatarTunggu } from '../art/Latar'
import { IKON, type Pasien } from '../data'

const KURSI = [{ x: 230 }, { x: 640 }, { x: 1050 }]

export function RuangTunggu({ antrian, pilih, jumlahStiker, bukaStiker }: {
  antrian: Pasien[]
  pilih: (p: Pasien) => void
  jumlahStiker: number
  bukaStiker: () => void
}) {
  return (
    <>
      <LatarTunggu />
      <div className="judul-ruang">Pilih pasien 👇</div>
      <button className="tombol-stiker" onClick={bukaStiker}>
        📒 Stiker <b>{jumlahStiker}</b>
      </button>
      {antrian.map((p, i) => (
        <button key={p.id} className="pasien-tunggu" style={{ left: KURSI[i].x - 120, top: 250 }} onClick={() => pilih(p)}>
          <div className="gelembung-keluhan">
            {p.keluhan.map((k) => (
              <span key={k}>{IKON[k]}</span>
            ))}
          </div>
          <Anak rupa={p.rupa} ekspresi={p.nangis ? 'nangis' : 'sedih'} demam={p.keluhan.includes('demam') ? 0.8 : 0} lebar={240} />
          <div className="nama-pasien">{p.nama}</div>
        </button>
      ))}
    </>
  )
}
