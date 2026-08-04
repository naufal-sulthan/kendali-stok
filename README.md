# Kendali Stok — React + Spring Boot REST API

Aplikasi manajemen stok gudang: pencatatan produk dan pergerakan barang masuk/keluar,
dengan riwayat transaksi yang bisa diaudit.

**Stack:** React 18 (Vite, React Router) · Spring Boot 3.3 (Java 17) · MySQL 8 / H2

---

## Kenapa proyek ini

Menunjukkan alur kerja full-stack yang lengkap dalam skala kecil tapi utuh:
frontend React yang mengonsumsi REST API, backend berlapis (Controller → Service → Repository),
validasi di dua sisi, penanganan error yang seragam, dan satu aturan bisnis nyata
(stok tidak boleh minus).

---

## Menjalankan secara lokal

### 1. Backend

Butuh JDK 17+ dan Maven.

```bash
cd backend
mvn spring-boot:run
```

API jalan di `http://localhost:8080`.

Secara default profil `dev` aktif: database **H2 in-memory** dengan data contoh,
jadi tidak perlu install MySQL untuk mencoba. Data hilang saat aplikasi dihentikan.

**Beralih ke MySQL:**

```sql
CREATE DATABASE stokdb;
```

```bash
export DB_USER=root
export DB_PASSWORD=passwordmu
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```

### 2. Frontend

Butuh Node.js 18+.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Buka `http://localhost:5173`.

---

## Kontrak API

Base URL: `/api`

| Method | Endpoint | Keterangan | Sukses |
|---|---|---|---|
| GET | `/products?q=&page=0&size=10` | Daftar produk, dengan pencarian & paginasi | 200 |
| GET | `/products/{id}` | Detail satu produk | 200 |
| POST | `/products` | Tambah produk (stok awal 0) | 201 + header `Location` |
| PUT | `/products/{id}` | Ubah data produk | 200 |
| DELETE | `/products/{id}` | Hapus produk | 204 |
| GET | `/products/{id}/movements` | Riwayat pergerakan stok | 200 |
| POST | `/products/{id}/movements` | Catat barang masuk/keluar | 201 |

### Contoh

```bash
# Daftar produk
curl "http://localhost:8080/api/products?q=kabel&page=0&size=5"

# Tambah produk
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -d '{"sku":"KBL-003","name":"Kabel HDMI 3m","category":"Jaringan","minStock":5}'

# Catat barang masuk
curl -X POST http://localhost:8080/api/products/1/movements \
  -H "Content-Type: application/json" \
  -d '{"type":"IN","quantity":20,"note":"Restock bulanan"}'
```

### Format error

Semua error memakai satu bentuk yang sama, jadi frontend cukup menangani satu struktur:

```json
{
  "status": 400,
  "message": "Periksa kembali data yang dikirim",
  "fieldErrors": { "sku": "SKU wajib diisi" },
  "timestamp": "2026-07-28T09:12:44Z"
}
```

| Status | Dipakai saat |
|---|---|
| 400 | Body gagal validasi (`fieldErrors` terisi per kolom) |
| 404 | Produk tidak ditemukan |
| 409 | Aturan bisnis dilanggar: SKU duplikat, atau stok tidak cukup |
| 500 | Kesalahan tak terduga (detail teknis hanya masuk log server) |

---

## Keputusan desain

**Stok tidak bisa diedit langsung.** Form produk tidak punya kolom stok. Angka stok
hanya berubah lewat endpoint movements, dan tiap transaksi menyimpan `balanceAfter`.
Artinya nilai stok selalu bisa dicocokkan dengan riwayatnya.

**Update stok dan pencatatan riwayat dalam satu transaksi.** `StockMovementService.record()`
ditandai `@Transactional` — kalau penyimpanan riwayat gagal, perubahan stok ikut dibatalkan.

**Bentuk respons paginasi milik sendiri.** Struktur JSON `Page` bawaan Spring tidak stabil
antar versi, jadi kontraknya dikunci lewat `PageResponse`.

**Request lama dibatalkan.** Hook `useFetch` memakai `AbortController`, sehingga hasil
pencarian yang lambat tidak menimpa hasil ketikan terbaru.

**Kolom cari di-debounce 350 ms.** Satu request per jeda ketik, bukan per huruf.

**Penghapusan diblokir kalau stok masih ada.** Menghapus produk yang stoknya belum nol
akan meninggalkan barang fisik tanpa catatan, jadi API menolak dengan 409.

---

## Struktur

```
backend/src/main/java/com/naufal/stok/
├── controller/   # Endpoint HTTP, tidak memuat logika bisnis
├── service/      # Logika bisnis dan batas transaksi
├── repository/   # Akses data (Spring Data JPA)
├── entity/       # Model tabel
├── dto/          # Bentuk request/response — entity tidak dibocorkan ke API
├── exception/    # Exception custom + handler global
└── config/       # Konfigurasi CORS

frontend/src/
├── api/client.js       # Satu pintu untuk semua panggilan HTTP
├── hooks/              # useFetch (data/loading/error), useDebounced
├── components/         # Status muat/gagal/kosong, paginasi
└── pages/              # Daftar, form, dan detail produk
```

---

## Yang belum dikerjakan

Dicatat terbuka supaya jelas batasnya:

- **Autentikasi.** Belum ada login/JWT — semua endpoint terbuka. Langkah berikutnya:
  Spring Security + JWT, dengan peran admin gudang vs staf.
- **Migrasi skema.** Masih `ddl-auto=update`. Untuk produksi seharusnya Flyway.
- **Testing.** Belum ada unit test untuk `StockMovementService`, padahal aturan
  stok-tidak-boleh-minus adalah kandidat pertama untuk diuji.
- **Concurrency.** Dua transaksi bersamaan pada produk yang sama berpotensi race
  condition; solusinya optimistic locking (`@Version`) pada entity Product.
