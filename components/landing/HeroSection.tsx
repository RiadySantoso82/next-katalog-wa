import Link from 'next/link';
import {
  MessageCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export default function HeroSection({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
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
              href={isLoggedIn ? '/dashboard' : '/register'}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition"
            >
              <span>{isLoggedIn ? 'Buka Dashboard Toko' : 'Mulai Gratis Sekarang'}</span>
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
  );
}