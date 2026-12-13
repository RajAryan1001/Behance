// Original CreativeHub illustrations (hand-written SVG) for the Resources pages.
const S = { stroke: '#191919', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }

export function StudioArt({ className = '' }) {
  return (
    <svg viewBox="0 0 500 500" className={className} role="img" aria-label="Illustration of a colourful creative studio inside a circle">
      <defs>
        <clipPath id="sa-circle"><circle cx="250" cy="262" r="232" /></clipPath>
        <linearGradient id="sa-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7FB8FF" /><stop offset="1" stopColor="#B9D9FF" /></linearGradient>
      </defs>
      <g clipPath="url(#sa-circle)">
        <rect x="0" y="0" width="500" height="500" fill="url(#sa-sky)" />
        <rect x="0" y="330" width="500" height="200" fill="#FF7A1A" />
        <path d="M0 330h500" {...S} />
        {/* hills */}
        <path d="M18 330c40-46 90-46 130 0M330 330c38-40 92-40 140 0" fill="#3DBA6F" {...S} />
        {/* sun */}
        <circle cx="402" cy="96" r="30" fill="#FFD93D" {...S} />
        <path d="M402 50v-14M402 156v-14M356 96h-14M462 96h-14M370 64l-10-10M444 138l10 10M434 64l10-10M370 128l-10 10" {...S} />
        {/* big window card */}
        <rect x="128" y="150" width="244" height="168" rx="14" fill="#FFD93D" {...S} />
        <path d="M128 182h244" {...S} />
        <circle cx="148" cy="166" r="5" fill="#FF5A7A" {...S} strokeWidth="2" />
        <circle cx="166" cy="166" r="5" fill="#3DBA6F" {...S} strokeWidth="2" />
        <circle cx="184" cy="166" r="5" fill="#fff" {...S} strokeWidth="2" />
        {[0, 1, 2, 3].map((c) => [0, 1].map((r) => (
          <rect key={`${c}${r}`} x={146 + c * 54} y={196 + r * 56} width="42" height="44" rx="6" fill={(c + r) % 3 === 0 ? '#FF5A7A' : (c + r) % 3 === 1 ? '#7FB8FF' : '#fff'} {...S} strokeWidth="2.5" />
        )))}
        <path d="M228 222c-6-8-18-2-12 8l12 10 12-10c6-10-6-16-12-8z" fill="#fff" {...S} strokeWidth="2.5" />
        {/* pencil */}
        <g transform="rotate(-35 92 250)">
          <rect x="70" y="160" width="40" height="150" rx="4" fill="#FF5A7A" {...S} />
          <path d="M70 186h40" {...S} />
          <path d="M70 310l20 34 20-34z" fill="#FFE2B8" {...S} />
          <path d="M84 334l6 10 6-10z" fill="#191919" />
        </g>
        {/* plant */}
        <path d="M410 300v-60M410 262c-20-4-30-20-28-36 18 2 28 16 28 36zM410 250c18-6 26-22 22-38-16 4-24 20-22 38z" fill="#3DBA6F" {...S} />
        <path d="M388 296h44l-6 36h-32z" fill="#FF5A7A" {...S} />
        {/* dashed selection with star */}
        <rect x="40" y="96" width="74" height="60" fill="none" stroke="#191919" strokeWidth="2" strokeDasharray="6 5" />
        <path d="M77 108l7 14 15 2-11 10 3 15-14-7-14 7 3-15-11-10 15-2z" fill="#FF3B30" {...S} strokeWidth="2.5" />
        {/* clouds */}
        <path d="M204 92c-2-22 26-30 36-14 8-22 44-18 44 6 20-2 26 26 8 30h-80c-18 0-22-22-8-22z" fill="#fff" {...S} />
        <path d="M290 132c0-12 16-16 22-8 6-12 26-8 24 6 12 2 12 18 0 18h-40c-10 0-12-16-6-16z" fill="#fff" {...S} />
        {/* palette & tools on the ground */}
        <path d="M120 420c-10-46 64-74 100-40 18 18-8 26 6 40 14 14-8 34-40 34-34 0-60-14-66-34z" fill="#fff" {...S} />
        <circle cx="148" cy="410" r="9" fill="#FF3B30" {...S} strokeWidth="2.5" />
        <circle cx="176" cy="392" r="9" fill="#FFD93D" {...S} strokeWidth="2.5" />
        <circle cx="166" cy="432" r="9" fill="#3DBA6F" {...S} strokeWidth="2.5" />
        <circle cx="200" cy="400" r="8" fill="#7FB8FF" {...S} strokeWidth="2.5" />
        <rect x="262" y="372" width="140" height="28" rx="4" fill="#FFD93D" {...S} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M${276 + i * 14} 372v${i % 2 ? 8 : 14}`} {...S} strokeWidth="2" />)}
        {/* speech bubble */}
        <path d="M280 420h90a14 14 0 0 1 14 14v22a14 14 0 0 1-14 14h-62l-16 14v-14h-12a14 14 0 0 1-14-14v-22a14 14 0 0 1 14-14z" fill="#3DBA6F" {...S} />
        <circle cx="306" cy="445" r="5" fill="#fff" /><circle cx="326" cy="445" r="5" fill="#fff" /><circle cx="346" cy="445" r="5" fill="#fff" />
      </g>
      <circle cx="250" cy="262" r="232" fill="none" {...S} />
      {/* floating paper plane outside the circle edge */}
      <path d="M448 210l38-22-12 44-10-14-16-8z" fill="#fff" {...S} />
    </svg>
  )
}

export function LaunchArt({ className = '' }) {
  const dots = [[60, 80, '#FF5A7A'], [520, 60, '#7FB8FF'], [40, 300, '#FFD93D'], [560, 260, '#3DBA6F'], [90, 520, '#B07CFF'], [540, 500, '#FF7A1A'], [300, 30, '#3DBA6F'], [470, 160, '#FF5A7A'], [130, 190, '#7FB8FF']]
  return (
    <svg viewBox="0 0 600 600" className={className} role="img" aria-label="Illustration of a laptop surrounded by floating creative tools">
      <defs>
        <linearGradient id="la-screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF5A7A" /><stop offset=".5" stopColor="#FF9A1F" /><stop offset="1" stopColor="#7B5CFF" /></linearGradient>
        <radialGradient id="la-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#FFF4B8" /><stop offset="1" stopColor="#FFF4B8" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="300" cy="310" r="250" fill="url(#la-glow)" />
      {dots.map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 8 : 11} fill={c} {...S} strokeWidth="2" />)}
      {/* sparkles */}
      {[[110, 110], [500, 360], [210, 560], [430, 70]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 22}l6 16 16 6-16 6-6 16-6-16-16-6 16-6z`} fill={i % 2 ? '#FFD93D' : '#FF5A7A'} {...S} strokeWidth="2.5" />
      ))}
      {/* laptop */}
      <rect x="150" y="190" width="300" height="200" rx="14" fill="#2B2B2B" {...S} />
      <rect x="166" y="206" width="268" height="168" rx="6" fill="url(#la-screen)" />
      <rect x="186" y="226" width="110" height="70" rx="6" fill="#fff" opacity=".92" />
      <rect x="306" y="226" width="108" height="34" rx="6" fill="#FFD93D" opacity=".95" />
      <rect x="306" y="268" width="108" height="86" rx="6" fill="#7FB8FF" opacity=".95" />
      <rect x="186" y="304" width="110" height="50" rx="6" fill="#3DBA6F" opacity=".95" />
      <path d="M200 280l24-26 18 18 14-14 24 22" fill="none" stroke="#FF5A7A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M110 390h380l-24 34H134z" fill="#9A9A9A" {...S} />
      <path d="M270 390h60" {...S} />
      {/* camera */}
      <g transform="rotate(-12 150 470)">
        <rect x="88" y="430" width="124" height="84" rx="12" fill="#B07CFF" {...S} />
        <rect x="112" y="416" width="40" height="18" rx="4" fill="#B07CFF" {...S} />
        <circle cx="150" cy="472" r="28" fill="#2B2B2B" {...S} />
        <circle cx="150" cy="472" r="14" fill="#7FB8FF" {...S} />
      </g>
      {/* pen nib */}
      <g transform="rotate(28 470 470)">
        <path d="M450 400h40v70l-20 40-20-40z" fill="#FFD93D" {...S} />
        <path d="M470 470v40" {...S} />
        <circle cx="470" cy="468" r="6" fill="#fff" {...S} strokeWidth="2.5" />
      </g>
      {/* planet */}
      <circle cx="480" cy="230" r="40" fill="#FF9AD2" {...S} />
      <ellipse cx="480" cy="230" rx="66" ry="16" fill="none" {...S} transform="rotate(-18 480 230)" />
      {/* swatches */}
      <g transform="rotate(-20 110 250)">
        {['#FF3B30', '#FFD93D', '#3DBA6F', '#7FB8FF'].map((c, i) => <rect key={c} x={70 + i * 6} y={200 - i * 18} width="64" height="90" rx="8" fill={c} {...S} transform={`rotate(${i * 10} 102 290)`} />)}
      </g>
      {/* little star top */}
      <path d="M300 80l12 26 28 4-20 20 5 28-25-13-25 13 5-28-20-20 28-4z" fill="#FFD93D" {...S} />
    </svg>
  )
}

