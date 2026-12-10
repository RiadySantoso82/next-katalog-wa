'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';
import StoreQrModal from '@/components/StoreQrModal';
import StoreSettingsModal from '@/components/StoreSettingsModal';
import ConfirmStoreStatusModal from '@/components/ConfirmStoreStatusModal';
import DashboardHeader from './DashboardHeader';
import StoreOverviewCards from './StoreOverviewCards';
import AddProductForm from './AddProductForm';
import ProductList from './ProductList';
import { StoreInfo, ProductItem } from './types';

declare global {
  interface Window {
    checkout?: {
      process: (
        reference: string,
        options: {
          defaultLanguage?: 'id' | 'en';
          successEvent?: (result: unknown) => void;
          pendingEvent?: (result: unknown) => void;
          errorEvent?: (result: unknown) => void;
          closeEvent?: (result: unknown) => void;
        }
      ) => void;
    };
  }
}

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

  useEffect(() => {
    setStore(initialStore);
  }, [initialStore]);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  const duitkuScriptUrl =
    process.env.NEXT_PUBLIC_DUITKU_ENV === 'production'
      ? 'https://app-prod.duitku.com/lib/js/duitku.js'
      : 'https://app-sandbox.duitku.com/lib/js/duitku.js';

  // Muat SDK Duitku POP secara dinamis di browser tanpa tag <Script> React
  useEffect(() => {
    const scriptId = 'duitku-pop-sdk';
    if (document.getElementById(scriptId)) return;

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = duitkuScriptUrl;
    script.async = true;
    document.body.appendChild(script);
  }, [duitkuScriptUrl]);

  const publicCatalogUrl = `${appUrl}/s/${store.slug}`;
  const targetIsOpen = store.isOpen !== 1;
  const isMissingWhatsapp = !store.whatsappNumber || store.whatsappNumber.trim() === '';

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
      });
      const data = await res.json();

      if (!res.ok) {
        alert(data.error || 'Gagal memproses pembayaran Duitku');
        setUpgrading(false);
        return;
      }

      if (typeof window !== 'undefined' && window.checkout && data.reference) {
        setUpgrading(false);
        window.checkout.process(data.reference, {
          defaultLanguage: 'id',
          successEvent: () => {
            setTimeout(() => {
              router.refresh();
            }, 1500);
          },
          pendingEvent: () => {
            router.refresh();
          },
          errorEvent: () => {
            alert('Pembayaran gagal diproses. Silakan coba kembali.');
          },
          closeEvent: () => {
            router.refresh();
          },
        });
      } else if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        alert('Sesi pembayaran tidak valid');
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
        {isMissingWhatsapp && (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                <p className="font-bold">Nomor WhatsApp Toko Belum Diatur</p>
                <p className="mt-0.5 text-amber-800 dark:text-amber-300">
                  Lengkapi nomor WhatsApp penerima order &amp; nama toko Anda agar pelanggan bisa mengirim pesanan dari katalog.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 transition cursor-pointer"
            >
              Lengkapi Profil Toko
            </button>
          </div>
        )}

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