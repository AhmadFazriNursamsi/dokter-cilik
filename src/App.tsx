import { useState } from 'react'
import { bacaStiker, pasienBaru, type Keluhan, type Pasien } from './data'
import { BukuStiker } from './scenes/BukuStiker'
import { Judul } from './scenes/Judul'
import { Periksa } from './scenes/Periksa'
import { RuangTunggu } from './scenes/RuangTunggu'
import { Sembuh } from './scenes/Sembuh'
import { Stage } from './stage'

type Layar = { nama: 'judul' } | { nama: 'tunggu' } | { nama: 'periksa'; pasien: Pasien } | { nama: 'sembuh'; pasien: Pasien } | { nama: 'stiker' }

function antrianAwal(): Pasien[] {
  const a: Pasien[] = []
  for (let i = 0; i < 3; i++) a.push(pasienBaru(a.map((p) => p.nama)))
  // Untuk uji otomatis: ?uji=demam,luka -> keluhan pasien pertama
  const uji = new URLSearchParams(location.search).get('uji')
  if (uji) a[0].keluhan = uji.split(',') as Keluhan[]
  return a
}

export default function App() {
  const [layar, setLayar] = useState<Layar>({ nama: 'judul' })
  const [antrian, setAntrian] = useState<Pasien[]>(antrianAwal)

  function pasienSembuh(p: Pasien) {
    // Pasien pulang, tempatnya diisi pasien baru
    setAntrian((a) => {
      const sisa = a.map((x) => (x.id === p.id ? pasienBaru(a.map((y) => y.nama)) : x))
      return sisa
    })
    setLayar({ nama: 'sembuh', pasien: p })
  }

  return (
    <Stage>
      {layar.nama === 'judul' && <Judul mulai={() => setLayar({ nama: 'tunggu' })} />}
      {layar.nama === 'tunggu' && (
        <RuangTunggu
          antrian={antrian}
          pilih={(p) => setLayar({ nama: 'periksa', pasien: p })}
          jumlahStiker={bacaStiker().length}
          bukaStiker={() => setLayar({ nama: 'stiker' })}
        />
      )}
      {layar.nama === 'periksa' && (
        <Periksa
          key={layar.pasien.id}
          pasien={layar.pasien}
          sembuh={() => pasienSembuh(layar.pasien)}
          kembali={() => setLayar({ nama: 'tunggu' })}
        />
      )}
      {layar.nama === 'sembuh' && <Sembuh pasien={layar.pasien} lanjut={() => setLayar({ nama: 'tunggu' })} />}
      {layar.nama === 'stiker' && <BukuStiker kembali={() => setLayar({ nama: 'tunggu' })} />}
    </Stage>
  )
}
