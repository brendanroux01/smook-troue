import { useState } from 'react'

// Twee knoppies wat die oop lys aflaai. pdf en excel is funksies wat die lêer maak
export default function Downloads({ pdf, excel }) {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const run = async (name, make) => {
    document.activeElement?.blur() // stoor eers 'n veld waarin nog getik word
    setBusy(name)
    setError('')
    try {
      await new Promise((r) => setTimeout(r)) // laat daardie stoor eers deurgaan
      await make()
    } catch {
      setError(`Die ${name} kon nie gemaak word nie. Herlaai die bladsy en probeer weer.`)
    } finally {
      setBusy('')
    }
  }
  return (
    <span className="downloads">
      {[['PDF', pdf], ['Excel', excel]].map(([n, f]) => (
        <button key={n} className="btn btn-outline btn-small" disabled={!!busy} title={`Laai hierdie lys as ${n} af`} aria-label={`Laai af as ${n}`} onClick={() => run(n, f)}>{busy === n ? 'Maak…' : n}</button>
      ))}
      {error && <small className="error" role="alert">{error}</small>}
    </span>
  )
}
