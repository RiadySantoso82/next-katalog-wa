'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Store, Loader2, AlertCircle, CheckCircle2, ArrowLeft, Clock } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

const parsedEnvCooldown = Number(process.env.NEXT_PUBLIC_PASSWORD_RESET_COOLDOWN);
const DEFAULT_COOLDOWN =
  Number.isFinite(parsedEnvCooldown) && parsedEnvCooldown > 0
    ? Math.floor(parsedEnvCooldown)
    : 60;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Jalankan hitung mundur setiap detik selama cooldown > 0
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldown]);

  const requestResetLink = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (cooldown > 0 || loading) return;

    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.status === 429 && data.retryAfter) {
        setCooldown(Number(data.retryAfter));
        setError(data.error || `Mohon tunggu ${data.retryAfter} detik lagi.`);
      } else if (!res.ok) {
        setError(data.error || 'Gagal memproses permintaan.');
      } else {
        setSubmitted(true);
        setCooldown(Number(data.cooldown) || DEFAULT_COOLDOWN);
      }
    } catch {
      setError('Terjadi kesalahan jaringan. Periksa koneksi internet Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-8">
        <div className="absolute top-5 right-5">
          <ThemeToggle />
        </div>

        <div className="text-center mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-bold text-xl text-emerald-600 dark:text-emerald-400 mb-2"
          >
            <Store className="w-6 h-6" />
            <span>KatalogWA</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Lupa Password
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Masukkan email terdaftar untuk menerima tautan reset password
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Periksa Inbox Email Anda
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Jika <strong className="text-slate-900 dark:text-slate-200">{email}</strong> terdaftar di KatalogWA, kami telah mengirimkan tautan untuk mereset password Anda. Cek juga folder <em>Spam / Promosi</em> jika belum terlihat.
            </p>

            {/* Tombol Kirim Ulang dengan Countdown Timer */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => requestResetLink()}
                disabled={cooldown > 0 || loading}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 font-medium text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mengirim ulang...</span>
                  </>
                ) : cooldown > 0 ? (
                  <>
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>Kirim ulang tautan ({cooldown}d)</span>
                  </>
                ) : (
                  <span>Kirim Ulang Tautan Reset</span>
                )}
              </button>
            </div>

            <div className="pt-1">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-1.5 w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Halaman Login</span>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={requestResetLink} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@tokoanda.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading || cooldown > 0}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading
                ? 'Mengirim Tautan...'
                : cooldown > 0
                ? `Tunggu ${cooldown} detik...`
                : 'Kirim Tautan Reset Password'}
            </button>

            <div className="text-center pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Login</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}