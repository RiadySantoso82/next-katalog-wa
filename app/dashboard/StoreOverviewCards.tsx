'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Loader2,
  QrCode,
  Power,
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

  function handleCopyLink() {
    navigator.clipboard.writeText(publicCatalogUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {/* Kartu Link Katalog Publik */}
      <div className="md:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Link Katalog Publik Anda
            </p>

            <button
              type="button"
              disabled={togglingStoreStatus}
              onClick={onToggleStoreOpen}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                store.isOpen === 1
                  ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-red-50 dark:bg-red-950/70 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{store.isOpen === 1 ? 'Toko Buka' : 'Toko Tutup'}</span>
            </button>
          </div>

          <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200 break-all bg-slate-50 dark:bg-slate-800/80 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
            {publicCatalogUrl}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Salin Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenQr}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>QR Code Toko</span>
          </button>

          <Link
            href={`/s/${store.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white transition"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Buka Katalog</span>
          </Link>
        </div>
      </div>

      {/* Kartu Upgrade Paket */}
      <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 rounded-2xl flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-emerald-100 text-xs font-semibold">
            <Sparkles className="w-4 h-4" />
            <span>STATUS LANGGANAN</span>
          </div>
          {store.planType === 'PRO' ? (
            <>
              <h2 className="text-xl font-bold mt-1">Merchant PRO Aktif</h2>
              <p className="text-xs text-emerald-100 mt-1">
                Berlaku s/d{' '}
                {store.planExpiresAt
                  ? new Date(store.planExpiresAt).toLocaleDateString('id-ID')
                  : '-'}
              </p>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold mt-1">Starter Gratis</h2>
              <p className="text-xs text-emerald-100 mt-1">
                Terpakai {productCount} / 10 produk gratis.
              </p>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onUpgradePro}
          disabled={upgrading}
          className="mt-4 w-full py-2.5 px-3 rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          {upgrading && <Loader2 className="w-4 h-4 animate-spin" />}
          {store.planType === 'PRO'
            ? 'Perpanjang PRO (Rp49.000)'
            : 'Upgrade PRO — Rp49.000/bln'}
        </button>
      </div>
    </div>
  );
}