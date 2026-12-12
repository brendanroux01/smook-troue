// Wys die waarde, of 'n duidelike "Nog te bevestig"-merk as dit nog nie bekend is nie
export default function Tbc({ value, children }) {
  const v = value === undefined ? children : value
  if (v === null || v === undefined || v === '') return <span className="tbc">Nog te bevestig</span>
  return <>{v}</>
}
