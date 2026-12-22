const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // geen 0/O of 1/I nie

export function newCode(existing = new Set()) {
  for (;;) {
    const bytes = crypto.getRandomValues(new Uint8Array(6))
    const code = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
    if (!existing.has(code)) return code
  }
}

export const normCode = (c) => (c || '').toUpperCase().replace(/[^A-Z0-9]/g, '')

export function rsvpLink(code) {
  return `${window.location.origin}/rsvp/${code}`
}

// Metgesel: 'n gas wie se naam die paartjie nie ken nie; die gas vul dit self in by die RSVP.
export const COMPANION = 'Metgesel'
export const isCompanionName = (n) => /^(metgesel|\+\s*1|vennoot|partner)\b/i.test((n || '').trim())

// Kinders en babas: babas kry nie 'n stoel nie (waentjie); kinders kry 'n plek by die kindertafel.
// Ouers vul self hul kinders se name in by die RSVP.
export const KINDS = [
  ['volwassene', 'Volwassene'],
  ['kind', 'Kind'],
  ['baba', 'Baba'],
]
export const KIND_LABEL = { volwassene: 'Volwassene', kind: 'Kind', baba: 'Baba' }
export const isChild = (g) => g.kind === 'kind' || g.kind === 'baba'
// Naam wat die gas self moet invul (metgesel, kind of baba sonder regte naam)
export const isPlaceholderName = (n) => /^(metgesel|kind|baba)$/i.test((n || '').trim())
// Herken kind/baba in 'n naam uit Excel, bv. "Baba", "Van Dyk-Baba", "Kind 1"
export const kindFromName = (n) => {
  const t = (n || '').trim()
  if (/(^|[\s-])baba\b/i.test(t)) return 'baba'
  if (/(^|[\s-])kind\b/i.test(t)) return 'kind'
  return 'volwassene'
}
export const kindFromText = (t) => {
  const s = (t || '').trim().toLowerCase()
  if (/^bab/.test(s)) return 'baba'
  if (/^(kind|kid|child)/.test(s)) return 'kind'
  return null
}
