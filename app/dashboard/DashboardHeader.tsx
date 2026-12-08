'use client';

import { Store, ExternalLink, LogOut, Settings } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { StoreInfo } from './types';

interface DashboardHeaderProps {
  store: StoreInfo;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export default function DashboardHeader({
  store,
  onOpenSettings,
  onLogout,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {store.logoUrl ? (
            <img
              src={`${store.logoUrl}?tr=w-96,h-96,c-at_max,f-webp`}
              alt={store.name}
              className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-tight truncate">
              {store.name}
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Dashboard Pengelola Toko
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <ThemeToggle />

          <button
            type="button"
            onClick={onOpenSettings}
            title="Pengaturan Profil Toko"
            className="px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Profil Toko</span>
          </button>

          <a
            href={`/s/${store.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lihat Toko</span>
          </a>

          <button
            type="button"
            onClick={onLogout}
            title="Keluar"
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}