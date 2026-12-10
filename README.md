# Dokumentasi & Rekap Terbaru Proyek: **KatalogWA**

## 1. Ringkasan Proyek & Stack Teknologi

* **Nama Platform:** **KatalogWA** — Platform Katalog Digital & Order WhatsApp berbasis SaaS untuk UMKM.
* **Model Bisnis (Freemium):**
* **Paket Starter Gratis (Rp 0):** Maksimal 10 produk aktif, link katalog & QR Code siap cetak, checkout WhatsApp (Delivery/Pickup), harga coret, kontrol status buka/tutup toko, upload QRIS & info rekening toko, serta menampilkan badge watermark branding KatalogWA.
* **Paket Merchant PRO (Rp 49.000/bulan):** Upload produk tanpa batas (*unlimited*), varian produk multi-harga (ukuran/rasa/level), bebas watermark branding (*white-label* penuh), serta aktivasi otomatis via iPaymu dengan bukti pembayaran digital ke email.


* **Framework & Runtime:** Next.js 16+ (App Router, TypeScript, proteksi rute via `proxy.ts`).
* **Database:** TiDB Cloud Serverless menggunakan driver `@tidbcloud/serverless` (protokol HTTPS port 443 dengan adapter kompatibel `mysql2` + dukungan transaksi).
* **Autentikasi:** Custom JWT Session (`jose` via cookie `katalog_session`) yang mendukung login/registrasi email-password serta **Google OAuth 2.0** (`GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`).
* **Media & Aset:** ImageKit.io dengan upload langsung dari browser, pembatasan ukuran file foto produk dan QRIS yang fleksibel via `.env` (divalidasi di client maupun server), penghapusan otomatis file lama saat logo/QRIS/produk diganti atau dihapus, serta pembersihan file yatim (*orphan file cleanup*).
* **Email Transaksional:** Resend SDK (`resend`) dengan subdomain khusus `notif.katalog-wa.my.id` (`FROM_EMAIL` dapat dikonfigurasi via `.env`) serta arsitektur template modular (`lib/email/*`).
* **Payment Gateway & Pembayaran Transaksi:**
* **Langganan Merchant PRO (Platform):** iPaymu v2 (QRIS & Virtual Account) dengan *reuse* sesi pembayaran aktif (< 23 jam), webhook otomatis (`POST /api/webhook/ipaymu`), dan pengiriman nota digital otomatis via Resend.
* **Pembayaran Pelanggan ke Merchant (Plan B — Direct Merchant):** Merchant mengunggah gambar QRIS pribadi/toko dan info rekening bank di pengaturan toko. Pembayaran langsung masuk ke rekening merchant tanpa melalui penampungan dana platform (0% potongan komisi).


* **UI, Tema & Branding:** Tailwind CSS v4 dengan dukungan penuh Light Mode & Dark Mode (`ThemeToggle` tersinkronisasi `localStorage`), favicon multi-resolusi `.webp` (`64x64` & `128x128`), Open Graph (`og:image` statis di `<head>` untuk pratinjau link WhatsApp), serta generator QR Code toko (`qrcode`).

---

## 2. Fitur Utama yang Telah Selesai Dibangun

### A. Landing Page Konversi, SEO & Halaman Kepatuhan Legal (`/`)

* **Struktur Modular (`components/landing/*`):** Dipecah dari `app/page.tsx` menjadi 6 sub-komponen bersih (`LandingNavbar`, `HeroSection`, `HowItWorksSection`, `FeaturesSection`, `PricingSection`, `LandingFooter`) lengkap dengan mockup ponsel interaktif dan tabel perbandingan Paket Gratis vs PRO.
* **Halaman Legal & Kepatuhan Verifikasi Payment Gateway:**
* Tersedia halaman **Syarat & Ketentuan** (`/syarat-ketentuan`), **Kebijakan Refund** (`/kebijakan-refund`), **FAQ** (`/faq`), dan **Hubungi Kami** (`/kontak`) dengan tata letak seragam (`LegalPageLayout.tsx`).
* Identitas situs (`SITE_INFO` di `lib/site-info.ts`) membaca langsung dari `.env` (`NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_SITE_LEGAL_ENTITY`, `NEXT_PUBLIC_SITE_EMAIL`, `NEXT_PUBLIC_SITE_PHONE_DISPLAY`, `NEXT_PUBLIC_SITE_WHATSAPP`, `NEXT_PUBLIC_SITE_ADDRESS`, `NEXT_PUBLIC_SITE_OPERATIONAL_HOURS`).


