'use client';

import { useState, useMemo } from 'react';
import CatalogHeader from './CatalogHeader';
import ProductGrid from './ProductGrid';
import FloatingCartBar from './FloatingCartBar';
import CheckoutModal from './CheckoutModal';
import { StorePublic, ProductPublic } from './types';

export default function CatalogClient({
  store,
  products,
}: {
  store: StorePublic;
  products: ProductPublic[];
}) {
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<number, number>>({});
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

  function addToCart(productId: number) {
    if (!isStoreOpen) return;
    setCart((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1,
    }));
  }

  function removeFromCart(productId: number) {
    setCart((prev) => {
      const current = prev[productId] || 0;
      if (current <= 1) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: current - 1 };
    });
  }

  const cartItems = useMemo(() => {
    return products
      .filter((p) => (cart[p.id] || 0) > 0)
      .map((p) => ({
        ...p,
        qty: cart[p.id],
        subtotal: p.price * cart[p.id],
      }));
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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-28 transition-colors">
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