// Commissions hero: an easel with a fresh canvas and creative tools bursting around it.
export function BurstArt({ className = '' }) {
  const L = { stroke: '#191919', strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }
  return (
    <svg viewBox="0 0 600 600" className={className} role="img" aria-label="Illustration of an easel surrounded by floating creative tools">
      <defs>
        <pattern id="ba-stars" width="34" height="34" patternUnits="userSpaceOnUse">
          <rect width="34" height="34" fill="#2F4BD8" />
          <path d="M17 6l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#E9C46A" />
        </pattern>
        <linearGradient id="ba-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7B267" /><stop offset="1" stopColor="#F25C54" /></linearGradient>
      </defs>
      {/* sweeping star ribbon */}
      <path d="M150 250C220 140 330 210 380 150s140-90 190-40c-40 10-60 60-110 70s-90 70-160 80-120 40-160-10z" fill="url(#ba-stars)" {...L} />
      {/* teal blob */}
      <path d="M330 470c-40-60 20-120 90-100s110 60 80 120-130 40-170-20z" fill="#7CC6B6" {...L} />
      {/* easel legs */}
      <path d="M230 560l60-300M370 560l-60-300M300 260v300" {...L} strokeWidth="6" stroke="#6B4E3D" />
      <path d="M230 560l60-300M370 560l-60-300" {...L} fill="none" />
      {/* canvas */}
      <rect x="196" y="190" width="208" height="230" rx="6" fill="#FFFDF6" {...L} strokeWidth="3" />
      <rect x="196" y="190" width="208" height="230" rx="6" fill="url(#ba-sky)" opacity=".9" />
      <circle cx="300" cy="300" r="56" fill="#FFE08A" {...L} />
      <circle cx="282" cy="292" r="6" fill="#191919" /><circle cx="318" cy="292" r="6" fill="#191919" />
      <path d="M278 318c12 14 32 14 44 0" fill="none" {...L} strokeWidth="3.5" />
      <path d="M190 420h220" {...L} strokeWidth="6" />
      {/* lightbulb */}
      <g transform="translate(470 270)">
        <path d="M0-40a36 36 0 0 1 22 64v14h-44V24A36 36 0 0 1 0-40z" fill="#F2C14E" {...L} />
        <path d="M-18 44h36M-14 54h28" {...L} />
        <path d="M-10 6c4-8 8 8 12 0s8 8 12 0" fill="none" {...L} strokeWidth="2" />
      </g>
      {/* smiley */}
      <circle cx="520" cy="470" r="38" fill="#F4A261" {...L} />
      <circle cx="508" cy="460" r="4" fill="#191919" /><circle cx="532" cy="460" r="4" fill="#191919" />
      <path d="M504 480c8 10 24 10 32 0" fill="none" {...L} />
      {/* heart */}
      <path d="M520 360c-12-20-44-6-30 18l30 26 30-26c14-24-18-38-30-18z" fill="#E89BB0" {...L} />
      {/* clipboard */}
      <g transform="rotate(-10 470 170)">
        <rect x="430" y="110" width="84" height="110" rx="6" fill="#F4E3C1" {...L} />
        <rect x="455" y="102" width="34" height="16" rx="4" fill="#9A9A9A" {...L} />
        <path d="M444 140h56M444 156h48M444 172h56M444 188h40" {...L} strokeWidth="2" />
      </g>
      {/* palette */}
      <g transform="rotate(-18 100 330)">
        <path d="M50 330c-6-46 70-74 104-40 16 16-6 24 6 36 12 12-8 32-40 32-36 0-66-10-70-28z" fill="#fff" {...L} />
        <circle cx="80" cy="318" r="9" fill="#191919" /><circle cx="104" cy="300" r="9" fill="#555" /><circle cx="96" cy="342" r="9" fill="#888" /><circle cx="128" cy="310" r="8" fill="#BBB" />
      </g>
      {/* camera */}
      <g transform="rotate(-8 90 470)">
        <rect x="40" y="430" width="100" height="70" rx="8" fill="#fff" {...L} />
        <rect x="58" y="418" width="30" height="14" rx="3" fill="#fff" {...L} />
        <circle cx="90" cy="466" r="22" fill="#E8E8E8" {...L} /><circle cx="90" cy="466" r="10" fill="#191919" />
      </g>
      {/* sketchbook */}
      <g transform="rotate(-12 120 160)">
        <rect x="70" y="100" width="110" height="140" rx="4" fill="#fff" {...L} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx="70" cy={115 + i * 18} r="4" fill="#fff" {...L} strokeWidth="2" />)}
        <circle cx="112" cy="150" r="14" fill="none" {...L} /><path d="M106 148h0M118 148h0" {...L} strokeWidth="4" /><path d="M106 156c4 4 8 4 12 0" fill="none" {...L} strokeWidth="2" />
        <path d="M150 130v30M150 170v4" {...L} strokeWidth="4" />
      </g>
      {/* pencil */}
      <g transform="rotate(40 220 90)"><rect x="200" y="40" width="22" height="110" rx="3" fill="#BDBDBD" {...L} /><path d="M200 150l11 22 11-22z" fill="#FFE2B8" {...L} /></g>
      {/* pen nib */}
      <g transform="rotate(-30 430 560)"><path d="M415 520h30v40l-15 28-15-28z" fill="#fff" {...L} /><circle cx="430" cy="552" r="4" fill="#191919" /></g>
      {/* selection box + cursor */}
      <rect x="250" y="40" width="130" height="44" fill="none" stroke="#191919" strokeWidth="1.5" />
      {[[250, 40], [380, 40], [250, 84], [380, 84], [315, 40], [315, 84]].map(([x, y], i) => <rect key={i} x={x - 4} y={y - 4} width="8" height="8" fill="#fff" stroke="#191919" strokeWidth="1.5" />)}
      <path d="M392 96l24 60 8-24 24-8z" fill="#fff" {...L} />
      {/* sparkles */}
      {[[200, 60], [560, 220], [40, 250], [300, 560]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 16}l5 11 11 5-11 5-5 11-5-11-11-5 11-5z`} fill="#fff" {...L} strokeWidth="2" />)}
      {/* feather strokes */}
      <path d="M520 40c-40 20-70 60-80 100 30-20 60-50 80-100z" fill="#C0396B" {...L} />
      <path d="M570 90c-30 10-50 30-60 60 24-10 44-30 60-60z" fill="#F4A261" {...L} />
    </svg>
  )
}

// Apprenticeship hero: a neon "launch portal" with creative tools blasting out of it (original CreativeHub art).
export function PortalArt({ className = '' }) {
  const K = { stroke: '#151515', strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round' }
  const k = { ...K, strokeWidth: 4 }
  const spark = (x, y, r, c) => <path key={`${x}-${y}`} d={`M${x} ${y - r}L${x + r * 0.28} ${y - r * 0.28}L${x + r} ${y}L${x + r * 0.28} ${y + r * 0.28}L${x} ${y + r}L${x - r * 0.28} ${y + r * 0.28}L${x - r} ${y}L${x - r * 0.28} ${y - r * 0.28}Z`} fill={c} {...k} />
  const burst = (x, y, r, c) => {
    const pts = Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12, rr = i % 2 ? r * 0.45 : r; return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}` }).join(' ')
    return <polygon key={`b${x}-${y}`} points={pts} fill={c} stroke="#151515" strokeWidth="2" strokeLinejoin="round" />
  }
  const dots = [[40, 90, '#7FD3FF'], [130, 40, '#B07CFF'], [565, 60, '#7FD3FF'], [585, 250, '#FF5A9E'], [30, 330, '#FF5A9E'], [70, 520, '#FFD93D'], [585, 420, '#FF8A1A'], [40, 690, '#3DBA6F'], [575, 700, '#7FD3FF'], [300, 80, '#FF8A1A'], [470, 200, '#3DBA6F'], [210, 470, '#FF5A9E'], [420, 560, '#FFD93D'], [330, 640, '#B07CFF'], [120, 610, '#F2365B'], [560, 560, '#F2365B'], [255, 150, '#7FD3FF'], [395, 250, '#F2365B'], [250, 330, '#3DBA6F'], [430, 380, '#B07CFF'], [300, 560, '#FF5A9E'], [520, 150, '#FFD93D'], [95, 700, '#B07CFF'], [600, 150, '#F2365B'], [15, 440, '#3D5BFF'], [600, 660, '#FFD93D']]
  return (
    <svg viewBox="0 0 620 760" className={className} role="img" aria-label="Illustration of creative tools — a globe, a pencil rocket, a tablet, a camera and a ringed planet — bursting out of a glowing portal">
      <defs>
        <linearGradient id="pt-portal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF2D6F" /><stop offset=".3" stopColor="#B43CFF" /><stop offset=".55" stopColor="#FF3C8E" /><stop offset=".8" stopColor="#FF8A1A" /><stop offset="1" stopColor="#FFD21A" />
        </linearGradient>
        <radialGradient id="pt-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#FFF7B0" stopOpacity=".9" /><stop offset="1" stopColor="#FFF7B0" stopOpacity="0" /></radialGradient>
        <linearGradient id="pt-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9BFFB0" stopOpacity=".85" /><stop offset="1" stopColor="#3DBA6F" stopOpacity=".35" /></linearGradient>
        <filter id="pt-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      {/* portal */}
      <rect x="165" y="-20" width="335" height="740" rx="40" fill="#5A1EFF" opacity=".35" filter="url(#pt-soft)" />
      <rect x="165" y="-20" width="335" height="740" rx="40" fill="url(#pt-portal)" {...K} />
      <ellipse cx="335" cy="720" rx="215" ry="44" fill="#9a9a9a" {...K} />
      <ellipse cx="335" cy="712" rx="160" ry="28" fill="#151515" />
      {dots.map(([x, y, c]) => <circle key={`${x}${y}`} cx={x} cy={y} r={x % 3 ? 7 : 10} fill={c} stroke="#151515" strokeWidth="3" />)}
      {burst(445, 110, 24, '#1EC47B')}{burst(560, 330, 22, '#1EC47B')}{burst(395, 480, 22, '#3D5BFF')}{burst(540, 600, 20, '#3D5BFF')}{burst(80, 245, 34, '#FF2D6F')}
      {/* tablet */}
      <g style={{ filter: 'drop-shadow(0 0 7px rgba(255,243,107,.95))' }} transform="rotate(30 210 120)">
        <rect x="80" y="40" width="270" height="170" rx="22" fill="#6c6c6c" {...K} />
        <rect x="100" y="58" width="230" height="134" rx="10" fill="#1E1E1E" {...k} />
        <rect x="118" y="74" width="80" height="54" rx="6" fill="#FF5A9E" {...k} /><rect x="208" y="74" width="104" height="24" rx="6" fill="#FFD93D" {...k} />
        <rect x="208" y="106" width="48" height="70" rx="6" fill="#7FD3FF" {...k} /><rect x="264" y="106" width="48" height="70" rx="6" fill="#1EC47B" {...k} />
        <rect x="118" y="138" width="80" height="38" rx="6" fill="#B07CFF" {...k} />
      </g>
      {/* paint palette top right */}
      <g style={{ filter: 'drop-shadow(0 0 7px rgba(255,243,107,.95))' }} transform="rotate(-18 520 150)">
        <path d="M440 110c40-50 160-40 170 30 8 50-40 60-60 50-18-9-30 6-24 22 10 26-30 44-66 26-46-24-46-88-20-128z" fill="#F3D9A4" {...K} />
        <circle cx="478" cy="128" r="13" fill="#F2365B" {...k} /><circle cx="520" cy="108" r="13" fill="#3D5BFF" {...k} /><circle cx="565" cy="120" r="13" fill="#1EC47B" {...k} /><circle cx="470" cy="172" r="13" fill="#FFD21A" {...k} />
      </g>
      {/* globe */}
      <circle cx="160" cy="400" r="112" fill="#2E6FD8" {...K} style={{ filter: 'drop-shadow(0 0 9px rgba(255,243,107,.95))' }} />
      <path d="M95 320c30 10 40 40 22 60-16 18 6 40 34 34 30-6 40 22 22 46-14 18-8 44 14 54M210 300c-14 24 6 42 30 36 22-6 34 14 24 34" fill="none" {...k} />
      <path d="M100 318c28 8 40 38 20 60-16 18 6 40 34 34 30-6 40 22 22 46-12 16-8 40 12 52-50-4-92-46-100-96-6-34 0-70 12-96z" fill="#1E9E5A" {...k} />
      <path d="M212 300c-14 24 6 44 30 38 18-4 28 8 28 24 0-24-24-52-58-62z" fill="#1E9E5A" {...k} />
      {/* pencil rocket */}
      <g style={{ filter: 'drop-shadow(0 0 7px rgba(255,243,107,.95))' }} transform="rotate(32 395 330)">
        <path d="M372 470l-28 110 52-70 20 90 18-110z" fill="#F2365B" {...K} />
        <path d="M380 480l-8 50 24-30 10 40 8-56z" fill="#FFD21A" {...k} />
        <path d="M360 230l-58 120 70-30zM430 230l58 120-70-30z" fill="#5FD6FF" {...K} />
        <rect x="360" y="190" width="70" height="290" fill="#FF8A1A" {...K} />
        <path d="M383 190v290M407 190v290" {...k} />
        <rect x="356" y="448" width="78" height="40" rx="6" fill="#FF5A9E" {...K} />
        <path d="M360 190l35-90 35 90z" fill="#F6D1A8" {...K} /><path d="M383 130l12-30 12 30z" fill="#151515" />
      </g>
      {/* phone */}
      <g style={{ filter: 'drop-shadow(0 0 7px rgba(255,243,107,.95))' }} transform="rotate(38 520 300)">
        <rect x="470" y="200" width="110" height="200" rx="24" fill="#4B3BD4" {...K} />
        <circle cx="505" cy="235" r="14" fill="#151515" /><circle cx="535" cy="235" r="14" fill="#151515" /><circle cx="505" cy="265" r="14" fill="#151515" />
        <circle cx="530" cy="335" r="26" fill="#7B6BFF" {...k} />
      </g>
      {/* beam + planet */}
      <path d="M520 470l-170 230h190z" fill="url(#pt-beam)" stroke="#151515" strokeWidth="3" />
      <circle cx="470" cy="640" r="92" fill="#FF8A1A" {...K} style={{ filter: 'drop-shadow(0 0 9px rgba(255,243,107,.95))' }} />
      <path d="M400 600c30-14 50 10 80-6s50 6 74 0M392 650c34-10 54 16 92 0 30-12 46 8 74 2M410 696c30-6 46 6 74-4" fill="none" stroke="#FFC2DD" strokeWidth="16" strokeLinecap="round" />
      <ellipse cx="470" cy="645" rx="150" ry="34" fill="none" stroke="#151515" strokeWidth="14" transform="rotate(-22 470 645)" />
      <ellipse cx="470" cy="645" rx="150" ry="34" fill="none" stroke="#B07CFF" strokeWidth="7" transform="rotate(-22 470 645)" />
      {/* camera */}
      <g style={{ filter: 'drop-shadow(0 0 7px rgba(255,243,107,.95))' }} transform="rotate(24 210 610)">
        <path d="M120 560c-40-30-70 0-60 30" fill="none" stroke="#151515" strokeWidth="9" strokeLinecap="round" />
        <rect x="120" y="545" width="190" height="125" rx="18" fill="#9A5BFF" {...K} />
        <rect x="150" y="525" width="56" height="26" rx="6" fill="#9A5BFF" {...K} />
        <circle cx="225" cy="608" r="44" fill="#d9d9d9" {...K} /><circle cx="225" cy="608" r="26" fill="#151515" /><circle cx="216" cy="598" r="7" fill="#fff" />
      </g>
      {burst(190, 545, 26, '#FFD21A')}
      {spark(560, 30, 36, '#FFD21A')}{spark(565, 495, 40, '#FF2D6F')}{spark(60, 150, 26, '#FFD21A')}{spark(290, 720, 20, '#FFD21A')}
      <circle cx="335" cy="380" r="140" fill="url(#pt-glow)" opacity=".25" />
    </svg>
  )
}
