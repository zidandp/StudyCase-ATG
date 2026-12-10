# Product & Engineering Spec — DapurMama (MiniShop)

> Single source of truth sebelum implementasi dan dasar verifikasi *Definition of Done (DoD)*.

## 1. Konteks Bisnis & Gaya Visual
- **Nama Brand**: **DapurMama** (implementasi study case *MiniShop — Product Catalog & Cart* dalam konteks toko kue UMKM).
- **Bahasa UI**: Full Bahasa Indonesia.
- **Gaya Visual**: **Warm Artisan Bakery**
  - Canvas: `#FDF8F3` (Warm Cream)
  - Surface / Card: `#FFFDF9` (Soft Biscuit) · Border: `#EBDCD0`
  - Teks Utama: `#2C1810` (Espresso) · Teks Sekunder: `#6B4F43` (Roasted Walnut)
  - Aksen Utama: `#C25E28` (Caramel Terracotta, hover `#A44B1D`)
  - Badge Stok: Tersedia (`#2F6F4E` / `#EBF5EF`), Menipis `<= 5` (`#B45309` / `#FEF3C7`), Habis `0` (`#BE123C` / `#FFE4E6`)
  - Tipografi: `Fraunces` (display/brand) + `Plus Jakarta Sans` (harga, form, tabel Admin)

---

## 2. Business Invariants (Critical Rules)

| ID | Aturan Kritis | Penegakan |
| :--- | :--- | :--- |
| **`INV-1`** | **Anti-Oversell**: Quantity di cart & checkout tidak boleh melebihi `product.stock` yang tersedia. | Client (`cartLogic.ts`) membatasi `qty <= stock`; Backend (`OrderController@store`) mengunci baris produk via `DB::transaction` + `lockForUpdate()` dan me-rollback dengan HTTP `422` bila stok kurang. |
| **`INV-2`** | **Agregasi Item Duplikat**: Payload checkout yang mengirim `product_id` sama lebih dari sekali harus digabung jumlahnya sebelum validasi stok. | `OrderController@store` menjumlahkan qty per `product_id` terlebih dahulu sebelum query stok. |
| **`INV-3`** | **Server-Side Pricing**: Harga satuan, subtotal item, `total_items`, dan `total_amount` wajib dihitung di server dari DB (abaikan kalkulasi harga dari client). | `OrderController@store` membaca `price` langsung dari tabel `products`. |
| **`INV-4`** | **Integritas Histori Kue Musiman**: Menghapus produk di Admin tidak boleh merusak histori pesanan lama. | `order_items.product_id` memakai `nullOnDelete()` + menyimpan snapshot `product_name`, `product_image_url`, `unit_price`. |
| **`INV-5`** | **Cart Persisten & Sinkron Stok**: Keranjang tersimpan di `localStorage` (`dapurmama_cart_v1`) tanpa SSR hydration error dan otomatis tersinkron saat stok berubah. | `useSyncExternalStore` di `CartContext.tsx` + `reconcileCartWithProducts()` di `cartLogic.ts`. |

---

## 3. API Contract

| Method | Endpoint | Tujuan |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check status server |
| `GET` | `/api/products` | List produk (query opsional: `search`, `category`, `sort`) |
| `GET` | `/api/categories` | Daftar kategori unik |
| `GET` | `/api/products/{id}` | Detail 1 produk |
| `POST` | `/api/products` | Tambah produk baru (Admin) |
| `PUT` | `/api/products/{id}` | Update data produk (Admin) |
| `DELETE` | `/api/products/{id}` | Hapus produk (Admin) |
| `GET` | `/api/orders` | List seluruh pesanan beserta item (Admin) |
| `GET` | `/api/orders/{id}` | Detail 1 pesanan beserta item |
| `POST` | `/api/orders` | Checkout cart → buat order & kurangi stok secara atomik |

---

## 4. Definition of Done (DoD)
- [ ] Katalog produk menampilkan 10 kue UMKM lintas 4 kategori (`Kue Kering`, `Cookies`, `Cake & Brownies`, `Hampers`), termasuk 1 produk stok menipis (`2`) dan 1 produk stok habis (`0`).
- [ ] Search nama kue, filter kategori, sort, dan modal detail produk berfungsi responsif di desktop maupun mobile.
- [ ] Cart persisten di `localStorage`, menghitung subtotal & grand total otomatis, serta memblokir input melebihi stok (`INV-1`, `INV-5`).
- [ ] Checkout menyimpan `orders` & `order_items`, mengurangi stok di DB (`INV-1`–`INV-4`), dan menampilkan konfirmasi **"Pesanan Berhasil!"**.
- [ ] Halaman `/admin` menyediakan CRUD produk + daftar pesanan & detail pesanan.
- [ ] `php artisan test` lulus 100%, frontend `npm test` (unit test `cartLogic`), `tsc`, `eslint`, dan `next build` lulus tanpa error.
- [ ] Siap deploy (`docker-compose.yml`, `render.yaml`, `README.md`, `AI_USAGE.md`) dengan histori Git rapi per fase.