* **Branding Browser & Pratinjau Tautan Sosial:**
* Favicon ringan berformat WebP (`public/icon-64.webp` dan `public/icon-128.webp`) terdaftar di `metadata.icons`.
* Meta tag Open Graph (`og:title`, `og:description`, `og:image`, `og:image:secure_url`) ditempatkan eksplisit di `<head>` pada `app/layout.tsx` dengan aset `public/og-image.png` (< 300 KB) agar pratinjau link muncul lengkap saat dibagikan di WhatsApp.



### B. Autentikasi, Google OAuth, Pemulihan Akun & Manajemen Toko

* **Registrasi, Login & Google OAuth 2.0:**
* Pendaftaran akun + pembuatan profil toko otomatis dalam satu transaksi database.
* Integrasi login/daftar sekali klik menggunakan akun Google (`/api/auth/google` & `/api/auth/google/callback`). Akun pendaftar baru via Google otomatis dibuatkan profil toko dan diarahkan melengkapi nomor WhatsApp penerima order melalui banner pengingat di dashboard.


* **Lupa & Reset Password (`forgot-password` & `reset-password`):**
* Tautan *"Lupa password?"* terintegrasi di halaman login.
* Token keamanan acak 32-byte yang disimpan sebagai hash SHA-256 di tabel `password_resets` dengan masa berlaku **1 jam** (sekali pakai) serta perlindungan anti-*email enumeration*.
* **Anti-Spam Rate Limit & Countdown Timer:** Pembatasan jeda pengiriman ulang di sisi server (HTTP `429`) dan hitung mundur UI yang dapat diatur melalui `NEXT_PUBLIC_PASSWORD_RESET_COOLDOWN`.


* **Pengaturan Profil & Pembayaran Toko (`StoreSettingsModal.tsx`):**
* Ubah nama toko, nomor WhatsApp penerima order (normalisasi otomatis `628xxx`), tagline/deskripsi, jam operasional, alamat toko, upload/ganti logo toko, serta **upload/hapus gambar QRIS toko** dan **info rekening transfer bank**.
* Batas ukuran unggah gambar QRIS toko dikontrol melalui `NEXT_PUBLIC_MAX_QRIS_IMAGE_MB` (divalidasi di client sebelum upload serta diverifikasi ulang di `PUT /api/store` via API metadata ImageKit).


* **Kontrol Status Buka/Tutup Toko dengan Konfirmasi:** Tombol toggle *Toko Buka / Toko Tutup* di dashboard dengan dialog konfirmasi (`ConfirmStoreStatusModal`) sebelum mengubah status katalog publik secara *real-time*.
* **QR Code Katalog Siap Cetak:** Generator QR Code otomatis mengarah ke `/s/[slug]` yang dapat diunduh sebagai file PNG resolusi tinggi untuk meja kasir atau kemasan.

### C. Manajemen Produk & Monetisasi PRO

* **Form Produk Dual-Mode (Tambah & Edit Terpadu) & UI Presisi (`AddProductForm.tsx`):**
* **Batas Ukuran Foto Fleksibel via `.env`:** Ukuran maksimal foto produk diatur lewat `NEXT_PUBLIC_MAX_PRODUCT_IMAGE_MB` dengan validasi di form maupun pengecekan ukuran file ImageKit di server (`POST` & `PUT /api/products`).
* **Tata Letak Responsif & Sejajar:** Area unggah foto horizontal yang ringkas dilengkapi tombol **Ganti** dan **Hapus** pratinjau foto, input *Harga Jual* dan *Harga Coret* yang selalu sejajar horizontal, serta grid input varian yang rapi.
* **Mode Edit Produk Langsung (`PUT /api/products`):** Tombol **Edit** pada setiap baris di `ProductList.tsx` mengisi form secara otomatis dengan data produk (nama, harga, harga coret, daftar varian, deskripsi, serta foto saat ini), menyorot item yang sedang diedit, menyediakan tombol **Batal**, dan otomatis membersihkan foto lama di ImageKit bila diganti atau dihapus.


