'use client';

import { Power, X, Loader2 } from 'lucide-react';

interface ConfirmStoreStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  targetIsOpen: boolean;
  storeName: string;
  loading: boolean;
}

export default function ConfirmStoreStatusModal({
  isOpen,
  onClose,
  onConfirm,
  targetIsOpen,
  storeName,
  loading,
}: ConfirmStoreStatusModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              targetIsOpen
                ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400'
                : 'bg-red-50 dark:bg-red-950/70 text-red-600 dark:text-red-400'
            }`}
          >
            <Power className="w-5 h-5" />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">
            {targetIsOpen ? 'Buka Toko Sekarang?' : 'Tutup Toko Sementara?'}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            {targetIsOpen ? (
              <>
                Katalog <strong className="text-slate-800 dark:text-slate-200">{storeName}</strong> akan kembali aktif dan pelanggan dapat mulai menambahkan produk serta mengirim pesanan via WhatsApp.
              </>
            ) : (
              <>
                Katalog <strong className="text-slate-800 dark:text-slate-200">{storeName}</strong> akan menampilkan status <strong>Sedang Tutup</strong> dan tombol pemesanan dinonaktifkan sementara.
              </>
            )}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`px-4 py-2.5 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60 ${
              targetIsOpen
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>
              {loading
                ? 'Memproses...'
                : targetIsOpen
                ? 'Ya, Buka Toko'
                : 'Ya, Tutup Toko'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}