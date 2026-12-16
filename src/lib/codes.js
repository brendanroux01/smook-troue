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
