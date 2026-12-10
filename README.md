# DapurMama (MiniShop — Product Catalog & Cart)

Implementasi studi kasus **MiniShop — Product Catalog & Cart** dalam konteks nyata **toko kue UMKM "DapurMama"**. Dibangun dengan pendekatan **Spec-Driven Development** ([docs/SPEC.md](docs/SPEC.md)) serta dokumentasi kolaborasi AI di [AI_USAGE.md](AI_USAGE.md).

---

## 1. Overview Singkat Aplikasi

- **Katalog Toko Kue (`/`) — Hybrid SSR + SPA**:
  - Data awal dirender langsung dari server (Next.js Server Component) agar load awal instan, lalu pencarian nama (*debounced*), filter kategori, sort, modal detail, dan inline quantity stepper berjalan mulus sebagai SPA.
- **Keranjang & Riwayat Pesanan (`/pesanan`)**:
  - Drawer keranjang persisten di `localStorage` dengan kalkulasi otomatis, validasi batas stok (`INV-1`, `INV-5`), dan checkout atomik ke database (SQLite WAL + batch `OrderItem::insert()`).
  - Setiap pesanan tamu otomatis tersimpan di riwayat lokal (`/pesanan`) lengkap dengan fitur **Pesan Lagi**.
- **Profile Role Switcher & Kelola Toko (`/admin`)**:
  - Secara default aplikasi terbuka dalam mode **Pelanggan**. Untuk menguji fitur **Admin** (CRUD Produk & Daftar Pesanan), klik tombol **`Pelanggan ▾`** di pojok kanan atas lalu pilih **Admin** (otomatis diarahkan ke halaman Kelola Produk). Sebaliknya, dari mode Admin tersedia tombol **Ubah ke Pelanggan** untuk kembali memesan di katalog.
  - Pada tampilan mobile, navigasi utama (`Menu`, `Keranjang`, `Pesanan`) tampil sebagai *floating pill* di bagian bawah agar katalog kue langsung terlihat seperti aplikasi pesan makanan.

---

## 2. Tech Stack & Alasan Pemilihan

| Layer | Teknologi | Alasan Singkat Pemilihan |
| :--- | :--- | :--- |
| **Frontend** | **Next.js (App Router) + TypeScript + Tailwind CSS** | Routing modular (`/` dan `/admin`), type-safety antara payload API dan UI, serta styling responsif tema *Warm Artisan Bakery*. |
| **Cart & State** | **React Context + Pure Logic (`cartLogic.ts`) + `localStorage`** | Ringan tanpa library state eksternal; memisahkan logic murni agar mudah diuji dengan `node --test` serta menjaga keranjang tetap tersimpan saat refresh. |
| **Backend** | **Laravel (REST API)** | Menyediakan validasi `FormRequest`, Eloquent ORM, migration/seeder, dan `DB::transaction` + `lockForUpdate()` untuk mencegah oversell saat checkout. |
| **Database** | **SQLite** (kompatibel PostgreSQL/MySQL) | Zero-configuration bagi reviewer lokal, tetap memakai standar SQL agar mudah dipindah ke PostgreSQL saat scale-up. |

---

## 3. Cara Menjalankan Project Lokal & Deploy

### Opsi A — Lokal (PHP & Node.js)

**Prasyarat:** PHP >= 8.3, Composer, Node.js >= 20, npm.

1. **Backend (Laravel):**
   ```bash
   cd backend
   cp .env.example .env
   composer install
   php artisan key:generate
   touch database/database.sqlite   # Windows PowerShell: New-Item database\database.sqlite -ItemType File
   php artisan migrate --seed
   php artisan serve
   ```
2. **Frontend (Next.js):**
   ```bash
   cd frontend
   cp .env.example .env.local
   npm install
   npm run dev
   ```
   Buka `http://localhost:3000` (Katalog) dan `http://localhost:3000/admin` (Kelola Toko).

### Opsi B — Docker Compose (1 Perintah)
```bash
docker compose up --build
```
- Frontend: `http://localhost:3000` · Backend API: `http://localhost:8000/api`

