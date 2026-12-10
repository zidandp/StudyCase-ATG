# Dokumentasi Penggunaan AI (`AI_USAGE.md`)

## 1. AI Coding Tools yang Digunakan
- **Google Antigravity (Gemini)** — digunakan sebagai AI *pair-programmer* dalam alur **Spec-Driven Development** (diskusi konteks & risiko → penguncian Spec & *Definition of Done* → eksekusi terpandu → verifikasi oleh developer).

---

## 2. SOP Pembagian Kerja: Human vs AI (Spec-Driven Vibe Coding)

Dalam pengerjaan **DapurMama (MiniShop)**, tugas repetitif didelegasikan ke AI untuk kecepatan, sedangkan **keputusan produk, business invariants, dan validasi kritis** tetap dipegang dan diverifikasi oleh developer:

| Area Pekerjaan | Pemilik Utama | Cara Kerja di Project Ini |
| :--- | :--- | :--- |
| **Konteks Domain, Visual Tokens, & Business Invariants** | **Human** (diskusi bersama AI) | Menentukan konteks toko kue UMKM *DapurMama*, palet *Warm Artisan Bakery*, serta 5 aturan kritis (`INV-1`–`INV-5`) di [docs/SPEC.md](docs/SPEC.md) sebelum menulis kode. |
| **Boilerplate & Repetitive Tasks** | **AI** (review ringan human) | Scaffolding Laravel/Next.js, migration, FormRequest, seeder awal, dan komponen UI standar mengikuti Design Tokens di Spec. |
| **Critical Logic** (checkout atomik, anti-oversell, kalkulasi harga & sinkronisasi cart) | **Human menentukan Spec & Test Cases → AI implementasi** | Developer menuntut pemisahan pure logic (`cartLogic.ts`), locking transaksi DB, dan skenario edge case agar bisa diaudit dan diuji otomatis. |

---

## 3. Contoh Prompt untuk Bagian Krusial (Spec-Driven)

### Contoh 1 — Transactional Checkout & Anti-Oversell (`INV-1` s/d `INV-4`)
**Prompt yang digunakan:**
> *"Berdasarkan `INV-1` s/d `INV-4` di `docs/SPEC.md`, implementasikan `OrderController@store` di Laravel dengan `StoreOrderRequest`. Gabungkan quantity lebih dulu jika payload mengandung `product_id` duplikat (`INV-2`). Bungkus checkout dalam `DB::transaction` dengan `lockForUpdate()` pada query produk urut `id`. Hitung seluruh harga/subtotal di server dari tabel `products` (`INV-3`). Jika ada 1 item yang stoknya kurang, batalkan seluruh transaksi dengan HTTP `422` (`INV-1`). Simpan snapshot nama/harga/gambar ke `order_items` (`INV-4`) dan decrement stok."*

**Mengapa efektif:** Prompt mengunci *invariants* yang tidak boleh ditawar (urutan lock, agregasi duplikat, server-side pricing, dan atomisitas rollback) sehingga hasilnya langsung lulus 4 skenario uji di `OrderCheckoutApiTest.php`.

---

### Contoh 2 — Pure Cart Logic, Persistensi `localStorage`, & Sinkronisasi Stok (`INV-1` & `INV-5`)
**Prompt yang digunakan:**
> *"Ekstrak seluruh logic keranjang belanja ke fungsi murni tanpa dependensi React di `frontend/src/lib/cartLogic.ts` (`addItemToCart`, `updateCartItemQty`, `removeCartItem`, `calculateCartTotals`, `reconcileCartWithProducts`). Pastikan penambahan atau update quantity menolak jika melebihi `product.stock` (`INV-1`), dan `reconcileCartWithProducts` otomatis men-clamp quantity atau menghapus item yang stoknya menjadi 0 saat katalog di-refresh (`INV-5`). Sertakan unit test dengan `node:test`."*

**Mengapa efektif:** Memisahkan logic murni dari komponen UI memungkinkan verifikasi instan lewat `npm test` (`5/5` pass) tanpa perlu setup test runner browser yang berat.

---

## 4. Catatan Validasi & Temuan Nyata oleh Developer
1. **Lint React 19 (`set-state-in-effect`) & Hydration:** Review awal menangkap warning/error SSR hydration & `react-hooks/set-state-in-effect` saat membaca `localStorage` di `useEffect`. Solusinya diganti ke `useSyncExternalStore` agar sinkron dan bersih dari warning.
2. **Responsivitas Modal di Layar Kecil:** Saat inspeksi screenshot modal detail produk pada viewport sempit (`< 640px`), rasio gambar `aspect-square` mendorong tombol *Tambah ke Keranjang* keluar viewport; rasio diubah menjadi `aspect-[16/10] sm:aspect-[4/3]` dengan `max-h-[90vh] overflow-y-auto`.
3. **Verifikasi Aset Foto Kue:** Seluruh 10 URL gambar kue pada `ProductSeeder.php` dicek langsung status HTTP `200` (`image/jpeg`) sebelum dimasukkan ke seeder, ditambah fallback ikon kue di `ProductImage.tsx`.
