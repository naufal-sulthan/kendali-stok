import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client.js'
import { useFetch } from '../hooks/useFetch.js'
import { LoadingRows, ErrorBlock, EmptyBlock } from '../components/StatusBlock.jsx'

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
})

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const productFetcher = useCallback((signal) => api.getProduct(id, { signal }), [id])
  const product = useFetch(productFetcher, [id])

  const movementFetcher = useCallback((signal) => api.listMovements(id, { signal }), [id])
  const movements = useFetch(movementFetcher, [id])

  const [form, setForm] = useState({ type: 'IN', quantity: 1, note: '' })
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState(null)   // { kind: 'ok' | 'error', text }
  const [fieldErrors, setFieldErrors] = useState({})

  async function submitMovement(event) {
    event.preventDefault()
    setSubmitting(true)
    setMessage(null)
    setFieldErrors({})

    try {
      await api.recordMovement(id, {
        type: form.type,
        quantity: Number(form.quantity),
        note: form.note.trim() || null,
      })
      setForm({ type: 'IN', quantity: 1, note: '' })
      setMessage({ kind: 'ok', text: 'Transaksi tercatat.' })
      // Stok dan riwayat sama-sama berubah, jadi keduanya dimuat ulang.
      product.reload()
      movements.reload()
    } catch (err) {
      if (err instanceof ApiError) setFieldErrors(err.fieldErrors)
      setMessage({ kind: 'error', text: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Hapus produk ini beserta riwayatnya?')) return
    try {
      await api.deleteProduct(id)
      navigate('/produk', { replace: true })
    } catch (err) {
      setMessage({ kind: 'error', text: err.message })
    }
  }

  if (product.loading) return <div className="panel"><LoadingRows rows={4} /></div>
  if (product.error) {
    return (
      <div className="panel">
        <ErrorBlock error={product.error} onRetry={product.reload} />
        <div className="panel__body" style={{ paddingTop: 0 }}>
          <Link className="btn" to="/produk">Kembali ke daftar</Link>
        </div>
      </div>
    )
  }

  const p = product.data

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">
            <Link to="/produk">Daftar produk</Link> / {p.sku}
          </div>
          <h2>{p.name}</h2>
          <p>{p.category ?? 'Tanpa kategori'} · diperbarui {dateFormatter.format(new Date(p.updatedAt))}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link className="btn" to={`/produk/${p.id}/ubah`}>Ubah</Link>
          <button className="btn btn--danger" onClick={handleDelete}>Hapus</button>
        </div>
      </div>

      {message && (
        <div className={`notice ${message.kind === 'ok' ? 'notice--ok' : 'notice--error'}`}>
          {message.text}
        </div>
      )}

      <div className="grid-2">
        {/* Kolom kiri: buku besar pergerakan stok */}
        <div className="panel">
          <div className="panel__head">
            <h3 className="panel__title">Riwayat pergerakan</h3>
            <span className="pager__info">{movements.data?.totalItems ?? 0} transaksi</span>
          </div>

          {movements.loading && <LoadingRows rows={4} />}
          {!movements.loading && movements.error && (
            <ErrorBlock error={movements.error} onRetry={movements.reload} />
          )}
          {!movements.loading && !movements.error && movements.data?.items.length === 0 && (
            <EmptyBlock
              title="Belum ada transaksi"
              description="Catat barang masuk untuk mengisi stok produk ini."
            />
          )}
          {!movements.loading && !movements.error && movements.data?.items.length > 0 && (
            <ul className="ledger">
              {movements.data.items.map((m) => {
                const isIn = m.type === 'IN'
                return (
                  <li key={m.id} className={`ledger__row ledger__row--${isIn ? 'in' : 'out'}`}>
                    <div>
                      <div className="ledger__note">{m.note ?? (isIn ? 'Barang masuk' : 'Barang keluar')}</div>
                      <div className="ledger__meta">{dateFormatter.format(new Date(m.createdAt))}</div>
                    </div>
                    <div className={`ledger__qty ledger__qty--${isIn ? 'in' : 'out'}`}>
                      {isIn ? '+' : '−'}{m.quantity}
                    </div>
                    <div className="ledger__balance">sisa {m.balanceAfter}</div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Kolom kanan: ringkasan stok + form transaksi */}
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="panel">
            <div className="panel__body">
              <div className="eyebrow">Stok tersedia</div>
              <div className="stock-figure">
                <span className="stock-figure__value">{p.stock}</span>
                <span className="stock-figure__unit">unit</span>
              </div>
              {p.lowStock && (
                <div style={{ marginTop: 10 }}>
                  <span className="tag tag--low">di bawah atau sama dengan minimum</span>
                </div>
              )}
              <ul className="meta-list">
                <li><span className="k">SKU</span><span className="v">{p.sku}</span></li>
                <li><span className="k">Stok minimum</span><span className="v">{p.minStock}</span></li>
              </ul>
            </div>
          </div>

          <div className="panel">
            <div className="panel__head">
              <h3 className="panel__title">Catat transaksi</h3>
            </div>
            <div className="panel__body">
              <form onSubmit={submitMovement} noValidate>
                <div className="row-2">
                  <div className="field">
                    <label htmlFor="type">Jenis</label>
                    <select
                      id="type"
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                    >
                      <option value="IN">Barang masuk</option>
                      <option value="OUT">Barang keluar</option>
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="quantity">Jumlah</label>
                    <input
                      id="quantity"
                      type="number"
                      min="1"
                      value={form.quantity}
                      onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                      className={fieldErrors.quantity ? 'is-invalid' : ''}
                    />
                    {fieldErrors.quantity && <div className="field__error">{fieldErrors.quantity}</div>}
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="note">Catatan</label>
                  <input
                    id="note"
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    placeholder={form.type === 'IN' ? 'Restock bulanan' : 'Pengiriman ke cabang'}
                    className={fieldErrors.note ? 'is-invalid' : ''}
                  />
                  {fieldErrors.note && <div className="field__error">{fieldErrors.note}</div>}
                </div>

                <button type="submit" className="btn btn--primary" disabled={submitting}>
                  {submitting ? 'Menyimpan…' : 'Catat transaksi'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
