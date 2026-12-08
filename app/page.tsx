import Link from 'next/link';
import { getSession } from '@/lib/auth';
import ThemeToggle from '@/components/ThemeToggle';
import {
  Store,
  Smartphone,
  MessageCircle,
  Zap,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

export default async function HomePage() {
  const session = await getSession();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-emerald-500 selection:text-white transition-colors">
      {/* Navbar Sticky */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shadow-emerald-600/20 group-hover:bg-emerald-700 transition">
              <Store className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
              Katalog<span className="text-emerald-600 dark:text-emerald-400">WA</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#cara-kerja" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
              Cara Kerja
            </a>
            <a href="#fitur" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
              Fitur Unggulan
            </a>
            <a href="#harga" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
              Harga Paket
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />

            {session ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-2 shadow-sm transition"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm shadow-emerald-600/20 transition"
                >
                  Buat Toko Gratis
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl pointer-events-none">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-emerald-200 to-teal-100 dark:from-emerald-900/40 dark:to-teal-900/20 opacity-50 sm:left-[calc(50%-30rem)] sm:w-[72rem]" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Solusi Katalog Digital &amp; Order WhatsApp untuk UMKM</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Bikin Katalog Online &amp; Terima Orderan Langsung ke{' '}
              <span className="text-emerald-600 dark:text-emerald-400">WhatsApp</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Pelanggan tidak perlu install aplikasi atau daftar akun. Cukup bagikan satu link katalog toko Anda di bio Instagram, TikTok, atau status WA—pesanan langsung masuk rapi ke chat WhatsApp Anda.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                href={session ? '/dashboard' : '/register'}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition"
              >
                <span>{session ? 'Buka Dashboard Toko' : 'Mulai Gratis Sekarang'}</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#cara-kerja"
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold text-base border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 transition"
              >
                <span>Lihat Cara Kerja</span>
              </a>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Gratis hingga 10 produk
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Tanpa potongan komisi transaksi
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Siap pakai dalam 2 menit
              </span>
            </div>
          </div>

          {/* Kolom Mockup Ponsel Katalog */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[330px] bg-slate-900 rounded-[2.5rem] p-3 shadow-2xl border-4 border-slate-800">
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] overflow-hidden">
                <div className="bg-emerald-600 text-white p-4">
                  <div className="flex items-center justify-between text-[11px] opacity-85 mb-2">
                    <span>katalogwa.id/s/kopi-senja</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 font-semibold">
                      Buka
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center font-extrabold text-lg">
                      KS
                    </div>
                    <div>
                      <h3 className="font-bold text-base leading-tight">Kopi Senja Medan</h3>
                      <p className="text-xs text-emerald-100">Kopi Susu, Pastry &amp; Makanan Ringan</p>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 space-y-3 bg-slate-50 dark:bg-slate-950">
                  <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2.5 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-12 h-12 rounded-lg bg-amber-100 dark:bg-amber-950 flex items-center justify-center text-amber-700 dark:text-amber-300 font-bold text-xs shrink-0">
                        KOPI
                      </div>
                      <div>
                        <p className="font-bold text-xs text-slate-900 dark:text-white">Kopi Susu Gula Aren</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Espresso + Aren Organik</p>
                        <p className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">Rp 18.000</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                      2x
                    </span>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2.5 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-12 h-12 rounded-lg bg-orange-100 dark:bg-orange-950 flex items-center justify-center text-orange-700 dark:text-orange-300 font-bold text-xs shrink-0">
                        ROTI
                      </div>
                      <div>
                        <p className="font-bold text-xs text-slate-900 dark:text-white">Croissant Butter</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Panggang hangat setiap pagi</p>
                        <p className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">Rp 22.000</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-xs">
                      + Tambah
                    </span>
                  </div>

                  <div className="pt-2">
                    <div className="w-full py-2.5 px-3.5 rounded-xl bg-emerald-600 text-white flex items-center justify-between shadow-md">
                      <div className="text-left">
                        <p className="text-[10px] text-emerald-100">2 Item di Keranjang</p>
                        <p className="text-xs font-extrabold">Rp 36.000</p>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-bold bg-white text-emerald-700 px-3 py-1.5 rounded-lg">
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Pesan WA</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cara Kerja (3 Langkah) */}
      <section id="cara-kerja" className="py-20 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Mulai Jualan dalam 3 Langkah Sederhana
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2.5">
              Tidak perlu keahlian coding atau desain. Semua bisa dikelola langsung dari browser HP Anda.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center mb-4">
                1
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">Daftarkan Nama Toko</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Buat akun gratis, masukkan nama usaha dan nomor WhatsApp aktif Anda untuk mendapatkan link katalog khusus toko.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center mb-4">
                2
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">Upload Foto &amp; Harga Produk</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Unggah foto produk atau menu langsung dari galeri HP. Gambar otomatis dikompres agar katalog terbuka super cepat.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center mb-4">
                3
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">Sebar Link &amp; Terima Order</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Tempel link di bio media sosial atau cetak QR Code di meja kasir. Pembeli pilih menu, dan rincian order langsung masuk ke WA Anda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Fitur Unggulan */}
      <section id="fitur" className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Dirancang Khusus untuk Kecepatan Transaksi UMKM
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2.5">
              Menggantikan daftar menu gambar PDF atau foto panjang yang sering membuat pembeli bingung bertanya harga.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1.5">
                Format Order WhatsApp Otomatis
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Sistem menghitung total belanja, jumlah item, dan catatan pembeli menjadi teks chat rapi yang siap Anda proses.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <Smartphone className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1.5">
                Mobile-First &amp; Super Ringan
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Tampilan didesain nyaman untuk layar ponsel pelanggan dan tetap lancar dibuka meski sinyal seluler sedang lemah.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1.5">
                Ubah Status Stok Sekali Klik
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Menu sedang habis? Cukup geser tombol stok di dashboard tanpa perlu menghapus produk atau mengedit foto ulang.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1.5">
                Pengelompokan Kategori Produk
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Susun produk berdasarkan kategori (misal: Makanan, Minuman, Paket Hemat) agar pelanggan cepat menemukan barang.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1.5">
                0% Potongan Komisi Penjualan
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Pembeli bertransaksi langsung dengan Anda via WhatsApp. Seluruh keuntungan penjualan 100% masuk ke rekening Anda.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1.5">
                Siap Tumbuh Bersama Usaha Anda
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Mulai dari paket gratis saat merintis, dan upgrade kapan saja ke paket PRO saat variasi produk Anda bertambah banyak.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Paket Harga */}
      <section id="harga" className="py-20 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Pilih Paket Sesuai Kebutuhan Toko
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2.5">
              Mulai gratis tanpa kartu kredit. Upgrade ke PRO hanya jika Anda membutuhkan lebih dari 10 produk.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Paket FREE */}
            <div className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <span className="px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold">
                  STARTER
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-4">Paket Gratis</h3>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-900 dark:text-white">Rp 0</span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">/ selamanya</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-3">
                  Cocok untuk usaha rintisan, kedai kopi kecil, atau jualan rumahan dengan menu pilihan.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Maksimal <strong>10 produk</strong> aktif</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Link katalog publik khusus toko</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Checkout langsung ke WhatsApp</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Kompresi foto produk otomatis</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/register"
                className="mt-8 w-full py-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-bold text-sm border border-slate-300 dark:border-slate-700 text-center transition"
              >
                Daftar Gratis
              </Link>
            </div>

            {/* Paket PRO */}
            <div className="p-8 rounded-3xl bg-slate-900 dark:bg-slate-950 text-white border-2 border-emerald-500 shadow-xl relative flex flex-col justify-between">
              <div className="absolute -top-3.5 right-6 px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-extrabold tracking-wide">
                PALING POPULER
              </div>

              <div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                  MERCHANT PRO
                </span>
                <h3 className="text-2xl font-extrabold mt-4">Paket PRO</h3>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-white">Rp 49.000</span>
                  <span className="text-sm text-slate-400">/ bulan</span>
                </div>
                <p className="text-sm text-slate-300 mt-3">
                  Untuk toko kelontong, restoran, butik, maupun grosir dengan puluhan hingga ratusan produk.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-slate-200">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span><strong>Upload Produk Tanpa Batas</strong> (Unlimited)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Semua fitur di Paket Gratis</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Manajemen kategori produk lengkap</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Aktivasi instan otomatis via QRIS / VA</span>
                  </li>
                </ul>
              </div>

              <Link
                href={session ? '/dashboard' : '/register'}
                className="mt-8 w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm text-center shadow-lg shadow-emerald-500/25 transition"
              >
                {session ? 'Upgrade di Dashboard' : 'Mulai & Upgrade Kapan Saja'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-10 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
            <span className="font-bold text-white text-sm">KatalogWA</span>
          </div>
          <p className="text-xs text-center sm:text-right">
            © {new Date().getFullYear()} KatalogWA. Platform Katalog Digital &amp; Order WhatsApp UMKM Indonesia.
          </p>
        </div>
      </footer>
    </div>
  );
}