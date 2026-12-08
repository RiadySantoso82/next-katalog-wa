# Dokumentasi & Rekap Terbaru Proyek: KatalogWA

## 1. Ringkasan Proyek & Stack Teknologi

* **Nama Platform:** KatalogWA — Platform Katalog Digital & Order WhatsApp berbasis SaaS untuk UMKM (Model Freemium: Paket Starter Gratis maks. 10 produk dengan watermark branding & Paket Merchant PRO Rp49.000/bln tanpa batas produk, fitur varian produk, serta bebas watermark).
* **Framework:** Next.js 16+ (App Router, TypeScript, proteksi rute via `proxy.ts`).
* **Database:** TiDB Cloud Serverless menggunakan driver `@tidbcloud/serverless` (protokol HTTPS port 443 dengan adapter kompatibel `mysql2` + dukungan transaksi).
* **Media & Aset:** ImageKit.io dengan upload langsung dari browser, penghapusan otomatis file lama saat produk/logo diganti atau dihapus, serta pembersihan file jika kuota/validasi paket gagal.
* **Payment Gateway:** iPaymu v2 (QRIS & Virtual Account) dengan reuse sesi pembayaran aktif (kurang dari 23 jam) dan webhook otomatis (`POST /api/webhook/ipaymu`).
* **UI, Tema & QR:** Tailwind CSS v4 dengan dukungan penuh Light Mode & Dark Mode (`ThemeToggle` di Landing, Login, Register, Dashboard, dan Katalog Publik, termasuk kontras form Firefox/Chrome) serta generator QR Code toko (`qrcode`).

---

## 2. Fitur Utama yang Telah Selesai Dibangun

### A. Autentikasi & Manajemen Toko (Merchant)

* **Registrasi & Login:** Pendaftaran akun + pembuatan profil toko otomatis dalam satu transaksi database, dilengkapi toggle Light/Dark Mode.
* **Pengaturan Profil & Branding Toko:** Ubah nama toko, nomor WhatsApp penerima order (normalisasi otomatis `628xxx`), tagline/deskripsi, jam operasional, alamat toko, serta upload/ganti logo toko ke ImageKit.io.
* **Kontrol Status Buka/Tutup Toko dengan Konfirmasi:** Tombol toggle **Toko Buka / Toko Tutup** di dashboard yang menampilkan dialog konfirmasi (`ConfirmStoreStatusModal`) sebelum mengubah status katalog publik secara *real-time*.
* **QR Code Katalog Siap Cetak:** Generator QR Code otomatis mengarah ke `/s/[slug]` yang dapat diunduh sebagai file PNG resolusi tinggi untuk meja kasir atau kemasan.

### B. Manajemen Produk & Monetisasi PRO

* **CRUD Produk & Stok Instan:** Tambah/edit/hapus produk, upload foto produk, serta toggle status stok (**Tersedia / Habis**) satu klik.
* **Harga Coret (Diskon Otomatis):** Input harga normal (`compare_at_price`) yang otomatis menghitung persentase diskon dan menampilkan badge diskon (`-%`) di katalog publik.
* **Varian Produk (Eksklusif Merchant PRO):** Penambahan opsi ukuran/rasa/level dengan harga berbeda per varian (disimpan sebagai JSON di TiDB dan divalidasi di server agar khusus akun PRO aktif).
* **Watermark Branding Otomatis (FREE vs PRO):** Menampilkan badge *"Dibuat gratis dengan **KatalogWA**"* di footer katalog publik untuk toko paket **FREE** sebagai mesin akuisisi organik, dan otomatis hilang ketika toko berstatus **PRO** aktif.
* **Langganan PRO Otomatis via iPaymu:** Checkout pembayaran langganan 30 hari dengan aktivasi dan perpanjangan masa aktif otomatis melalui callback webhook.

### C. Katalog Publik & Checkout WhatsApp (`/s/[slug]`)

* **Tampilan Mobile-First & Pencarian:** Menampilkan logo, status buka/tutup toko, jam operasional, alamat, kolom pencarian produk instan, harga coret, serta pemilih varian produk langsung pada kartu produk.
* **Keranjang Multi-Varian:** Mendukung pemesanan produk yang sama dengan varian berbeda sebagai item terpisah (`productId::variantName`).
* **Form Identitas & Pengiriman Terstruktur:** Pembeli memilih tipe pesanan (**Kirim / Delivery** dengan input alamat wajib, atau **Ambil di Toko / Pickup** yang menampilkan alamat toko), rencana pembayaran (**Transfer / QRIS / COD / Di Toko**), serta catatan pesanan.
* **Auto-Save Profil Pembeli:** Menyimpan nama, tipe order, alamat, dan metode pembayaran terakhir di `localStorage` browser pembeli untuk mempercepat transaksi berikutnya.

---

## 3. Struktur File Utama Proyek (Modular)

