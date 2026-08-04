export default function Pager({ page, totalPages, totalItems, onChange }) {
  if (totalItems === 0) return null

  return (
    <div className="pager">
      <span className="pager__info">
        Halaman {page + 1} dari {Math.max(totalPages, 1)} · {totalItems} item
      </span>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className="btn btn--sm"
          onClick={() => onChange(page - 1)}
          disabled={page === 0}
        >
          Sebelumnya
        </button>
        <button
          className="btn btn--sm"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages - 1}
        >
          Berikutnya
        </button>
      </div>
    </div>
  )
}
