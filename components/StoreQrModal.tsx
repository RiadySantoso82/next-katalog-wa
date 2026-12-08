'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Download, QrCode } from 'lucide-react';

export default function StoreQrModal({
  isOpen,
  onClose,
  storeName,
  storeSlug,
  catalogUrl,
}: {
  isOpen: boolean;
  onClose: () => void;
  storeName: string;
  storeSlug: string;
  catalogUrl: string;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!isOpen || !catalogUrl) return;

    QRCode.toDataURL(catalogUrl, {
      width: 600,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR generation failed:', err));
  }, [isOpen, catalogUrl]);

  if (!isOpen) return null;

  function handleDownloadPng() {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `QR-Katalog-${storeSlug}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl text-center">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <QrCode className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>QR Code Katalog</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="my-5">
          <p className="font-bold text-base text-slate-900 dark:text-white">
            {storeName}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Scan untuk lihat menu & pesan via WhatsApp
          </p>

          <div className="mt-4 mx-auto w-56 h-56 p-3 bg-white rounded-2xl border-2 border-emerald-500/30 shadow-xs flex items-center justify-center">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Code ${storeName}`}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-xs text-slate-400">Membuat QR...</span>
            )}
          </div>

          <p className="mt-3 text-[11px] font-mono text-slate-500 dark:text-slate-400 break-all">
            {catalogUrl}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={!qrDataUrl}
          className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Unduh PNG Siap Cetak</span>
        </button>
      </div>
    </div>
  );
}