'use client';

import { Search, X, MapPin, Clock } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { StorePublic } from './types';

interface CatalogHeaderProps {
  store: StorePublic;
  isStoreOpen: boolean;
  search: string;
  onSearchChange: (value: string) => void;
}

export default function CatalogHeader({
  store,
  isStoreOpen,
  search,
  onSearchChange,
}: CatalogHeaderProps) {
  return (
    <header className="bg-emerald-600 dark:bg-emerald-700 text-white">
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            {store.logoUrl ? (
              <img
                src={`${store.logoUrl}?tr=w-160,h-160,c-at_max,f-webp`}
                alt={store.name}
                className="w-14 h-14 rounded-2xl object-cover bg-white border border-white/30 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-extrabold text-xl shrink-0">
                {store.name.substring(0, 2).toUpperCase()}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-extrabold text-xl leading-tight">{store.name}</h1>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    isStoreOpen
                      ? 'bg-emerald-950/30 text-emerald-100 border border-emerald-400/40'
                      : 'bg-red-600 text-white'
                  }`}
                >
                  {isStoreOpen ? 'Buka' : 'Sedang Tutup'}
                </span>
              </div>

              {store.description && (
                <p className="text-xs sm:text-sm text-emerald-100 mt-1 leading-relaxed">
                  {store.description}
                </p>
              )}

              {(store.openingHours || store.address) && (
                <div className="mt-2.5 space-y-1 text-xs text-emerald-50/95">
                  {store.openingHours && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0 text-emerald-200" />
                      <span>{store.openingHours}</span>
                    </div>
                  )}
                  {store.address && (
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-200" />
                      <span>{store.address}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="shrink-0">
            <ThemeToggle />
          </div>
        </div>

        {/* Banner Peringatan Jika Toko Tutup */}
        {!isStoreOpen && (
          <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-red-950/40 border border-red-400/30 text-xs text-red-100">
            Toko sedang tutup sementara dan belum menerima pesanan baru saat ini.
          </div>
        )}

        {/* Kolom Pencarian Produk */}
        <div className="mt-5 relative">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari menu atau produk..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-300 dark:focus:ring-emerald-500"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}