### Menjalankan Automated Tests
```bash
# Backend (Laravel Feature Tests)
cd backend && php artisan test

# Frontend (Pure Cart Logic Unit Tests + Lint/Build)
cd frontend && npm test && npm run lint && npm run build
```

### Panduan Deploy (Deployment Ready)
- **Backend → Render / Railway**: Gunakan [render.yaml](render.yaml) (Docker runtime di `backend/`). Setelah URL backend aktif, isi env `CORS_ALLOWED_ORIGINS` dengan domain frontend Vercel Anda.
- **Frontend → Vercel**: Import folder `frontend/` sebagai root directory di Vercel dan set environment variable `NEXT_PUBLIC_API_URL=https://<domain-backend>/api`.

---

## 4. Daftar Endpoint API

Base URL lokal: `http://localhost:8000/api`

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check status API |
| `GET` | `/products` | List kue (query opsional: `search`, `category`, `sort`) |
| `GET` | `/categories` | List kategori unik |
| `GET` | `/products/{id}` | Detail 1 produk kue |
| `POST` | `/products` | Tambah produk baru (Admin) |
| `PUT` | `/products/{id}` | Update data produk (Admin) |
| `DELETE` | `/products/{id}` | Hapus produk (Admin) |
| `GET` | `/orders` | List seluruh pesanan beserta item (Admin) |
| `GET` | `/orders/{id}` | Detail pesanan beserta item |
| `POST` | `/orders` | Checkout cart → simpan order & kurangi stok atomik |

### Contoh Request & Response Singkat

#### `GET /api/products?search=nastar&category=Kue%20Kering`
```json
{
  "data": [
    {
      "id": 1,
      "name": "Nastar Wisjman Premium (500g)",
      "description": "Kue nastar klasik dengan mentega Wisjman asli dan isian selai nanas madu panggang.",
      "price": 135000,
      "category": "Kue Kering",
      "stock": 14,
      "image_url": "https://images.unsplash.com/..."
    }
  ],
  "meta": {
    "total": 1,
    "categories": ["Cake & Brownies", "Cookies", "Hampers", "Kue Kering"]
  }
}
```

#### `POST /api/orders` (Checkout)
**Request:**
```json
{
  "customer_name": "Ibu Ratna Dewi",
  "customer_email": "ratna@example.com",
  "notes": "Tolong sertakan kartu ucapan: Selamat Ulang Tahun!",
  "items": [
    { "product_id": 1, "quantity": 2 }
  ]
}
```
**Response (`201 Created`):**
```json
{
  "message": "Order placed successfully",
  "data": {
    "id": 3,
    "order_number": "ORD-20261210-K8M2P1",
    "customer_name": "Ibu Ratna Dewi",
    "total_items": 2,
    "total_amount": 270000,
    "status": "completed",
    "items": [
      {
        "id": 5,
        "product_id": 1,
        "product_name": "Nastar Wisjman Premium (500g)",
        "unit_price": 135000,
        "quantity": 2,
        "subtotal": 270000
      }
    ]
  }
}
```
Jika stok tidak cukup, backend mengembalikan **`422 Unprocessable Entity`** dan me-rollback transaksi sehingga stok tidak berubah.

---

## 5. Known Limitations

1. **Belum Ada Autentikasi Admin:** Rute `/admin` dan endpoint mutasi produk belum diproteksi login/RBAC agar reviewer bisa menguji seluruh alur secara langsung.
2. **Gambar Berbasis URL Eksternal:** Belum menyertakan upload gambar lokal ke object storage (S3/MinIO); masih memakai URL foto (dengan fallback ikon bakery bila URL gagal dimuat).
3. **Tanpa Pagination Server-Side:** Seluruh produk dan pesanan dikembalikan sekaligus; perlu pagination bila katalog tumbuh ratusan item.
4. **SQLite pada Deployment Ephemeral:** Pada free-tier cloud container tanpa persistent disk, file SQLite dapat ter-reset saat redeploy; untuk produksi disarankan menghubungkan PostgreSQL.
