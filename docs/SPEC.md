# Product & Engineering Spec — DapurMama (MiniShop)

> Single source of truth sebelum implementasi dan dasar verifikasi *Definition of Done (DoD)*.

## 1. Konteks Bisnis & Gaya Visual
- **Nama Brand**: **DapurMama** (implementasi study case *MiniShop — Product Catalog & Cart* dalam konteks toko kue UMKM).
- **Bahasa UI**: Full Bahasa Indonesia.
- **Gaya Visual**: **Editorial Artisan Bakehouse**
  - Canvas: Warm Linen `#FAF5EE`
  - Surface / Card: Crisp Porcelain `#FFFFFF` · Soft Surface: `#F4ECE2` · Border: `#E7DDD2`
  - Teks Utama: Deep Espresso `#241610` · Teks Sekunder: Roasted Cocoa `#6E5649`
  - Aksen Utama: Burnt Terracotta `#B85024` (hover `#983E18`)
  - Badge Stok: Sage `#2D6A4F` (`#EBF5EF`), Honey `#A16207` (`#FEF7E0`), Rose `#B91C1C` (`#FEECEB`)
  - Tipografi: `Fraunces` (display/brand) + `Plus Jakarta Sans` (harga `tabular-nums`, form, tabel Admin)

---

## 2. Arsitektur Hybrid SSR + SPA & Performa
- **Hybrid Next.js App Router**:
  - `/` ([page.tsx](file:///c:/Users/Zi/Downloads/Lamaran%20dan%20CPNS/Perusahaan/ATG/frontend/src/app/page.tsx)) dan `/admin` ([admin/page.tsx](file:///c:/Users/Zi/Downloads/Lamaran%20dan%20CPNS/Perusahaan/ATG/frontend/src/app/admin/page.tsx)) dirender **SSR (`force-dynamic`)** agar konten awal tampil instan tanpa blank loading skeleton, lalu **SPA interaktif** mengambil alih filter, pencarian, keranjang, dan mutasi.
- **Role Switcher & Riwayat Tamu**:
  - Menu profil di Navbar memungkinkan beralih peran antara **Pelanggan** dan **Admin Toko** (`dapurmama_role_v1`).
  - Halaman `/pesanan` menyimpan dan menampilkan riwayat pesanan tamu secara lokal di `localStorage` (`dapurmama_customer_orders_v1`) lengkap dengan fitur **Pesan Lagi**.
- **Optimasi Backend Checkout**:
  - SQLite `PRAGMA journal_mode=WAL`, `synchronous=NORMAL`, `busy_timeout=5000`, batch `OrderItem::insert()`, dan CORS preflight cache (`max_age: 86400`).

---

## 3. Business Invariants (Critical Rules)

| ID | Aturan Kritis | Penegakan |
| :--- | :--- | :--- |
| **`INV-1`** | **Anti-Oversell**: Quantity di cart & checkout tidak boleh melebihi `product.stock` yang tersedia. | Client (`cartLogic.ts`) membatasi `qty <= stock`; Backend (`OrderController@store`) mengunci baris produk via `DB::transaction` + `lockForUpdate()` dan me-rollback dengan HTTP `422` bila stok kurang. |
| **`INV-2`** | **Agregasi Item Duplikat**: Payload checkout yang mengirim `product_id` sama lebih dari sekali harus digabung jumlahnya sebelum validasi stok. | `OrderController@store` menjumlahkan qty per `product_id` terlebih dahulu sebelum query stok. |
| **`INV-3`** | **Server-Side Pricing**: Harga satuan, subtotal item, `total_items`, dan `total_amount` wajib dihitung di server dari DB (abaikan kalkulasi harga dari client). | `OrderController@store` membaca `price` langsung dari tabel `products`. |
| **`INV-4`** | **Integritas Histori Kue Musiman**: Menghapus produk di Admin tidak boleh merusak histori pesanan lama. | `order_items.product_id` memakai `nullOnDelete()` + menyimpan snapshot `product_name`, `product_image_url`, `unit_price`. |
| **`INV-5`** | **Cart Persisten & Sinkron Stok**: Keranjang tersimpan di `localStorage` (`dapurmama_cart_v1`) tanpa SSR hydration error dan otomatis tersinkron saat stok berubah. | `useSyncExternalStore` di `CartContext.tsx` + `reconcileCartWithProducts()` di `cartLogic.ts`. |

---

## 4. Definition of Done (DoD)
- [x] Katalog produk menampilkan 10 kue UMKM lintas 4 kategori, termasuk stok menipis (`2`) dan stok habis (`0`).
- [x] Halaman `/` dan `/admin` memakai Hybrid SSR + SPA; profil switcher `Pelanggan` / `Admin Toko` dan halaman `/pesanan` (riwayat pesanan lokal + *Pesan Lagi*) berfungsi responsif desktop & mobile.
- [x] Checkout menyimpan `orders` & batch `order_items`, mengurangi stok di DB (`INV-1`–`INV-4`), dan menyimpan ringkasan ke riwayat tamu.
- [x] `php artisan test`, `npm test`, `tsc`, `eslint`, dan `next build` lulus tanpa error.
