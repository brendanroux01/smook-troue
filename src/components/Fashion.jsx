// Elegante lyn-illustrasies vir die dragkode, in die styl van die logo:
// donker blougroen lyne met sagte kleure uit die troue se palet.

const INK = '#1f4d47'
const SW = 1.5

const C = {
  raspberry: '#d6336c',
  coral: '#f4846a',
  mustard: '#e2b84b',
  sage: '#a7b98f',
  blush: '#f6b5ac',
  teal: '#16655a',
  navy: '#2e3b5e',
  sand: '#d9c4a3',
  forest: '#1f4d47',
  cream: '#fbf3e4',
}

function Hanger() {
  return (
    <g fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round">
      <path d="M80 33 C80 26 88 25 88 18 C88 12 84 9 80 9 C76 9 73 12 73 15" />
      <path d="M52 47 L80 33 L108 47" />
    </g>
  )
}

function FloralPattern({ id, base, a, b }) {
  return (
    <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
      <rect width="22" height="22" fill={base} />
      <g opacity="0.9">
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cx="6" cy="3.2" rx="1.6" ry="2.8" fill={a} transform={`rotate(${r} 6 6)`} />
        ))}
        <circle cx="6" cy="6" r="1.2" fill={C.mustard} />
        <path d="M15 14 q3 -4 6 0 q-3 4 -6 0z" fill={b} />
        <path d="M14 18 q-2 -4 2 -6" stroke={b} strokeWidth="0.8" fill="none" />
      </g>
    </pattern>
  )
}

/* ---------- Rokke ---------- */

const NECK = {
  v: 'L80 88 L70 40',
  round: 'Q80 64 70 40',
  boat: 'Q80 50 66 41',
  sweet: 'C92 54 88 64 80 58 C72 64 68 54 70 40',
}

const SLEEVES = {
  flutter: [
    'M59 45 C44 52 32 68 31 84 q4 -3 7 0 q4 -3 7 0 q4 -3 7 0 q4 -3 7 -1 L60 74 Z',
    'M101 45 C116 52 128 68 129 84 q-4 -3 -7 0 q-4 -3 -7 0 q-4 -3 -7 0 q-4 -3 -7 -1 L100 74 Z',
  ],
  cap: ['M59 45 C49 49 45 58 46 68 L60 72 Z', 'M101 45 C111 49 115 58 114 68 L100 72 Z'],
  threeq: [
    'M59 45 C49 52 43 90 38 140 L51 143 C54 112 57 92 60 76 Z',
    'M101 45 C111 52 117 90 122 140 L109 143 C106 112 103 92 100 76 Z',
  ],
  sheer: [
    'M59 45 C47 54 40 110 34 176 C38 180 44 181 48 178 C52 130 57 98 60 76 Z',
    'M101 45 C113 54 120 110 126 176 C122 180 116 181 112 178 C108 130 103 98 100 76 Z',
  ],
}

const SKIRTS = {
  maxi: 'M64 112 C56 170 42 232 30 284 Q80 294 130 284 C118 232 104 170 96 112 Z',
  tea: 'M64 112 C46 140 30 186 24 226 Q80 242 136 226 C130 186 114 140 96 112 Z',
  sheath: 'M64 112 C61 150 62 196 64 236 Q80 240 96 236 C98 196 99 150 96 112 Z',
  mermaid: 'M64 112 C61 166 64 206 69 230 C60 258 46 278 38 288 Q80 297 122 288 C114 278 100 258 91 230 C96 206 99 166 96 112 Z',
  wrap: 'M64 112 C54 160 42 214 36 256 Q84 268 128 250 C118 206 106 160 96 112 Z',
}

const SKIRT_LINES = {
  maxi: ['M74 116 C70 180 64 240 60 288', 'M86 116 C90 180 96 240 100 288'],
  tea: ['M70 116 C60 160 52 200 48 234', 'M80 116 L80 240', 'M90 116 C100 160 108 200 112 234'],
  sheath: [],
  mermaid: ['M72 232 C66 258 60 278 58 292', 'M88 232 C94 258 100 278 102 292'],
  wrap: ['M92 112 C102 160 114 210 122 252'],
}

