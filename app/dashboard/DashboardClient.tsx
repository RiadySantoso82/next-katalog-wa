'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import StoreQrModal from '@/components/StoreQrModal';
import StoreSettingsModal from '@/components/StoreSettingsModal';
import ConfirmStoreStatusModal from '@/components/ConfirmStoreStatusModal';
import DashboardHeader from './DashboardHeader';
import StoreOverviewCards from './StoreOverviewCards';
import AddProductForm from './AddProductForm';
import ProductList from './ProductList';
import { StoreInfo, ProductItem } from './types';

export default function DashboardClient({
  store: initialStore,
  initialProducts,
  appUrl,
}: {
  store: StoreInfo;
  initialProducts: ProductItem[];
  appUrl: string;
}) {
  const router = useRouter();

  const [store, setStore] = useState<StoreInfo>(initialStore);
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [upgrading, setUpgrading] = useState(false);
  const [togglingStoreStatus, setTogglingStoreStatus] = useState(false);
  const [isStatusConfirmOpen, setIsStatusConfirmOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

  const publicCatalogUrl = `${appUrl}/s/${store.slug}`;
  const targetIsOpen = store.isOpen !== 1;

  async function handleConfirmToggleStoreOpen() {
    const prevIsOpen = store.isOpen;
    const nextIsOpen = targetIsOpen ? 1 : 0;
    setTogglingStoreStatus(true);

    try {
      const res = await fetch('/api/store', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isOpen: targetIsOpen }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || 'Gagal mengubah status toko');
        return;
      }

      setStore((prev) => ({ ...prev, isOpen: nextIsOpen }));
      setIsStatusConfirmOpen(false);
    } catch {
      setStore((prev) => ({ ...prev, isOpen: prevIsOpen }));
      alert('Terjadi kesalahan jaringan saat mengubah status toko');
    } finally {
      setTogglingStoreStatus(false);
    }
  }

  async function handleToggleStock(product: ProductItem) {
    const nextStatus = product.is_available === 1 ? 0 : 1;
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, is_available: nextStatus } : p))
    );

    await fetch('/api/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: product.id, isAvailable: nextStatus === 1 }),
    });
  }

  async function handleDeleteProduct(productId: number) {
    if (!confirm('Hapus produk ini secara permanen?')) return;

    const res = await fetch(`/api/products?id=${productId}`, { method: 'DELETE' });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      if (editingProduct?.id === productId) {
        setEditingProduct(null);
      }
    }
  }

  async function handleUpgradePro() {
    setUpgrading(true);
    try {
      const res = await fetch('/api/subscription/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planDays: 30,
          buyerPhone: store.whatsappNumber,
        }),
      });
      const data = await res.json();
      if (res.ok && data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        alert(data.error || 'Gagal memproses pembayaran iPaymu');
        setUpgrading(false);
      }
    } catch {
      alert('Terjadi kesalahan jaringan');
      setUpgrading(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-16 transition-colors">
      <DashboardHeader
        store={store}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onLogout={handleLogout}
      />

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        <StoreOverviewCards
          store={store}
          productCount={products.length}
          publicCatalogUrl={publicCatalogUrl}
          togglingStoreStatus={togglingStoreStatus}
          upgrading={upgrading}
          onToggleStoreOpen={() => setIsStatusConfirmOpen(true)}
          onOpenQr={() => setIsQrOpen(true)}
          onUpgradePro={handleUpgradePro}
        />

        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <AddProductForm
            storeId={store.id}
            isPro={store.planType === 'PRO'}
            editingProduct={editingProduct}
            onCancelEdit={() => setEditingProduct(null)}
            onProductSaved={(savedProduct, isEdit) => {
              if (isEdit) {
                setProducts((prev) =>
                  prev.map((p) => (p.id === savedProduct.id ? savedProduct : p))
                );
              } else {
                setProducts((prev) => [savedProduct, ...prev]);
              }
            }}
          />

          <ProductList
            products={products}
            editingProductId={editingProduct?.id ?? null}
            onToggleStock={handleToggleStock}
            onEditProduct={(product) => setEditingProduct(product)}
            onDeleteProduct={handleDeleteProduct}
          />
        </div>
      </main>

      <ConfirmStoreStatusModal
        isOpen={isStatusConfirmOpen}
        onClose={() => setIsStatusConfirmOpen(false)}
        onConfirm={handleConfirmToggleStoreOpen}
        targetIsOpen={targetIsOpen}
        storeName={store.name}
        loading={togglingStoreStatus}
      />

      <StoreQrModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        storeName={store.name}
        storeSlug={store.slug}
        catalogUrl={publicCatalogUrl}
      />

      <StoreSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        store={store}
        onSaved={(updated) => setStore((prev) => ({ ...prev, ...updated }))}
      />
    </div>
  );
}