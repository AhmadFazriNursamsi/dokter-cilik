import { useEffect, useRef, useState } from 'react'
import { ALAT, GambarAlat, type NamaAlat } from './art/Alat'
import { useToStage, type Titik } from './stage'
import { sfx } from './suara'

interface Props {
  nama: NamaAlat
  /** Posisi pusat alat saat di rak (koordinat panggung). */
  rumah: Titik
  /** Dipanggil saat diseret, dengan posisi ujung alat. */
  onGerak?: (ujung: Titik) => void
  /** Dipanggil saat dilepas. true = alat dipakai (tidak kembali ke rak). */
  onLepas?: (ujung: Titik) => boolean
  /** Alat yang sedang ditunggu: memantul pelan. */
  aktif?: boolean
}

/** Alat dokter yang bisa diseret dengan jari. */
export function AlatSeret({ nama, rumah, onGerak, onLepas, aktif }: Props) {
  const info = ALAT[nama]
  const awal = { x: rumah.x - info.w / 2, y: rumah.y - info.h / 2 }
  const [pos, setPos] = useState(awal)
  const [seret, setSeret] = useState(false)
  const geser = useRef({ x: 0, y: 0 })
  const toStage = useToStage()

  // Kembali ke rak bila rumahnya berubah (mis. pindah langkah)
  useEffect(() => {
    if (!seret) setPos({ x: rumah.x - info.w / 2, y: rumah.y - info.h / 2 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rumah.x, rumah.y, nama])

  const ujung = (p: Titik) => ({ x: p.x + info.tip.x, y: p.y + info.tip.y })

  return (
    <div
      className={`alat ${seret ? 'diseret' : ''} ${aktif && !seret ? 'aktif' : ''}`}
      style={{ left: pos.x, top: pos.y, width: info.w, height: info.h }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        const p = toStage(e.clientX, e.clientY)
        geser.current = { x: p.x - pos.x, y: p.y - pos.y }
        setSeret(true)
        sfx.ambil()
      }}
      onPointerMove={(e) => {
        if (!seret) return
        const p = toStage(e.clientX, e.clientY)
        const baru = { x: p.x - geser.current.x, y: p.y - geser.current.y }
        setPos(baru)
        onGerak?.(ujung(baru))
      }}
      onPointerUp={() => {
        if (!seret) return
        setSeret(false)
        const dipakai = onLepas?.(ujung(pos)) ?? false
        if (!dipakai) {
          sfx.lepas()
          setPos(awal)
        }
      }}
      onPointerCancel={() => {
        setSeret(false)
        setPos(awal)
      }}
    >
      <GambarAlat nama={nama} />
    </div>
  )
}

/** Tangan petunjuk: bergerak dari alat ke sasaran bila anak belum bergerak beberapa detik. */
export function Petunjuk({ dari, ke, jeda = 5000, kunci }: { dari: Titik; ke: Titik; jeda?: number; kunci: string }) {
  const [tampil, setTampil] = useState(false)
  useEffect(() => {
    setTampil(false)
    let t = setTimeout(() => setTampil(true), jeda)
    // Setiap sentuhan/gerakan: sembunyikan lalu hitung ulang dari awal
    const ulang = () => {
      setTampil(false)
      clearTimeout(t)
      t = setTimeout(() => setTampil(true), jeda)
    }
    window.addEventListener('pointerdown', ulang)
    window.addEventListener('pointermove', ulang)
    return () => {
      clearTimeout(t)
      window.removeEventListener('pointerdown', ulang)
      window.removeEventListener('pointermove', ulang)
    }
  }, [kunci, jeda])
  if (!tampil) return null
  return (
    <div
      className="petunjuk"
      style={{ ['--dx' as string]: `${dari.x}px`, ['--dy' as string]: `${dari.y}px`, ['--kx' as string]: `${ke.x}px`, ['--ky' as string]: `${ke.y}px` }}
    >
      👆
    </div>
  )
}
