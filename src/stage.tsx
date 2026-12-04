import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Area game tetap 1280x720 (semua koordinat game memakai ukuran ini), diskalakan sebesar mungkin.
 * Di HP yang lebih lebar dari 16:9 (mis. 20:9) area game memenuhi tinggi layar dan latar
 * dilebarkan ke kiri-kanan, sehingga tidak ada pita kosong.
 */
export const W = 1280
export const H = 720

export interface Titik { x: number; y: number }

type ToStage = (clientX: number, clientY: number) => Titik
const StageCtx = createContext<ToStage>((x, y) => ({ x, y }))

export function useToStage() {
  return useContext(StageCtx)
}

function ukur() {
  const lw = window.innerWidth
  const lh = window.innerHeight
  const skala = Math.min(lw / W, lh / H)
  return { skala, kiri: (lw - W * skala) / 2, atas: (lh - H * skala) / 2 }
}

export function Stage({ children }: { children: ReactNode }) {
  const [u, setU] = useState(ukur)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fit = () => setU(ukur())
    window.addEventListener('resize', fit)
    window.addEventListener('orientationchange', fit)
    // WebView kadang melaporkan ukuran layar sebelum diputar ke mendatar
    const t = window.setTimeout(fit, 400)
    return () => {
      window.removeEventListener('resize', fit)
      window.removeEventListener('orientationchange', fit)
      clearTimeout(t)
    }
  }, [])

  const toStage: ToStage = (cx, cy) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return { x: cx, y: cy }
    return { x: (cx - r.left) / u.skala, y: (cy - r.top) / u.skala }
  }

  return (
    <div className="layar">
      <div ref={ref} className="panggung" style={{ width: W, height: H, transform: `scale(${u.skala})`, left: u.kiri, top: u.atas }}>
        <StageCtx.Provider value={toStage}>{children}</StageCtx.Provider>
      </div>
    </div>
  )
}

export function jarak(a: Titik, b: Titik) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}
