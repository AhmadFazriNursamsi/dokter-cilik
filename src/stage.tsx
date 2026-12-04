import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

/** Panggung tetap 1280x720 yang diskalakan agar pas layar (semua koordinat game memakai ukuran ini). */
export const W = 1280
export const H = 720

export interface Titik { x: number; y: number }

type ToStage = (clientX: number, clientY: number) => Titik
const StageCtx = createContext<ToStage>((x, y) => ({ x, y }))

export function useToStage() {
  return useContext(StageCtx)
}

export function Stage({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  const toStage: ToStage = (cx, cy) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return { x: cx, y: cy }
    return { x: (cx - r.left) / scale, y: (cy - r.top) / scale }
  }

  return (
    <div className="layar">
      <div
        ref={ref}
        className="panggung"
        style={{
          width: W,
          height: H,
          transform: `scale(${scale})`,
          left: (window.innerWidth - W * scale) / 2,
          top: (window.innerHeight - H * scale) / 2,
        }}
      >
        <StageCtx.Provider value={toStage}>{children}</StageCtx.Provider>
      </div>
    </div>
  )
}

export function jarak(a: Titik, b: Titik) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}
