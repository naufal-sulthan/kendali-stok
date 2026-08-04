/** Tiga status seragam untuk semua pemanggilan API: memuat, gagal, kosong. */

export function LoadingRows({ rows = 5 }) {
  return (
    <div className="panel__body" aria-busy="true" aria-label="Memuat data">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton" style={{ width: `${92 - i * 9}%`, marginBottom: 12 }} />
      ))}
    </div>
  )
}

export function ErrorBlock({ error, onRetry }) {
  return (
    <div className="panel__body">
      <div className="notice notice--error">{error?.message ?? 'Terjadi kesalahan'}</div>
      {onRetry && <button className="btn" onClick={onRetry}>Coba muat ulang</button>}
    </div>
  )
}

export function EmptyBlock({ title, description, action }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}
