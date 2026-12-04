/** Latar ruangan klinik (1280x720). */

export function LatarPeriksa({ poster = true }: { poster?: boolean }) {
  return (
    <svg className="latar" viewBox="0 0 1280 720" width="1280" height="720">
      <rect x="-1000" y="-400" width="3280" height="1520" fill="#CDEFEA" />
      <rect x="-1000" y="560" width="3280" height="560" fill="#A7D8D0" />
      <rect x="-1000" y="552" width="3280" height="14" fill="#8CCBC1" />
      {/* jendela */}
      <rect x="70" y="120" width="200" height="170" rx="14" fill="#FFFFFF" />
      <rect x="82" y="132" width="176" height="146" rx="8" fill="#B3E5FC" />
      <circle cx="210" cy="175" r="26" fill="#FFF59D" />
      <path d="M82 250 Q130 215 170 245 Q210 222 258 250 L258 278 L82 278 Z" fill="#A5D6A7" />
      <path d="M170 132 v146 M82 205 h176" stroke="#FFFFFF" strokeWidth="8" />
      {/* poster palang */}
      {poster && (
        <g>
          <rect x="840" y="110" width="150" height="190" rx="12" fill="#FFFFFF" />
          <path d="M915 150 v70 M880 185 h70" stroke="#EF5350" strokeWidth="26" strokeLinecap="round" />
          <rect x="868" y="240" width="94" height="12" rx="6" fill="#B2DFDB" />
          <rect x="880" y="262" width="70" height="12" rx="6" fill="#B2DFDB" />
        </g>
      )}
      {/* tanaman */}
      <rect x="80" y="470" width="80" height="90" rx="10" fill="#FFAB91" />
      <ellipse cx="120" cy="450" rx="60" ry="50" fill="#81C784" />
      <ellipse cx="96" cy="420" rx="30" ry="40" fill="#66BB6A" />
      <ellipse cx="146" cy="424" rx="28" ry="38" fill="#66BB6A" />
    </svg>
  )
}

export function LatarTunggu() {
  return (
    <svg className="latar" viewBox="0 0 1280 720" width="1280" height="720">
      <rect x="-1000" y="-400" width="3280" height="1520" fill="#FFF3D6" />
      <rect x="-1000" y="600" width="3280" height="520" fill="#F2D3A0" />
      <rect x="-1000" y="592" width="3280" height="12" fill="#E5BE82" />
      {/* hiasan bendera kecil */}
      <path d="M-640 8 Q-320 60 0 8 Q320 60 640 8 Q960 60 1280 8 Q1600 60 1920 8" fill="none" stroke="#E5BE82" strokeWidth="4" />
      {Array.from({ length: 32 }, (_, i) => {
        const x = -600 + i * 80
        const y = 8 + Math.sin((x / 640) * Math.PI) * 26
        return <path key={i} d={`M${x - 18} ${y} L${x + 18} ${y} L${x} ${y + 34} Z`} fill={['#FF8A65', '#4FC3F7', '#81C784', '#FFD54F'][i % 4]} />
      })}
      <rect x="-1000" y="420" width="3280" height="180" fill="#FBE7BF" />
      {/* bangku */}
      <rect x="90" y="520" width="1100" height="40" rx="18" fill="#FF8A65" />
      {[150, 640, 1130].map((x) => (
        <rect key={x} x={x - 14} y="556" width="28" height="60" rx="8" fill="#E57350" />
      ))}
    </svg>
  )
}

/** Latar polos untuk adegan tampak dekat (lutut, mulut); berhenti sebelum rak alat. */
export function LatarDekat() {
  return (
    <g>
      <rect x="-1000" y="-400" width="2080" height="1520" fill="#E6F6F3" />
      {Array.from({ length: 30 }, (_, i) => (
        <circle key={i} cx={(i % 6) * 190 + 60 + (Math.floor(i / 6) % 2) * 95} cy={Math.floor(i / 6) * 150 + 60} r="14" fill="#D3EFEA" />
      ))}
    </g>
  )
}
