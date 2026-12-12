import { useMemo } from 'react'

// Waterverf-blommeslinger in die troue se kleure (SVG, geen prente nodig nie)
const W = 1200
const H = 230

function rng(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const FLOWERS = [
  { petal: '#d6336c', inner: '#a61e4d', centre: '#6b1d2f' }, // framboos
  { petal: '#f4846a', inner: '#e8623f', centre: '#8a3b1d' }, // koraal
  { petal: '#e2b84b', inner: '#d39b22', centre: '#7a5410' }, // mosterd
  { petal: '#f6b5ac', inner: '#ec8f86', centre: '#9b4a43' }, // bloos
  { petal: '#fbf3e4', inner: '#f2dcb4', centre: '#d39b22' }, // room-madeliefie
]

function Flower({ x, y, r, rot, c, petals }) {
  const ring = (n, len, wid, fill, op, off = 0) =>
    Array.from({ length: n }, (_, i) => (
      <ellipse
        key={`${len}-${i}`}
        cx={0}
        cy={-len / 2}
        rx={wid}
        ry={len / 2}
        fill={fill}
        opacity={op}
        transform={`rotate(${(360 / n) * i + off})`}
      />
    ))
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {ring(petals, r * 2, r * 0.36, c.petal, 0.75)}
      {ring(petals, r * 1.35, r * 0.3, c.inner, 0.55, 180 / petals)}
      <circle r={r * 0.28} fill={c.centre} opacity={0.85} />
      <circle r={r * 0.14} fill="#f7e3a8" opacity={0.7} />
    </g>
  )
}

function Leaf({ x, y, len, rot, fill, op }) {
  return (
    <path
      d={`M0 0 C ${len * 0.35} ${-len * 0.22}, ${len * 0.75} ${-len * 0.2}, ${len} 0 C ${len * 0.75} ${len * 0.2}, ${len * 0.35} ${len * 0.22}, 0 0 Z`}
      fill={fill}
      opacity={op}
      transform={`translate(${x} ${y}) rotate(${rot})`}
    />
  )
}

function Eucalyptus({ x, y, rot, rand }) {
  const n = 5 + Math.floor(rand() * 3)
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M0 0 Q 30 ${n * 6} 10 ${n * 18}`} stroke="#6f8f7f" strokeWidth="1.5" fill="none" opacity="0.6" />
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          cx={(i % 2 ? 14 : -6) + i * 1.5}
          cy={i * 17 + 6}
          r={10 - i * 0.6}
          fill={i % 3 ? '#a7c4b5' : '#c5d6c9'}
          opacity="0.65"
        />
      ))}
    </g>
  )
}

function Berries({ x, y, rot }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity="0.7">
      <path d="M0 0 L 0 60" stroke="#8d93a8" strokeWidth="1" />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={(i % 2 ? 4 : -4)} cy={8 + i * 6} r={3.2} fill="#a9aec4" />
      ))}
    </g>
  )
}

export default function FloralBanner({ height = 200, seed = 7 }) {
  const items = useMemo(() => {
    const rand = rng(seed)
    const leaves = []
    const sprays = []
    const flowers = []
    const berries = []
    for (let x = -40; x < W + 40; x += 38) {
      const y = 10 + rand() * 70
      leaves.push({ x, y, len: 70 + rand() * 60, rot: 40 + rand() * 100, fill: rand() > 0.5 ? '#16655a' : '#2f7d6d', op: 0.55 + rand() * 0.25 })
      if (rand() > 0.45) leaves.push({ x: x + 10, y: y + 20, len: 50 + rand() * 40, rot: rand() * 180, fill: '#a7b98f', op: 0.6 })
    }
    for (let x = 20; x < W; x += 110) sprays.push({ x: x + rand() * 40, y: 30 + rand() * 50, rot: -40 + rand() * 80 })
    for (let x = 60; x < W; x += 140) berries.push({ x: x + rand() * 50, y: 40 + rand() * 40, rot: -30 + rand() * 60 })
    let i = 0
    for (let x = 30; x < W; x += 95 + rand() * 40) {
      flowers.push({ x, y: 25 + rand() * 75, r: 22 + rand() * 22, rot: rand() * 360, c: FLOWERS[i++ % FLOWERS.length], petals: 9 + Math.floor(rand() * 5) })
      if (rand() > 0.6) flowers.push({ x: x + 40, y: 15 + rand() * 30, r: 10 + rand() * 6, rot: rand() * 360, c: FLOWERS[4], petals: 10 })
    }
    return { leaves, sprays, flowers, berries }
  }, [seed])

  return (
    <svg
      className="floral-banner"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMin slice"
      style={{ height }}
      aria-hidden="true"
    >
      <defs>
        <filter id="waterverf" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" result="disp" />
          <feGaussianBlur in="disp" stdDeviation="0.6" />
        </filter>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.7" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="fademask">
          <rect width={W} height={H} fill="url(#fade)" />
        </mask>
      </defs>
      <g filter="url(#waterverf)" mask="url(#fademask)">
        {items.leaves.map((l, i) => <Leaf key={`l${i}`} {...l} />)}
        {items.sprays.map((s, i) => <Eucalyptus key={`s${i}`} {...s} rand={rng(i + 3)} />)}
        {items.berries.map((b, i) => <Berries key={`b${i}`} {...b} />)}
        {items.flowers.map((f, i) => <Flower key={`f${i}`} {...f} />)}
      </g>
    </svg>
  )
}
