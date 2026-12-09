import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';
import { Store, ArrowRight } from 'lucide-react';

export default function LandingNavbar({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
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
          <Link href="/#cara-kerja" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
            Cara Kerja
          </Link>
          <Link href="/#fitur" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
            Fitur Unggulan
          </Link>
          <Link href="/#harga" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
            Harga Paket
          </Link>
          <Link href="/faq" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
            FAQ
          </Link>
          <Link href="/kontak" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
            Kontak
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          {isLoggedIn ? (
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
  );
}