* **Toggle Stok Instan & Hapus Aman:** Ubah status *Tersedia / Habis* satu klik (`PATCH`) dan hapus produk beserta file gambarnya di ImageKit (`DELETE`), sekaligus membatalkan mode edit secara otomatis jika produk yang sedang diedit dihapus.
* **Harga Coret (Diskon Otomatis):** Input harga normal (`compare_at_price`) yang otomatis menghitung persentase diskon dan menampilkan badge diskon (`-%`) di katalog publik.
* **Varian Produk (Eksklusif Merchant PRO):** Penambahan opsi ukuran/rasa/level dengan harga berbeda per varian (disimpan sebagai JSON di TiDB dan divalidasi di server baik saat `POST` maupun `PUT` agar khusus akun PRO aktif).
* **Watermark Branding Otomatis (FREE vs PRO):** Menampilkan badge *"Dibuat gratis dengan KatalogWA"* di footer katalog publik untuk paket FREE sebagai mesin akuisisi organik, dan otomatis hilang ketika berstatus PRO aktif.
* **Langganan PRO Otomatis & Struk Digital via iPaymu + Resend:** Checkout pembayaran langganan 30 hari dengan aktivasi dan perpanjangan masa aktif otomatis melalui callback webhook, diikuti pengiriman bukti pembayaran & masa berlaku PRO ke inbox merchant secara idempoten.

### D. Katalog Publik & Checkout WhatsApp (`/s/[slug]`)

* **Tampilan Mobile-First & Pencarian:** Menampilkan logo, status buka/tutup toko, jam operasional, alamat, kolom pencarian produk instan, harga coret, serta pemilih varian produk langsung pada kartu produk.
* **Keranjang Multi-Varian:** Mendukung pemesanan produk yang sama dengan varian berbeda sebagai item terpisah (`productId::variantName`).
* **Form Identitas, Pengiriman & Pembayaran Terstruktur (`CheckoutModal.tsx`):**
* Pembeli memilih tipe pesanan (**Kirim / Delivery** dengan input alamat wajib, atau **Ambil di Toko / Pickup** yang menampilkan alamat toko).
* Pembeli memilih rencana pembayaran (**Transfer**, **QRIS**, atau **COD / Di Toko**): jika memilih **QRIS** dan toko sudah mengunggah QRIS, gambar QRIS beserta tombol **"Simpan / Unduh QRIS"** langsung tampil; jika memilih **Transfer** dan toko sudah mengisi info rekening, nomor rekening langsung tampil beserta tombol **"Salin"**.


* **Auto-Save Profil Pembeli:** Menyimpan nama, tipe order, alamat, dan metode pembayaran terakhir di `localStorage` browser pembeli untuk mempercepat repeat order.

---

## 3. Struktur File Utama Proyek (Modular)

