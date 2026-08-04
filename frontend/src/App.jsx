import { Routes, Route, Link, Navigate } from 'react-router-dom'
import ProductListPage from './pages/ProductListPage.jsx'
import ProductFormPage from './pages/ProductFormPage.jsx'
import ProductDetailPage from './pages/ProductDetailPage.jsx'

export default function App() {
  return (
    <>
      <header className="masthead">
        <div className="masthead__inner">
          <h1 className="masthead__title">
            <Link to="/produk" style={{ color: 'inherit' }}>Kendali Stok</Link>
          </h1>
          <span className="masthead__sub">Pencatatan barang masuk dan keluar gudang</span>
        </div>
      </header>

      <main className="shell">
        <Routes>
          <Route path="/" element={<Navigate to="/produk" replace />} />
          <Route path="/produk" element={<ProductListPage />} />
          <Route path="/produk/baru" element={<ProductFormPage />} />
          <Route path="/produk/:id" element={<ProductDetailPage />} />
          <Route path="/produk/:id/ubah" element={<ProductFormPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}

function NotFound() {
  return (
    <div className="panel">
      <div className="empty">
        <h3>Halaman tidak ditemukan</h3>
        <p>Alamat yang dibuka tidak tersedia.</p>
        <Link className="btn" to="/produk">Kembali ke daftar produk</Link>
      </div>
    </div>
  )
}
