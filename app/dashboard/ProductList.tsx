'use client';

import { Trash2, ImageIcon } from 'lucide-react';
import { ProductItem } from './types';

interface ProductListProps {
  products: ProductItem[];
  onToggleStock: (product: ProductItem) => void;
  onDeleteProduct: (productId: number) => void;
}

export default function ProductList({
  products,
  onToggleStock,
  onDeleteProduct,
}: ProductListProps) {
  return (
    <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
      <h2 className="font-bold text-slate-900 dark:text-white mb-4">
        Daftar Produk ({products.length})
      </h2>

      {products.length === 0 ? (
        <div className="text-center py-12 text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          <ImageIcon className="w-10 h-10 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Belum ada produk
          </p>
          <p className="text-xs mt-1 dark:text-slate-500">
            Tambahkan produk pertama Anda melalui form di samping.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {products.map((product) => (
            <div
              key={product.id}
              className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {product.image_url ? (
                  <img
                    src={`${product.image_url}?tr=w-160,h-160,c-at_max,f-webp`}
                    alt={product.name}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 shrink-0">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                )}

                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm truncate">
                    {product.name}
                  </h3>

                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                      Rp {product.price.toLocaleString('id-ID')}
                    </p>
                    {product.compare_at_price &&
                      product.compare_at_price > product.price && (
                        <span className="text-xs text-slate-400 dark:text-slate-500 line-through">
                          Rp {product.compare_at_price.toLocaleString('id-ID')}
                        </span>
                      )}
                  </div>

                  {Array.isArray(product.variants) && product.variants.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {product.variants.map((v) => (
                        <span
                          key={v.name}
                          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-medium"
                        >
                          {v.name}: Rp {v.price.toLocaleString('id-ID')}
                        </span>
                      ))}
                    </div>
                  )}

                  {product.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {product.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleStock(product)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    product.is_available === 1
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                  }`}
                >
                  {product.is_available === 1 ? 'Tersedia' : 'Habis'}
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteProduct(product.id)}
                  className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition cursor-pointer"
                  title="Hapus Produk"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}