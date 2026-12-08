'use client';

import { ShoppingBag, MessageCircle } from 'lucide-react';

interface FloatingCartBarProps {
  totalItems: number;
  totalAmount: number;
  onOpenCheckout: () => void;
}

export default function FloatingCartBar({
  totalItems,
  totalAmount,
  onOpenCheckout,
}: FloatingCartBarProps) {
  if (totalItems <= 0) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-30 p-4 bg-gradient-to-t from-slate-900/15 dark:from-slate-950/80 to-transparent pointer-events-none">
      <div className="max-w-2xl mx-auto pointer-events-auto">
        <button
          type="button"
          onClick={onOpenCheckout}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl px-5 py-3.5 shadow-lg flex items-center justify-between transition cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="bg-emerald-700 p-2 rounded-xl relative">
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-1.5 -right-1.5 bg-white text-emerald-700 text-[11px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            </div>
            <div className="text-left">
              <p className="text-xs text-emerald-100">Total Pesanan</p>
              <p className="font-extrabold text-base">
                Rp {totalAmount.toLocaleString('id-ID')}
              </p>
            </div>
          </div>

          <span className="font-bold text-sm flex items-center gap-1.5">
            <span>Pesan Sekarang</span>
            <MessageCircle className="w-4 h-4" />
          </span>
        </button>
      </div>
    </div>
  );
}