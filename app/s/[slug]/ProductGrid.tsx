'use client';

import { useState } from 'react';
import { Plus, Minus, ImageIcon } from 'lucide-react';
import { ProductPublic } from './types';

interface ProductGridProps {
  products: ProductPublic[];
  cart: Record<string, number>;
  isStoreOpen: boolean;
  onAdd: (productId: number, variantName: string | null) => void;
  onRemove: (productId: number, variantName: string | null) => void;
}

export default function ProductGrid({
  products,
  cart,
  isStoreOpen,
  onAdd,
  onRemove,
}: ProductGridProps) {
  // Menyimpan varian yang sedang dipilih pembeli per productId
  const [selectedVariants, setSelectedVariants] = useState<Record<number, string>>({});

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
        const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
        const activeVariant = hasVariants
          ? product.variants!.find((v) => v.name === selectedVariants[product.id]) ||
            product.variants![0]
          : null;

        const variantName = activeVariant ? activeVariant.name : null;
        const displayPrice = activeVariant ? activeVariant.price : product.price;
        const cartKey = variantName ? `${product.id}::${variantName}` : `${product.id}`;
        const qty = cart[cartKey] || 0;
        const isOutOfStock = product.is_available === 0;

        // Hitung persentase diskon jika compare_at_price lebih besar dari harga aktif
        const hasDiscount =
          !hasVariants &&
          product.compare_at_price !== null &&
          product.compare_at_price > displayPrice;
        const discountPercent = hasDiscount
          ? Math.round(
              ((product.compare_at_price! - displayPrice) / product.compare_at_price!) * 100
            )
          : 0;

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

              {hasDiscount && !isOutOfStock && (
                <span className="absolute top-1.5 left-1.5 bg-red-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-md shadow-xs">
                  -{discountPercent}%
                </span>
              )}

              {isOutOfStock && (
                <span className="absolute inset-0 bg-slate-900/60 text-white text-[11px] font-bold flex items-center justify-center">
                  HABIS
                </span>
              )}
            </div>

            {/* Detail, Pilihan Varian, & Tombol Tambah */}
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

                {/* Pemilih Varian Produk */}
                {hasVariants && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {product.variants!.map((variant) => {
                      const isSelected = activeVariant?.name === variant.name;
                      return (
                        <button
                          key={variant.name}
                          type="button"
                          onClick={() =>
                            setSelectedVariants((prev) => ({
                              ...prev,
                              [product.id]: variant.name,
                            }))
                          }
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                            isSelected
                              ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                          }`}
                        >
                          {variant.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-2.5 flex items-end justify-between gap-2">
                <div>
                  {hasDiscount && (
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 line-through leading-none mb-0.5">
                      Rp {product.compare_at_price!.toLocaleString('id-ID')}
                    </p>
                  )}
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                    Rp {displayPrice.toLocaleString('id-ID')}
                  </span>
                </div>

                {!isOutOfStock && isStoreOpen && (
                  <div>
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAdd(product.id, variantName)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 font-semibold text-xs transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 bg-emerald-600 text-white rounded-lg px-2 py-1">
                        <button
                          type="button"
                          onClick={() => onRemove(product.id, variantName)}
                          className="p-0.5 hover:bg-emerald-700 rounded cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold min-w-[16px] text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdd(product.id, variantName)}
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