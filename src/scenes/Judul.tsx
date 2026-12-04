import { Anak } from '../art/Anak'
import { LatarPeriksa } from '../art/Latar'
import { aktifkanSuara, ucap } from '../suara'

const DOKTER = { kulit: '#EDB98F', rambut: 'kuncir' as const, warnaRambut: '#3E2617', baju: '#81D4FA' }

export function Judul({ mulai }: { mulai: () => void }) {
  return (
    <>
      <LatarPeriksa poster={false} />
      <div className="pasien-besar goyang" style={{ left: 120, top: 170 }}>
        <Anak rupa={DOKTER} ekspresi="senang" jubah lebar={400} />
      </div>
      <div className="judul">
        <div className="judul-kecil">Klinik</div>
        <div className="judul-besar">Dokter Cilik</div>
        <button
          className="tombol-main"
          onClick={() => {
            aktifkanSuara()
            ucap('halo')
            mulai()
          }}
        >
          ▶ Main
        </button>
      </div>
    </>
  )
}