| Jalur File | Fungsi Utama |
| --- | --- |
| `proxy.ts` | Proteksi rute `/dashboard/:path*` menggunakan verifikasi JWT (`jose`) via cookie `katalog_session`. |
| `lib/db.ts` | Koneksi HTTPS ke TiDB Cloud Serverless beserta normalisasi hasil query dan transaksi. |
| `lib/auth.ts` | Pembuatan dan pembacaan sesi JWT pengguna (`getSession()`). |
| `lib/site-info.ts` | Konfigurasi identitas usaha, kontak dukungan, dan jam operasional yang dibaca dari `.env`. |
| `lib/ipaymu.ts` | Integrasi signature & pembuatan sesi pembayaran iPaymu v2 untuk langganan PRO. |
| `lib/email/*` | Modul email transaksional Resend (`client.ts`, `layout.ts`, `templates/password-reset.ts`, `templates/pro-receipt.ts`, dan barrel `index.ts`). |
| `public/icon-64.webp`, `icon-128.webp`, `og-image.png` | Aset favicon WebP multi-ukuran dan banner pratinjau tautan Open Graph WhatsApp. |
| `components/ThemeToggle.tsx` | Pengalih tema Light / Dark Mode tersinkronisasi dengan `localStorage`. |
| `components/StoreQrModal.tsx` | Modal generator & unduh PNG QR Code katalog toko. |
| `components/StoreSettingsModal.tsx` | Modal pengaturan profil toko, logo, jam operasional, alamat, upload QRIS toko (dengan batas ukuran dari `.env`), dan info rekening transfer. |
| `components/ConfirmStoreStatusModal.tsx` | Dialog konfirmasi sebelum membuka atau menutup toko sementara. |
| `components/landing/*` | Komponen modular halaman depan (`LandingNavbar.tsx`, `HeroSection.tsx`, `HowItWorksSection.tsx`, `FeaturesSection.tsx`, `PricingSection.tsx`, `LandingFooter.tsx`, `LegalPageLayout.tsx`). |
| `app/layout.tsx` | Root layout dengan tema instan tanpa kedip, favicon `.webp`, dan meta tag Open Graph statis di `<head>`. |
| `app/page.tsx` | Orkestrator Server Component landing page konversi. |
| `app/syarat-ketentuan`, `kebijakan-refund`, `faq`, `kontak` | Halaman informasi resmi & kepatuhan verifikasi payment gateway. |
| `app/login/page.tsx` & `app/register/page.tsx` | Halaman masuk & pendaftaran toko (mendukung form email/password maupun tombol **Masuk/Daftar dengan Google**). |
| `app/forgot-password/page.tsx` & `app/reset-password/page.tsx` | Halaman permintaan tautan reset password (dilengkapi countdown timer anti-spam) dan form penggantian password baru. |
| `app/dashboard/page.tsx` | Server Component pemuat data toko (termasuk `qris_url` & `bank_info`) dan produk untuk dashboard merchant. |
| `app/dashboard/DashboardClient.tsx` | Orkestrator utama dashboard merchant yang mengelola state produk, mode edit produk (`editingProduct`), banner pengingat WhatsApp pendaftar Google baru, status toko, serta modal pengaturan & QR (`DashboardHeader.tsx`, `StoreOverviewCards.tsx`, `AddProductForm.tsx`, `ProductList.tsx`, dan `types.ts`). |
| `app/dashboard/AddProductForm.tsx` | Form dual-mode (Tambah & Edit Produk) dengan validasi ukuran foto dari `.env`, upload/ganti/hapus foto, harga coret sejajar, dan pengelolaan varian PRO. |
| `app/dashboard/ProductList.tsx` | Daftar produk merchant dengan indikator item yang sedang diedit, toggle stok instan, tombol edit, dan tombol hapus. |
| `app/s/[slug]/page.tsx` | Server Component & SEO metadata dinamis untuk halaman katalog publik toko (termasuk status PRO, QRIS, dan info rekening). |
| `app/s/[slug]/CatalogClient.tsx` | Orkestrator katalog publik (dipecah menjadi `CatalogHeader.tsx`, `ProductGrid.tsx`, `FloatingCartBar.tsx`, `CheckoutModal.tsx`, dan `types.ts`). |
| `app/api/auth/*` | Endpoint `register`, `login`, `logout`, `forgot-password`, `reset-password`, serta `google` & `google/callback` untuk Google OAuth 2.0. |
| `app/api/store/route.ts` | Endpoint `PATCH` (toggle status buka/tutup toko) dan `PUT` (update profil, logo, validasi ukuran & simpan QRIS + hapus aset lama ImageKit, serta info rekening). |
| `app/api/products/route.ts` | CRUD Produk (`POST`, `PUT` edit lengkap + hapus foto lama ImageKit, `PATCH` stok, `DELETE` + hapus file ImageKit), validasi ukuran foto dari `.env`, harga coret, validasi varian PRO, dan kuota 10 produk FREE. |
| `app/api/categories/route.ts` | CRUD Kategori produk (`GET`, `POST`, `DELETE`). |
| `app/api/imagekit/auth/route.ts` | Generator token otentikasi upload langsung dari browser ke ImageKit.io. |
| `app/api/subscription/checkout/route.ts` | Pembuatan sesi checkout PRO ke iPaymu dengan pengecekan transaksi `PENDING` aktif (< 23 jam). |
| `app/api/webhook/ipaymu/route.ts` | Penerima callback pelunasan iPaymu yang mengaktifkan & memperpanjang masa aktif PRO secara idempoten serta mengirim nota digital ke email merchant. |

---

## 4. Skema Database Terbaru (TiDB Cloud)

