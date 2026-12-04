/** Efek suara dibuat langsung dengan Web Audio (tanpa berkas), suara narator dari public/suara/*.mp3. */

let ctx: AudioContext | null = null

function ac(): AudioContext | null {
  try {
    if (!ctx) ctx = new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

/** Dipanggil sekali dari ketukan pertama (aturan browser: suara harus dimulai oleh sentuhan). */
export function aktifkanSuara() {
  ac()
}

function nada(freq: number, dur: number, opts: { tipe?: OscillatorType; ke?: number; vol?: number; mulai?: number } = {}) {
  const a = ac()
  if (!a) return
  const t = a.currentTime + (opts.mulai ?? 0)
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = opts.tipe ?? 'sine'
  o.frequency.setValueAtTime(freq, t)
  if (opts.ke) o.frequency.exponentialRampToValueAtTime(opts.ke, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(opts.vol ?? 0.25, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}

function desis(dur: number, freq: number, vol = 0.12) {
  const a = ac()
  if (!a) return
  const n = Math.floor(a.sampleRate * dur)
  const buf = a.createBuffer(1, n, a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n)
  const src = a.createBufferSource()
  src.buffer = buf
  const f = a.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = freq
  const g = a.createGain()
  g.gain.value = vol
  src.connect(f).connect(g).connect(a.destination)
  src.start()
}

let terakhirGosok = 0

export const sfx = {
  ambil: () => nada(520, 0.09, { ke: 820, vol: 0.18 }),
  lepas: () => nada(700, 0.08, { ke: 420, vol: 0.12 }),
  tempel: () => { nada(300, 0.06, { tipe: 'square', vol: 0.08 }); nada(900, 0.12, { vol: 0.15, mulai: 0.05 }) },
  ding: () => { nada(880, 0.18, { vol: 0.2 }); nada(1320, 0.3, { vol: 0.18, mulai: 0.12 }) },
  bip: () => nada(1500, 0.07, { tipe: 'square', vol: 0.06 }),
  teguk: () => { nada(400, 0.12, { ke: 180, vol: 0.25 }); nada(380, 0.12, { ke: 170, vol: 0.2, mulai: 0.18 }) },
  detak: () => { nada(70, 0.12, { vol: 0.6 }); nada(60, 0.14, { vol: 0.45, mulai: 0.22 }) },
  gelembung: () => { for (let i = 0; i < 5; i++) nada(500 + Math.random() * 600, 0.06, { ke: 1200, vol: 0.08, mulai: i * 0.07 }) },
  hore: () => [523, 659, 784, 1047].forEach((f, i) => nada(f, 0.35, { tipe: 'triangle', vol: 0.2, mulai: i * 0.11 })),
  /** Suara menggosok/menyikat; dibatasi agar tidak berbunyi tiap gerakan jari. */
  gosok: (freq = 2500) => {
    const now = performance.now()
    if (now - terakhirGosok < 110) return
    terakhirGosok = now
    desis(0.1, freq)
  },
}

// ---------- Narator ----------

let audio: HTMLAudioElement | null = null

export function ucap(kunci: string) {
  try {
    if (audio) audio.pause()
    audio = new Audio(`./suara/${kunci}.mp3`)
    audio.volume = 1
    void audio.play().catch(() => {})
  } catch {
    /* tanpa suara narator */
  }
}

const PUJIAN = ['hebat', 'pintar', 'bagus']
export function puji() {
  ucap(PUJIAN[Math.floor(Math.random() * PUJIAN.length)])
}
