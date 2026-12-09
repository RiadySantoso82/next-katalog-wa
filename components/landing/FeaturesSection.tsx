import Link from 'next/link';
import { CheckCircle2, XCircle } from 'lucide-react';

export default function PricingSection({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section
      id="harga"
      className="py-20 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Pilih Paket Sesuai Kebutuhan Toko
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2.5">
            Mulai gratis tanpa kartu kredit. Upgrade ke PRO kapan saja untuk produk tanpa batas, varian menu, dan tampilan bersih tanpa watermark.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Paket FREE */}
          <div className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div>
              <span className="px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold">
                STARTER
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-4">
                Paket Gratis
              </h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                  Rp 0
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  / selamanya
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-3">
                Cocok untuk usaha rintisan, kedai kopi kecil, atau jualan rumahan dengan menu pilihan.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    Maksimal <strong>10 produk</strong> aktif (tambah, edit &amp; atur stok)
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Link katalog publik &amp; QR Code siap cetak</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Checkout WhatsApp (Delivery / Pickup)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Tampilkan QRIS &amp; info rekening toko (0% komisi)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Harga coret (diskon) &amp; kontrol status buka/tutup</span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-400 dark:text-slate-500">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>Tanpa fitur varian produk (ukuran/rasa)</span>
                </li>
                <li className="flex items-center gap-2.5 text-slate-400 dark:text-slate-500">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>Menampilkan badge watermark KatalogWA</span>
                </li>
              </ul>
            </div>

            <Link
              href={isLoggedIn ? '/dashboard' : '/register'}
              className="mt-8 w-full py-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-bold text-sm border border-slate-300 dark:border-slate-700 text-center transition"
            >
              {isLoggedIn ? 'Buka Dashboard' : 'Daftar Gratis'}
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
                <span className="text-4xl font-extrabold text-white">
                  Rp 49.000
                </span>
                <span className="text-sm text-slate-400">/ bulan</span>
              </div>
              <p className="text-sm text-slate-300 mt-3">
                Untuk kafe, restoran, butik, toko kelontong, maupun grosir dengan katalog lengkap dan profesional.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>Upload Produk Tanpa Batas</strong> (Unlimited)
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>Varian Produk Multi-Harga</strong> (ukuran, rasa, level)
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>Bebas Watermark Branding</strong> (tampilan 100% brand toko)
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Semua fitur Paket Gratis (QRIS, Rekening, QR Code, Harga Coret)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Aktivasi instan 24/7 via QRIS / Virtual Account</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Bukti pembayaran &amp; nota langganan otomatis ke email</span>
                </li>
              </ul>
            </div>

            <Link
              href={isLoggedIn ? '/dashboard' : '/register'}
              className="mt-8 w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm text-center shadow-lg shadow-emerald-500/25 transition"
            >
              {isLoggedIn ? 'Upgrade di Dashboard' : 'Mulai & Upgrade Kapan Saja'}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}