import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client.js'
import { useFetch } from '../hooks/useFetch.js'
import { LoadingRows, ErrorBlock } from '../components/StatusBlock.jsx'

const EMPTY_FORM = { sku: '', name: '', category: '', minStock: 0 }

export default function ProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY_FORM)          // seluruh input dikendalikan state ini
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  const fetcher = useCallback(
    (signal) => (isEdit ? api.getProduct(id, { signal }) : Promise.resolve(null)),
    [id, isEdit]
  )
  const { data: existing, loading, error, reload } = useFetch(fetcher, [id])

  // Isi form setelah data lama selesai dimuat.
  useEffect(() => {
    if (existing) {
      setForm({
        sku: existing.sku,
        name: existing.name,
        category: existing.category ?? '',
        minStock: existing.minStock,
      })
    }
  }, [existing])

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => ({ ...prev, [name]: undefined })) // pesan error hilang saat diperbaiki
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setFormError(null)
    setFieldErrors({})

    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      category: form.category.trim() || null,
      minStock: Number(form.minStock),
    }

    try {
      const saved = isEdit
        ? await api.updateProduct(id, payload)
        : await api.createProduct(payload)
      navigate(`/produk/${saved.id}`, { replace: true })
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length > 0) {
        setFieldErrors(err.fieldErrors)
      }
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (isEdit && loading) return <div className="panel"><LoadingRows rows={4} /></div>
  if (isEdit && error) return <div className="panel"><ErrorBlock error={error} onRetry={reload} /></div>

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">{isEdit ? 'Ubah data' : 'Produk baru'}</div>
          <h2>{isEdit ? form.name || 'Ubah produk' : 'Tambah produk'}</h2>
          <p>Stok tidak diisi di sini — jumlahnya mengikuti transaksi barang masuk dan keluar.</p>
        </div>
        <Link className="btn" to={isEdit ? `/produk/${id}` : '/produk'}>Batal</Link>
      </div>

      <div className="panel" style={{ maxWidth: 620 }}>
        <div className="panel__body">
          {formError && <div className="notice notice--error">{formError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="row-2">
              <div className="field">
                <label htmlFor="sku">SKU</label>
                <input
                  id="sku"
                  value={form.sku}
                  onChange={(e) => updateField('sku', e.target.value.toUpperCase())}
                  className={fieldErrors.sku ? 'is-invalid' : ''}
                  placeholder="KBL-001"
                  style={{ fontFamily: 'var(--mono)' }}
                />
                {fieldErrors.sku
                  ? <div className="field__error">{fieldErrors.sku}</div>
                  : <div className="field__hint">Huruf, angka, dan tanda hubung.</div>}
              </div>

              <div className="field">
                <label htmlFor="minStock">Stok minimum</label>
                <input
                  id="minStock"
                  type="number"
                  min="0"
                  value={form.minStock}
                  onChange={(e) => updateField('minStock', e.target.value)}
                  className={fieldErrors.minStock ? 'is-invalid' : ''}
                />
                {fieldErrors.minStock
                  ? <div className="field__error">{fieldErrors.minStock}</div>
                  : <div className="field__hint">Batas penanda perlu restock.</div>}
              </div>
            </div>

            <div className="field">
              <label htmlFor="name">Nama produk</label>
              <input
                id="name"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                className={fieldErrors.name ? 'is-invalid' : ''}
                placeholder="Kabel UTP Cat6 305m"
              />
              {fieldErrors.name && <div className="field__error">{fieldErrors.name}</div>}
            </div>

            <div className="field">
              <label htmlFor="category">Kategori</label>
              <input
                id="category"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className={fieldErrors.category ? 'is-invalid' : ''}
                placeholder="Jaringan"
              />
              {fieldErrors.category
                ? <div className="field__error">{fieldErrors.category}</div>
                : <div className="field__hint">Opsional.</div>}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Menyimpan…' : isEdit ? 'Simpan perubahan' : 'Simpan produk'}
              </button>
              <Link className="btn" to={isEdit ? `/produk/${id}` : '/produk'}>Batal</Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