function Dress({ neck = 'v', sleeve, skirt = 'maxi', fill, belt, bow, bolero, shawl, sheerColour }) {
  const bodice = `M70 40 L59 45 C60 56 60 66 60 76 C61 90 63 102 64 112 L96 112 C97 102 99 90 100 76 C100 66 100 56 101 45 L90 40 ${NECK[neck]} Z`
  return (
    <g stroke={INK} strokeWidth={SW} strokeLinejoin="round">
      <Hanger />
      {sleeve &&
        SLEEVES[sleeve].map((d) => (
          <path key={d} d={d} fill={sleeve === 'sheer' ? sheerColour || fill : fill} fillOpacity={sleeve === 'sheer' ? 0.45 : 1} />
        ))}
      <path d={SKIRTS[skirt]} fill={fill} />
      {SKIRT_LINES[skirt].map((d) => (
        <path key={d} d={d} fill="none" strokeWidth="0.9" opacity="0.55" />
      ))}
      <path d={bodice} fill={fill} />
      {neck === 'v' && <path d="M80 88 L96 112" fill="none" strokeWidth="1" opacity="0.6" />}
      {belt && <path d="M64 108 L96 108 L96 116 L64 116 Z" fill={belt} />}
      {bow && (
        <g fill={belt}>
          <path d="M90 112 C84 104 80 106 82 112 C80 118 84 120 90 112 Z" />
          <path d="M90 112 C96 104 100 106 98 112 C100 118 96 120 90 112 Z" />
          <path d="M89 114 C88 132 85 148 84 160 L88 160 C90 146 91 130 91 114 Z" />
          <path d="M91 114 C94 132 98 146 101 156 L104 154 C100 142 96 128 92 114 Z" />
        </g>
      )}
      {bolero && (
        <g fill={bolero}>
          <path d="M70 39 L57 44 C46 52 42 84 39 124 L51 126 C53 100 56 86 60 80 C62 88 66 96 72 98 C74 86 74 60 70 39 Z" />
          <path d="M90 39 L103 44 C114 52 118 84 121 124 L109 126 C107 100 104 86 100 80 C98 88 94 96 88 98 C86 86 86 60 90 39 Z" />
        </g>
      )}
      {shawl && (
        <g fill={shawl} fillOpacity="0.75">
          <path d="M44 58 C56 44 104 44 116 58 C118 70 112 84 106 92 C98 72 62 72 54 92 C48 84 42 70 44 58 Z" />
          <path d="M54 92 C50 130 46 160 44 176 L54 178 C58 150 60 120 62 86 Z" />
          <path d="M106 92 C110 130 114 160 116 176 L106 178 C102 150 100 120 98 86 Z" />
        </g>
      )}
    </g>
  )
}

/* ---------- Pakke ---------- */

function Suit({ cloth, tie, square, shirt = '#ffffff' }) {
  return (
    <g stroke={INK} strokeWidth={SW} strokeLinejoin="round">
      <Hanger />
      {/* broek */}
      <path d="M58 160 L102 160 L104 290 L84 290 L80 196 L76 290 L56 290 Z" fill={cloth} />
      <path d="M68 166 L66 288 M92 166 L94 288" fill="none" strokeWidth="0.8" opacity="0.4" />
      {/* moue */}
      <path d="M52 48 C40 56 36 110 34 178 L48 180 C50 130 54 96 58 80 Z" fill={cloth} />
      <path d="M108 48 C120 56 124 110 126 178 L112 180 C110 130 106 96 102 80 Z" fill={cloth} />
      {/* hemp */}
      <path d="M68 40 L92 40 L90 112 L80 120 L70 112 Z" fill={shirt} />
      {/* das */}
      <path d="M77 46 L83 46 L84 52 L76 52 Z" fill={tie} />
      <path d="M76 52 L84 52 L87 106 L80 114 L73 106 Z" fill={tie} />
      {/* baadjie */}
      <path d="M68 40 L52 48 C54 90 56 130 56 172 C66 176 76 176 80 174 L80 124 L70 112 L62 66 Z" fill={cloth} />
      <path d="M92 40 L108 48 C106 90 104 130 104 172 C94 176 84 176 80 174 L80 124 L90 112 L98 66 Z" fill={cloth} />
      {/* lapelle */}
      <path d="M68 40 L62 66 L58 62 L66 74 L76 112 L70 112 L62 66" fill="none" strokeWidth="1.1" />
      <path d="M92 40 L98 66 L102 62 L94 74 L84 112 L90 112 L98 66" fill="none" strokeWidth="1.1" />
      {/* sakdoek en knope */}
      <path d="M91 82 L101 80 L101 84 L91 86 Z" fill={cloth} strokeWidth="1" />
      <path d="M93 82 L95 76 L97 80 L99 75 L100 80 Z" fill={square} strokeWidth="0.8" />
      <path d="M62 140 L74 139 M86 139 L98 140" strokeWidth="1" />
      <circle cx="82" cy="128" r="1.6" fill={INK} />
      <circle cx="82" cy="146" r="1.6" fill={INK} />
    </g>
  )
}