1. **`users`**: `id`, `name`, `email`, `google_id` (`VARCHAR(100) NULL`, unique index `idx_users_google_id`), `password_hash` (`VARCHAR(255) NULL`), `created_at`
2. **`password_resets`**: `id`, `user_id`, `token_hash`, `expires_at`, `created_at`
3. **`stores`**: `id`, `user_id`, `name`, `slug`, `whatsapp_number` (`VARCHAR(30) NULL`), `description`, `logo_url`, `logo_file_id`, `qris_url`, `qris_file_id`, `bank_info`, `address`, `opening_hours`, `is_open`, `plan_type` (`FREE`/`PRO`), `plan_expires_at`, `is_active`, `created_at`
4. **`categories`**: `id`, `store_id`, `name`, `sort_order`
5. **`products`**: `id`, `store_id`, `category_id`, `name`, `description`, `price`, `compare_at_price`, `variants` (`JSON`), `image_url`, `image_file_id`, `is_available`, `sort_order`, `created_at`
6. **`subscription_transactions`**: `id`, `store_id`, `merchant_order_id`, `gateway_reference`, `payment_url`, `plan_duration_days`, `amount`, `status` (`PENDING`/`PAID`/`EXPIRED`), `paid_at`, `created_at`

---

## 5. Daftar Environment Variables (`.env` & Vercel)

### A. Konfigurasi Publik & Batasan Upload

* `NEXT_PUBLIC_APP_URL="[https://katalog-wa.my.id](https://katalog-wa.my.id)"`
* `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY` & `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`
* `NEXT_PUBLIC_PASSWORD_RESET_COOLDOWN="60"`
* `NEXT_PUBLIC_MAX_PRODUCT_IMAGE_MB="5"`
* `NEXT_PUBLIC_MAX_QRIS_IMAGE_MB="2"`

### B. Identitas Usaha & Halaman Legalitas

* `NEXT_PUBLIC_SITE_NAME="KatalogWA"`
* `NEXT_PUBLIC_SITE_LEGAL_ENTITY`
* `NEXT_PUBLIC_SITE_EMAIL`
* `NEXT_PUBLIC_SITE_PHONE_DISPLAY`
* `NEXT_PUBLIC_SITE_WHATSAPP`
* `NEXT_PUBLIC_SITE_ADDRESS`
* `NEXT_PUBLIC_SITE_OPERATIONAL_HOURS`

### C. Kredensial Server (Sensitive)

* **Database TiDB Cloud:** `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
* **Autentikasi & Google OAuth:** `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
* **ImageKit & Resend:** `IMAGEKIT_PRIVATE_KEY`, `RESEND_API_KEY`, `FROM_EMAIL`
* **Payment Gateway iPaymu:** `IPAYMU_VA`, `IPAYMU_API_KEY`, `IPAYMU_BASE_URL` (`[https://my.ipaymu.com/api/v2](https://my.ipaymu.com/api/v2)` untuk produksi)

---

## 6. Checklist Sebelum Go-Live (Produksi)

1. **Migrasi Skema TiDB Cloud Produksi:**
* Pastikan tabel `password_resets`, penyesuaian Google OAuth (`users.password_hash` nullable, `users.google_id` + `idx_users_google_id`, `stores.whatsapp_number` nullable), serta kolom tambahan pada `stores` dan `products` sudah dieksekusi di database produksi.


2. **Konfigurasi Google Cloud Console (OAuth 2.0):**
* Pastikan status OAuth Consent Screen sudah **Published** (bukan *Testing*) dan **Authorized redirect URIs** menyertakan `[https://katalog-wa.my.id/api/auth/google/callback](https://katalog-wa.my.id/api/auth/google/callback)`.


3. **Verifikasi Domain Pengirim Email (Resend):**
* Pastikan subdomain `notif.katalog-wa.my.id` berstatus **Verified** di dashboard Resend dengan record DNS DKIM & SPF aktif.


4. **Keamanan & Akses Webhook:**
* Pastikan **Vercel Deployment Protection** berstatus **Disabled** pada domain produksi agar server iPaymu dapat mengakses `POST /api/webhook/ipaymu` tanpa terblokir HTTP 401.


5. **Peralihan ke Pembayaran Live iPaymu:**
* Ganti `IPAYMU_VA`, `IPAYMU_API_KEY`, dan `IPAYMU_BASE_URL` dari kredensial Sandbox ke kredensial Produksi di Vercel lalu lakukan **Redeploy**.