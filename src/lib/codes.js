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