/* ---------- Hoede (elk 'n ander styl) ---------- */

function Hat({ kind }) {
  const s = { stroke: INK, strokeWidth: SW, strokeLinejoin: 'round' }
  switch (kind) {
    case 'picture': // breë-rand-hoed met lint
      return (
        <g {...s}>
          <ellipse cx="80" cy="66" rx="72" ry="15" fill={C.blush} />
          <path d="M50 64 C50 30 110 30 110 64 Q80 70 50 64 Z" fill={C.blush} />
          <path d="M51 56 Q80 62 109 56 L110 64 Q80 70 50 64 Z" fill={C.raspberry} />
          <path d="M108 60 C126 54 134 64 126 70 C120 74 112 68 108 60 Z M108 60 C118 72 116 84 108 88" fill={C.raspberry} />
          <path d="M14 68 Q80 92 146 68" fill="none" strokeWidth="0.8" opacity="0.5" />
        </g>
      )
    case 'pillbox': // pilboks met sluier
      return (
        <g {...s}>
          <defs>
            <pattern id="net" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0 L0 5 M0 0 L5 0" stroke={INK} strokeWidth="0.5" opacity="0.6" />
            </pattern>
          </defs>
          <path d="M52 36 L52 58 Q80 68 108 58 L108 36 Z" fill={C.teal} />
          <ellipse cx="80" cy="36" rx="28" ry="7" fill={C.teal} />
          <path d="M50 50 C40 64 44 84 60 92 C76 98 100 92 112 76 C116 66 112 56 108 52 Q80 66 52 56 Z" fill="url(#net)" strokeWidth="0.9" />
          <path d="M100 38 C112 28 120 36 112 42 C120 46 112 54 104 46" fill={C.coral} />
          <circle cx="104" cy="42" r="3" fill={C.mustard} />
        </g>
      )
    case 'fascinator': // klein skyfie met vere
      return (
        <g {...s}>
          <ellipse cx="74" cy="66" rx="30" ry="9" fill={C.coral} transform="rotate(-14 74 66)" />
          {[
            'M70 60 C80 30 104 14 132 10 C110 22 92 38 76 62',
            'M74 60 C90 40 116 34 140 36 C116 42 98 50 80 64',
            'M66 60 C64 34 74 14 90 4 C82 22 78 40 72 62',
          ].map((d) => (
            <path key={d} d={d} fill={C.cream} strokeWidth="1.1" />
          ))}
          <g fill={C.raspberry}>
            {[0, 60, 120, 180, 240, 300].map((r) => (
              <ellipse key={r} cx="64" cy="58" rx="5" ry="9" transform={`rotate(${r} 64 66)`} />
            ))}
          </g>
          <circle cx="64" cy="66" r="4" fill={C.mustard} />
        </g>
      )
    case 'cloche': // klokhoed
      return (
        <g {...s}>
          <path d="M42 74 C38 30 122 30 118 74 C108 80 52 80 42 74 Z" fill={C.sage} />
          <path d="M36 72 C50 86 110 86 124 72 C122 80 112 90 80 90 C48 90 38 80 36 72 Z" fill={C.sage} />
          <path d="M44 62 C66 70 94 70 116 62 L117 70 C94 78 66 78 43 70 Z" fill={C.forest} />
          <g fill={C.blush}>
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse key={r} cx="52" cy="58" rx="5" ry="8" transform={`rotate(${r} 52 66)`} />
            ))}
          </g>
          <circle cx="52" cy="66" r="3.5" fill={C.coral} />
        </g>
      )
    case 'saucer': // skuins pierinkhoed met roos
      return (
        <g {...s}>
          <ellipse cx="80" cy="62" rx="60" ry="12" fill={C.mustard} transform="rotate(-10 80 62)" />
          <path d="M28 70 Q80 88 134 52" fill="none" strokeWidth="0.8" opacity="0.5" />
          <g transform="translate(92 48)">
            <circle r="15" fill={C.raspberry} />
            <path d="M-9 -4 C-6 -12 6 -12 9 -4 M-11 4 C-8 12 8 12 11 4 M-4 -1 C-2 -6 4 -5 4 0 C4 4 -2 5 -4 1" fill="none" strokeWidth="1" />
          </g>
          <path d="M70 52 C64 40 70 30 80 30 C76 38 76 46 78 52" fill={C.sage} />
          <path d="M108 50 C118 40 128 42 132 48 C124 50 116 52 108 54" fill={C.sage} />
        </g>
      )
    case 'boater': // strooihoed met band
    default:
      return (
        <g {...s}>
          <ellipse cx="80" cy="66" rx="62" ry="12" fill={C.sand} />
          <path d="M50 64 L50 40 Q80 46 110 40 L110 64 Q80 70 50 64 Z" fill={C.sand} />
          <ellipse cx="80" cy="40" rx="30" ry="6" fill={C.sand} />
          <path d="M50 54 Q80 60 110 54 L110 63 Q80 69 50 63 Z" fill={C.navy} />
          <path d="M104 56 L120 72 L114 74 Z M106 58 L126 66 L122 70 Z" fill={C.navy} />
          {[58, 66, 74, 82, 90, 98].map((x) => (
            <path key={x} d={`M${x} 43 L${x} 52`} strokeWidth="0.6" opacity="0.4" />
          ))}
        </g>
      )
  }
}

