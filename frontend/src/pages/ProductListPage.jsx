import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client.js'
import { useFetch } from '../hooks/useFetch.js'
import { useDebounced } from '../hooks/useDebounced.js'
import { LoadingRows, ErrorBlock, EmptyBlock } from '../components/StatusBlock.jsx'
import Pager from '../components/Pager.jsx'

const PAGE_SIZE = 8

export default function ProductListPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')   // nilai kotak cari (controlled input)
  const [page, setPage] = useState(0)
  const debouncedQuery = useDebounced(query)

  const fetcher = useCallback(
    (signal) => api.listProducts({ q: debouncedQuery, page, size: PAGE_SIZE, signal }),
    [debouncedQuery, page]
  )
  const { data, loading, error, reload } = useFetch(fetcher, [debouncedQuery, page])

  function handleSearch(value) {
    setQuery(value)
    setPage(0) // hasil pencarian baru selalu mulai dari halaman pertama
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Gudang</div>
          <h2>Daftar produk</h2>
          <p>Cari, tambah, dan pantau item yang stoknya menipis.</p>
        </div>
        <Link className="btn btn--primary" to="/produk/baru">Tambah produk</Link>
      </div>

      <div className="panel">
        <div className="panel__head">
          <div className="toolbar" style={{ flex: 1 }}>
            <div className="search">
              <input
                type="search"
                placeholder="Cari nama atau SKU"
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                aria-label="Cari produk"
              />
            </div>
          </div>
        </div>

        {loading && <LoadingRows />}
        {!loading && error && <ErrorBlock error={error} onRetry={reload} />}

        {!loading && !error && data?.items.length === 0 && (
          <EmptyBlock
            title={query ? 'Tidak ada produk yang cocok' : 'Belum ada produk'}
            description={
              query
                ? `Tidak ditemukan produk untuk "${query}". Coba kata kunci lain.`
                : 'Tambahkan produk pertama untuk mulai mencatat pergerakan stok.'
            }
            action={
              query
                ? <button className="btn" onClick={() => handleSearch('')}>Hapus pencarian</button>
                : <Link className="btn btn--primary" to="/produk/baru">Tambah produk</Link>
            }
          />
        )}

        {!loading && !error && data?.items.length > 0 && (
          <>
            <table className="table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Produk</th>
                  <th className="hide-sm">Kategori</th>
                  <th className="num">Stok</th>
                  <th className="num hide-sm">Minimum</th>
                  <th aria-label="Aksi" />
                </tr>
              </thead>
              <tbody>
                {data.items.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => navigate(`/produk/${p.id}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="sku">{p.sku}</td>
                    <td>
                      <span className="pname">{p.name}</span>{' '}
                      {p.lowStock && <span className="tag tag--low">perlu restock</span>}
                    </td>
                    <td className="hide-sm">{p.category ?? '—'}</td>
                    <td className="num">{p.stock}</td>
                    <td className="num hide-sm">{p.minStock}</td>
                    <td className="num">
                      <Link
                        className="btn btn--sm"
                        to={`/produk/${p.id}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        Buka
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <Pager
              page={data.page}
              totalPages={data.totalPages}
              totalItems={data.totalItems}
              onChange={setPage}
            />
          </>
        )}
      </div>
    </>
  )
}
