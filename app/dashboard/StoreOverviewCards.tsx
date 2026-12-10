'use client';

import { useState } from 'react';
import {
  Store,
  QrCode,
  Copy,
  Check,
  Sparkles,
  Loader2,
  Power,
  Package,
} from 'lucide-react';
import { StoreInfo } from './types';

interface StoreOverviewCardsProps {
  store: StoreInfo;
  productCount: number;
  publicCatalogUrl: string;
  togglingStoreStatus: boolean;
  upgrading: boolean;
  onToggleStoreOpen: () => void;
  onOpenQr: () => void;
  onUpgradePro: () => void;
}

export default function StoreOverviewCards({
  store,
  productCount,
  publicCatalogUrl,
  togglingStoreStatus,
  upgrading,
  onToggleStoreOpen,
  onOpenQr,
  onUpgradePro,
}: StoreOverviewCardsProps) {
  const [copied, setCopied] = useState(false);

  const isPro = store.planType === 'PRO';
  const isOpen = store.isOpen === 1;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(publicCatalogUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert('Gagal menyalin tautan katalog');
    }
  }

  const formattedExpiry = store.planExpiresAt
    ? new Date(store.planExpiresAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {/* Kartu 1: Status Toko & Link Katalog */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Status Katalog Publik
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                  isOpen
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
                  }`}
                />
                {isOpen ? 'Toko Buka' : 'Toko Tutup'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleStoreOpen}
            disabled={togglingStoreStatus}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer disabled:opacity-50"
          >
            <Power className="w-3.5 h-3.5" />
            <span>{isOpen ? 'Tutup' : 'Buka'}</span>
          </button>
        </div>

        <div className="space-y-2">
          <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 truncate">
            {publicCatalogUrl}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex-1 py-2 px-3 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenQr}
              className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              title="QR Code Katalog"
            >
              <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>QR</span>
            </button>
          </div>
        </div>
      </div>

      {/* Kartu 2: Kuota Produk */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Produk Aktif
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
              {productCount}{' '}
              <span className="text-sm font-medium text-slate-400">
                / {isPro ? '∞' : '10'}
              </span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="space-y-1.5">
          {!isPro && (
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  productCount >= 10 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, (productCount / 10) * 100)}%` }}
              />
            </div>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isPro
              ? 'Upload produk tanpa batas & fitur varian aktif.'
              : productCount >= 10
              ? 'Kuota paket Starter (10 produk) penuh.'
              : `Tersisa ${10 - productCount} slot produk gratis.`}
          </p>
        </div>
      </div>

      {/* Kartu 3: Paket Langganan */}
      <div
        className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 ${
          isPro
            ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-emerald-500'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
        }`}
      >
        <div>
          <div className="flex items-center justify-between">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                isPro
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {isPro ? (
                <>
                  <Sparkles className="w-3 h-3" /> MERCHANT PRO
                </>
              ) : (
                <>
                  <Store className="w-3 h-3" /> STARTER GRATIS
                </>
              )}
            </span>
          </div>

          <p
            className={`mt-2 text-xs leading-relaxed ${
              isPro
                ? 'text-emerald-50'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {isPro
              ? formattedExpiry
                ? `Aktif hingga ${formattedExpiry}. Bebas watermark & produk unlimited.`
                : 'Paket PRO aktif. Bebas watermark & produk unlimited.'
              : 'Buka batas 10 produk, tambah varian multi-harga, dan hapus watermark KatalogWA.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onUpgradePro}
          disabled={upgrading}
          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60 ${
            isPro
              ? 'bg-white text-emerald-700 hover:bg-emerald-50'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          {upgrading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Memuat Pembayaran...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isPro
                  ? 'Perpanjang PRO (+30 Hari)'
                  : 'Upgrade PRO — Rp 49.000/bln'}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}