| Jalur File | Fungsi Utama |
| --- | --- |
| `proxy.ts` | Proteksi rute `/dashboard/:path*` menggunakan verifikasi JWT (`jose`) via cookie `katalog_session`. |
| `lib/db.ts` | Koneksi HTTPS ke TiDB Cloud Serverless beserta normalisasi hasil query dan transaksi. |
| `lib/auth.ts` | Pembuatan dan pembacaan sesi JWT pengguna (`getSession()`). |
| `lib/ipaymu.ts` | Integrasi signature & pembuatan sesi pembayaran iPaymu v2. |
| `components/ThemeToggle.tsx` | Pengalih tema Light / Dark Mode tersinkronisasi dengan `localStorage`. |
| `components/StoreQrModal.tsx` | Modal generator & unduh PNG QR Code katalog toko. |
| `components/StoreSettingsModal.tsx` | Modal pengaturan profil toko, jam operasional, alamat, dan upload logo. |
| `components/ConfirmStoreStatusModal.tsx` | Dialog konfirmasi sebelum membuka atau menutup toko sementara. |
| `app/page.tsx` | Landing page konversi (Hero + Mockup HP, Cara Kerja, Fitur, Tabel Harga Gratis vs PRO). |
| `app/login/page.tsx` & `app/register/page.tsx` | Halaman masuk dan pendaftaran toko dengan dukungan Light/Dark Mode. |
| `app/dashboard/page.tsx` | Server component pemuat data toko & produk untuk dashboard merchant. |
| `app/dashboard/DashboardClient.tsx` | Orkestrator utama dashboard merchant (dipecah menjadi `DashboardHeader.tsx`, `StoreOverviewCards.tsx`, `AddProductForm.tsx`, `ProductList.tsx`, dan `types.ts`). |
| `app/s/[slug]/page.tsx` | Server component & SEO metadata dinamis untuk halaman katalog publik toko (termasuk pengecekan status PRO untuk watermark). |
| `app/s/[slug]/CatalogClient.tsx` | Orkestrator katalog publik (dipecah menjadi `CatalogHeader.tsx`, `ProductGrid.tsx`, `FloatingCartBar.tsx`, `CheckoutModal.tsx`, dan `types.ts`, dilengkapi footer watermark untuk akun FREE). |
| `app/api/auth/*` | Endpoint `POST /api/auth/register`, `POST /api/auth/login`, dan `POST /api/auth/logout`. |
| `app/api/store/route.ts` | Endpoint `PATCH` (toggle status buka/tutup toko) dan `PUT` (update profil & logo toko). |
| `app/api/products/route.ts` | CRUD Produk (`POST`, `PUT`, `PATCH` stok, `DELETE` + hapus file ImageKit), harga coret, validasi varian PRO, dan kuota 10 produk FREE. |
| `app/api/categories/route.ts` | CRUD Kategori produk (`GET`, `POST`, `DELETE`). |
| `app/api/imagekit/auth/route.ts` | Generator token otentikasi upload langsung dari browser ke ImageKit.io. |
| `app/api/subscription/checkout/route.ts` | Pembuatan sesi checkout PRO ke iPaymu dengan pengecekan transaksi `PENDING` aktif (< 23 jam). |
| `app/api/webhook/ipaymu/route.ts` | Penerima callback pelunasan iPaymu yang mengaktifkan & memperpanjang masa aktif PRO. |

---

## 4. Skema Database Terbaru (TiDB Cloud)

1. **`users`**: `id`, `name`, `email`, `password_hash`, `created_at`
2. **`stores`**: `id`, `user_id`, `name`, `slug`, `whatsapp_number`, `description`, `logo_url`, `logo_file_id`, `address`, `opening_hours`, `is_open`, `plan_type` (`FREE`/`PRO`), `plan_expires_at`, `is_active`, `created_at`
3. **`categories`**: `id`, `store_id`, `name`, `sort_order`
4. **`products`**: `id`, `store_id`, `category_id`, `name`, `description`, `price`, `compare_at_price`, `variants` (`JSON`), `image_url`, `image_file_id`, `is_available`, `sort_order`, `created_at`
5. **`subscription_transactions`**: `id`, `store_id`, `merchant_order_id`, `gateway_reference`, `payment_url`, `plan_duration_days`, `amount`, `status` (`PENDING`/`PAID`/`EXPIRED`), `paid_at`, `created_at`

---

## 5. Checklist Sebelum Go-Live (Produksi)

1. **Verifikasi Skema TiDB Cloud:** Pastikan kolom tambahan pada tabel `stores` (`logo_url`, `logo_file_id`, `address`, `opening_hours`, `is_open`) dan tabel `products` (`compare_at_price`, `variants`) sudah dieksekusi di database produksi.
2. **Environment Variables di Vercel:**
* **Config:** `NEXT_PUBLIC_APP_URL` (domain produksi utama), `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY`, `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`.
* **Sensitive:** `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `IMAGEKIT_PRIVATE_KEY`, `IPAYMU_VA`, `IPAYMU_API_KEY`, `IPAYMU_BASE_URL`.


3. **Keamanan & Akses Webhook:** Pastikan **Vercel Deployment Protection (Vercel Authentication)** berstatus **Disabled** pada domain produksi agar server iPaymu dapat mengakses `POST /api/webhook/ipaymu` tanpa terblokir HTTP `401`.
4. **Peralihan ke Pembayaran Live iPaymu:** Ganti `IPAYMU_VA`, `IPAYMU_API_KEY`, dan `IPAYMU_BASE_URL` (`[https://my.ipaymu.com/api/v2](https://my.ipaymu.com/api/v2)`) dari kredensial Sandbox ke kredensial Produksi di Vercel lalu lakukan **Redeploy**.