'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Store } from 'lucide-react';
import CatalogHeader from './CatalogHeader';
import ProductGrid from './ProductGrid';
import FloatingCartBar from './FloatingCartBar';
import CheckoutModal from './CheckoutModal';
import { StorePublic, ProductPublic, CartItem } from './types';

export default function CatalogClient({
  store,
  products,
}: {
  store: StorePublic;
  products: ProductPublic[];
}) {
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const isStoreOpen = store.isOpen === 1;

  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [products, search]);

  function makeCartKey(productId: number, variantName: string | null) {
    return variantName ? `${productId}::${variantName}` : `${productId}`;
  }

  function addToCart(productId: number, variantName: string | null) {
    if (!isStoreOpen) return;
    const key = makeCartKey(productId, variantName);
    setCart((prev) => ({
      ...prev,
      [key]: (prev[key] || 0) + 1,
    }));
  }

  function removeFromCart(productId: number, variantName: string | null) {
    const key = makeCartKey(productId, variantName);
    setCart((prev) => {
      const current = prev[key] || 0;
      if (current <= 1) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return { ...prev, [key]: current - 1 };
    });
  }

  const cartItems = useMemo<CartItem[]>(() => {
    const productMap = new Map(products.map((p) => [p.id, p]));
    const items: CartItem[] = [];

    for (const [key, qty] of Object.entries(cart)) {
      if (qty <= 0) continue;
      const [idStr, variantName] = key.split('::');
      const product = productMap.get(Number(idStr));
      if (!product) continue;

      const matchedVariant = variantName
        ? product.variants?.find((v) => v.name === variantName)
        : null;

      const unitPrice = matchedVariant ? matchedVariant.price : product.price;

      items.push({
        cartKey: key,
        productId: product.id,
        name: product.name,
        variantName: matchedVariant ? matchedVariant.name : null,
        unitPrice,
        qty,
        subtotal: unitPrice * qty,
      });
    }

    return items;
  }, [products, cart]);

  const totalItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.qty, 0),
    [cartItems]
  );

  const totalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.subtotal, 0),
    [cartItems]
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-28 transition-colors flex flex-col justify-between">
      <div>
        <CatalogHeader
          store={store}
          isStoreOpen={isStoreOpen}
          search={search}
          onSearchChange={setSearch}
        />

        <main className="max-w-2xl mx-auto px-4 pt-5">
          <ProductGrid
            products={filteredProducts}
            cart={cart}
            isStoreOpen={isStoreOpen}
            onAdd={addToCart}
            onRemove={removeFromCart}
          />
        </main>
      </div>

      {/* Footer Watermark Branding (Hanya tampil untuk paket FREE) */}
      {!store.isPro && (
        <footer className="max-w-2xl mx-auto px-4 pt-10 pb-4 text-center">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 shadow-2xs transition"
          >
            <Store className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>
              Dibuat gratis dengan{' '}
              <strong className="font-bold text-slate-800 dark:text-slate-200">
                KatalogWA
              </strong>
            </span>
          </Link>
        </footer>
      )}

      {isStoreOpen && (
        <FloatingCartBar
          totalItems={totalItems}
          totalAmount={totalAmount}
          onOpenCheckout={() => setIsCheckoutOpen(true)}
        />
      )}

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        store={store}
        cartItems={cartItems}
        totalAmount={totalAmount}
      />
    </div>
  );
}