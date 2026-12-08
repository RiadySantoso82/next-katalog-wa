'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Minus,
  ShoppingBag,
  MessageCircle,
  X,
  ImageIcon,
  Store,
  Truck,
  MapPin,
  Wallet,
  Clock,
} from 'lucide-react';

import ThemeToggle from '@/components/ThemeToggle';

interface StorePublic {
  id: number;
  name: string;
  slug: string;
  whatsappNumber: string;
  description: string;
  logoUrl: string | null;
  address: string;
  openingHours: string;
  isOpen: number;
}

interface ProductPublic {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: number;
}

type OrderType = 'PICKUP' | 'DELIVERY';
type PaymentMethod = 'TRANSFER' | 'QRIS' | 'COD';

const CUSTOMER_STORAGE_KEY = 'katalogwa_customer_profile';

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

  // Form Data Pembeli di Modal Checkout
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState<OrderType>('DELIVERY');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('TRANSFER');
  const [customerNote, setCustomerNote] = useState('');

  const isStoreOpen = store.isOpen === 1;

  // Muat profil pembeli tersimpan dari localStorage saat komponen dimount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.customerName) setCustomerName(parsed.customerName);
        if (parsed.orderType === 'PICKUP' || parsed.orderType === 'DELIVERY') {
          setOrderType(parsed.orderType);
        }
        if (parsed.customerAddress) setCustomerAddress(parsed.customerAddress);
        if (
          parsed.paymentMethod === 'TRANSFER' ||
          parsed.paymentMethod === 'QRIS' ||
          parsed.paymentMethod === 'COD'
        ) {
          setPaymentMethod(parsed.paymentMethod);
        }
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, []);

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

  function getPaymentLabel(method: PaymentMethod) {
    switch (method) {
      case 'TRANSFER':
        return 'Transfer Bank';
      case 'QRIS':
        return 'QRIS';
      case 'COD':
        return orderType === 'PICKUP' ? 'Bayar di Toko (Tunai)' : 'COD / Bayar di Tempat';
    }
  }

  function handleSendWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    if (cartItems.length === 0 || !isStoreOpen) return;

    try {
      localStorage.setItem(
        CUSTOMER_STORAGE_KEY,
        JSON.stringify({
          customerName: customerName.trim(),
          orderType,
          customerAddress: customerAddress.trim(),
          paymentMethod,
        })
      );
    } catch {
      // Abaikan jika penyimpanan gagal
    }

    const lines: string[] = [
      `Halo *${store.name}*, saya ingin memesan:`,
      '',
    ];

    cartItems.forEach((item, index) => {
      lines.push(
        `${index + 1}. *${item.name}* (${item.qty}x) — Rp ${item.subtotal.toLocaleString('id-ID')}`
      );
    });

    lines.push('');
    lines.push(`*Total Pesanan: Rp ${totalAmount.toLocaleString('id-ID')}*`);
    lines.push('------------------------');
    lines.push(`*Nama Pemesan:* ${customerName.trim()}`);
    lines.push(
      `*Tipe Pesanan:* ${
        orderType === 'DELIVERY' ? 'Kirim ke Alamat (Delivery)' : 'Ambil di Toko (Pickup)'
      }`
    );

    if (orderType === 'DELIVERY' && customerAddress.trim()) {
      lines.push(`*Alamat Pengiriman:* ${customerAddress.trim()}`);
    }

    lines.push(`*Metode Pembayaran:* ${getPaymentLabel(paymentMethod)}`);

    if (customerNote.trim()) {
      lines.push(`*Catatan:* ${customerNote.trim()}`);
    }

    const encodedMessage = encodeURIComponent(lines.join('\n'));
    const waUrl = `https://wa.me/${store.whatsappNumber}?text=${encodedMessage}`;

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-28 transition-colors">
      {/* Header Profil Toko */}
      <header className="bg-emerald-600 dark:bg-emerald-700 text-white">
        <div className="max-w-2xl mx-auto px-4 pt-6 pb-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              {store.logoUrl ? (
                <img
                  src={`${store.logoUrl}?tr=w-160,h-160,c-at_max,f-webp`}
                  alt={store.name}
                  className="w-14 h-14 rounded-2xl object-cover bg-white border border-white/30 shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-extrabold text-xl shrink-0">
                  {store.name.substring(0, 2).toUpperCase()}
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-extrabold text-xl leading-tight">{store.name}</h1>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      isStoreOpen
                        ? 'bg-emerald-950/30 text-emerald-100 border border-emerald-400/40'
                        : 'bg-red-600 text-white'
                    }`}
                  >
                    {isStoreOpen ? 'Buka' : 'Sedang Tutup'}
                  </span>
                </div>

                {store.description && (
                  <p className="text-xs sm:text-sm text-emerald-100 mt-1 leading-relaxed">
                    {store.description}
                  </p>
                )}

                {(store.openingHours || store.address) && (
                  <div className="mt-2.5 space-y-1 text-xs text-emerald-50/95">
                    {store.openingHours && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0 text-emerald-200" />
                        <span>{store.openingHours}</span>
                      </div>
                    )}
                    {store.address && (
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-200" />
                        <span>{store.address}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Tombol Toggle Tema */}
            <div className="shrink-0">
              <ThemeToggle />
            </div>
          </div>

          {/* Banner Peringatan Jika Toko Tutup */}
          {!isStoreOpen && (
            <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-red-950/40 border border-red-400/30 text-xs text-red-100">
              Toko sedang tutup sementara dan belum menerima pesanan baru saat ini.
            </div>
          )}

          {/* Kolom Pencarian Produk */}
          <div className="mt-5 relative">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu atau produk..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-300 dark:focus:ring-emerald-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Daftar Katalog Produk */}
      <main className="max-w-2xl mx-auto px-4 pt-5">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 text-slate-400 dark:text-slate-500">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Produk tidak ditemukan
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredProducts.map((product) => {
              const qty = cart[product.id] || 0;
              const isOutOfStock = product.is_available === 0;

              return (
                <div
                  key={product.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 flex gap-3.5 transition ${
                    isOutOfStock ? 'opacity-60' : ''
                  }`}
                >
                  {/* Thumbnail Gambar dari ImageKit */}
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
                              onClick={() => addToCart(product.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 font-semibold text-xs transition cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Tambah</span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-2 bg-emerald-600 text-white rounded-lg px-2 py-1">
                              <button
                                onClick={() => removeFromCart(product.id)}
                                className="p-0.5 hover:bg-emerald-700 rounded cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-bold min-w-[16px] text-center">
                                {qty}
                              </span>
                              <button
                                onClick={() => addToCart(product.id)}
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
        )}
      </main>

      {/* Floating Cart Bar di Bawah Layar */}
      {totalItems > 0 && isStoreOpen && (
        <div className="fixed bottom-0 inset-x-0 z-30 p-4 bg-gradient-to-t from-slate-900/15 dark:from-slate-950/80 to-transparent pointer-events-none">
          <div className="max-w-2xl mx-auto pointer-events-auto">
            <button
              onClick={() => setIsCheckoutOpen(true)}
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
      )}

      {/* Modal Konfirmasi Order WhatsApp */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 p-6 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                Rincian & Pengiriman
              </h3>
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List Item Keranjang */}
            <div className="py-3.5 space-y-2 border-b border-slate-100 dark:border-slate-800">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {item.name}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500 ml-1.5">
                      x{item.qty}
                    </span>
                  </div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Rp {item.subtotal.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}

              <div className="pt-2 flex items-center justify-between font-extrabold text-base text-slate-900 dark:text-white">
                <span>Total</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  Rp {totalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Form Identitas & Tipe Pengiriman */}
            <form onSubmit={handleSendWhatsApp} className="mt-4 space-y-4">
              {/* Pilihan Tipe Pengiriman */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tipe Pesanan *
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOrderType('DELIVERY')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      orderType === 'DELIVERY'
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    <Truck className="w-4 h-4 shrink-0" />
                    <span>Kirim (Delivery)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOrderType('PICKUP')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      orderType === 'PICKUP'
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    <Store className="w-4 h-4 shrink-0" />
                    <span>Ambil di Toko</span>
                  </button>
                </div>
              </div>

              {/* Info Alamat Toko saat Pickup dipilih */}
              {orderType === 'PICKUP' && store.address && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mb-0.5">
                    Lokasi Pengambilan:
                  </p>
                  <p>{store.address}</p>
                </div>
              )}

              {/* Nama Pemesan */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Pemesan *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Andi"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Alamat Pengiriman (Hanya tampil & wajib jika Delivery) */}
              {orderType === 'DELIVERY' && (
                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Alamat Lengkap Pengiriman *</span>
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Nama jalan, nomor rumah, kelurahan, atau patokan lokasi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              {/* Metode Pembayaran */}
              <div>
                <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <Wallet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Rencana Pembayaran</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'TRANSFER', label: 'Transfer' },
                      { id: 'QRIS', label: 'QRIS' },
                      {
                        id: 'COD',
                        label: orderType === 'PICKUP' ? 'Di Toko' : 'COD',
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPaymentMethod(item.id)}
                      className={`py-2 px-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                        paymentMethod === item.id
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Catatan Tambahan */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {orderType === 'PICKUP'
                    ? 'Estimasi Jam Ambil / Nomor Meja / Catatan (Opsional)'
                    : 'Catatan Pesanan (Opsional)'}
                </label>
                <input
                  type="text"
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder={
                    orderType === 'PICKUP'
                      ? 'Contoh: Ambil jam 12.30, es sedikit'
                      : 'Contoh: Es sedikit, sambal dipisah'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Kirim Pesanan ke WhatsApp</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}