/* ---------- Uitstallings ---------- */

export const DRESSES = [
  { label: 'Omslagrok met fladdermoue', el: <Dress neck="v" sleeve="flutter" skirt="wrap" fill="url(#p-rasp)" belt={C.raspberry} bow /> },
  { label: 'Lang A-lynrok met driekwartmoue', el: <Dress neck="round" sleeve="threeq" skirt="maxi" fill={C.coral} /> },
  { label: 'Skederok met bolero', el: <Dress neck="round" skirt="sheath" fill={C.teal} bolero={C.forest} /> },
  { label: 'Volrok met kapmoue', el: <Dress neck="boat" sleeve="cap" skirt="tea" fill={C.mustard} belt={C.cream} /> },
  { label: 'Oop skouers? Gooi ’n sjaal om', el: <Dress neck="boat" skirt="mermaid" fill={C.blush} shawl={C.cream} /> },
  { label: 'Blommerok met deurskynende moue', el: <Dress neck="v" sleeve="sheer" skirt="maxi" fill="url(#p-sage)" sheerColour={C.sage} belt={C.forest} /> },
]

export const HATS = [
  { label: 'Breërandhoed', kind: 'picture' },
  { label: 'Pilboks met sluier', kind: 'pillbox' },
  { label: 'Fascinator met vere', kind: 'fascinator' },
  { label: 'Klokhoed', kind: 'cloche' },
  { label: 'Skuins pierinkhoed', kind: 'saucer' },
  { label: 'Strooihoed met band', kind: 'boater' },
]

export const SUITS = [
  { label: 'Vlootblou pak', el: <Suit cloth={C.navy} tie={C.raspberry} square={C.blush} /> },
  { label: 'Sandkleurige pak', el: <Suit cloth={C.sand} tie={C.sage} square={C.coral} /> },
  { label: 'Donkergroen pak', el: <Suit cloth={C.forest} tie={C.mustard} square={C.cream} /> },
]

export function Defs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <FloralPattern id="p-rasp" base={C.raspberry} a="#f7c4d3" b="#7a1f42" />
        <FloralPattern id="p-sage" base={C.sage} a={C.blush} b={C.forest} />
      </defs>
    </svg>
  )
}

export function Figure({ children, label, tall = true }) {
  return (
    <figure className="fashion-item">
      <svg viewBox={tall ? '0 0 160 300' : '4 0 152 96'} role="img" aria-label={label}>
        {children}
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  )
}

export { Hat }
