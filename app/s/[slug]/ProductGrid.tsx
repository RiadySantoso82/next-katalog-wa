'use client';

import { Plus, Minus, ImageIcon } from 'lucide-react';
import { ProductPublic } from './types';

interface ProductGridProps {
  products: ProductPublic[];
  cart: Record<number, number>;
  isStoreOpen: boolean;
  onAdd: (productId: number) => void;
  onRemove: (productId: number) => void;
}

export default function ProductGrid({
  products,
  cart,
  isStoreOpen,
  onAdd,
  onRemove,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400 dark:text-slate-500">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
          Produk tidak ditemukan
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {products.map((product) => {
        const qty = cart[product.id] || 0;
        const isOutOfStock = product.is_available === 0;

        return (
          <div
            key={product.id}
            className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 flex gap-3.5 transition ${
              isOutOfStock ? 'opacity-60' : ''
            }`}
          >
            {/* Thumbnail Gambar */}
            <div className="w-24 h-24 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 relative">
              {product.image_url ? (
                <img
                  src={`${product.image_url}?tr=w-240,h-240,c-at_max,f-webp`}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-600">
                  <ImageIcon className="w-7 h-7" />
                </div>
              )}
              {isOutOfStock && (
                <span className="absolute inset-0 bg-slate-900/60 text-white text-[11px] font-bold flex items-center justify-center">
                  HABIS
                </span>
              )}
            </div>

            {/* Detail & Tombol Tambah */}
            <div className="flex-1 flex flex-col justify-between min-w-0">
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2 leading-snug">
                  {product.name}
                </h2>
                {product.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                    {product.description}
                  </p>
                )}
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                  Rp {product.price.toLocaleString('id-ID')}
                </span>

                {!isOutOfStock && isStoreOpen && (
                  <div>
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAdd(product.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 font-semibold text-xs transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 bg-emerald-600 text-white rounded-lg px-2 py-1">
                        <button
                          type="button"
                          onClick={() => onRemove(product.id)}
                          className="p-0.5 hover:bg-emerald-700 rounded cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold min-w-[16px] text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdd(product.id)}
                          className="p-0.5 hover:bg-emerald-700 rounded cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}