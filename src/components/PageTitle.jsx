export default function PageTitle({ kicker, title, children }) {
  return (
    <div className="page-title">
      {kicker && <p className="kicker">{kicker}</p>}
      <h1>{title}</h1>
      <div className="divider" aria-hidden="true"><span>❦</span></div>
      {children && <p className="lead">{children}</p>}
    </div>
  )
}
