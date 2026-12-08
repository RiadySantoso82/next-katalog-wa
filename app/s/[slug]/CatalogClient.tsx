'use client';

import { useState, useMemo } from 'react';
import {
  Store,
  Search,
  Plus,
  Minus,
  ShoppingBag,
  MessageCircle,
  X,
  ImageIcon,
} from 'lucide-react';

interface StorePublic {
  id: number;
  name: string;
  slug: string;
  whatsappNumber: string;
  description: string;
}

interface ProductPublic {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: number;
}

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
  const [customerNote, setCustomerNote] = useState('');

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

  function handleSendWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    if (cartItems.length === 0) return;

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
    lines.push(`Nama: ${customerName.trim() || '-'}`);
    if (customerNote.trim()) {
      lines.push(`Catatan / Alamat / Meja: ${customerNote.trim()}`);
    }

    const encodedMessage = encodeURIComponent(lines.join('\n'));
    const waUrl = `https://wa.me/${store.whatsappNumber}?text=${encodedMessage}`;

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      {/* Header Profil Toko */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Store className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-lg text-slate-900 truncate">
                {store.name}
              </h1>
              {store.description ? (
                <p className="text-xs text-slate-500 truncate">{store.description}</p>
              ) : (
                <p className="text-xs text-emerald-600 font-medium">
                  Pilih produk lalu kirim pesanan ke WhatsApp
                </p>
              )}
            </div>
          </div>

          {/* Kolom Pencarian */}
          <div className="mt-3.5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu atau produk..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-100 border border-transparent focus:bg-white focus:border-emerald-500 text-sm focus:outline-none transition"
            />
          </div>
        </div>
      </header>

      {/* Daftar Katalog Produk */}
      <main className="max-w-2xl mx-auto px-4 pt-5">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <p className="text-sm font-medium text-slate-600">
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
                  className={`bg-white rounded-2xl border border-slate-200 p-3.5 flex gap-3.5 transition ${
                    isOutOfStock ? 'opacity-60' : ''
                  }`}
                >
                  {/* Thumbnail Gambar dari ImageKit */}
                  <div className="w-24 h-24 rounded-xl bg-slate-100 overflow-hidden shrink-0 relative">
                    {product.image_url ? (
                      <img
                        src={`${product.image_url}?tr=w-240,h-240,c-at_max,f-webp`}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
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
                      <h2 className="font-bold text-slate-900 text-sm line-clamp-2 leading-snug">
                        {product.name}
                      </h2>
                      {product.description && (
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                          {product.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="font-extrabold text-emerald-600 text-sm">
                        Rp {product.price.toLocaleString('id-ID')}
                      </span>

                      {!isOutOfStock && (
                        <div>
                          {qty === 0 ? (
                            <button
                              onClick={() => addToCart(product.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-xs transition cursor-pointer"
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
      {totalItems > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-30 p-4 bg-gradient-to-t from-slate-900/10 to-transparent pointer-events-none">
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
        <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-2xl p-6 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900">Rincian Pesanan</h3>
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List Item Keranjang */}
            <div className="py-4 space-y-2.5 border-b border-slate-100">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div>
                    <span className="font-semibold text-slate-800">{item.name}</span>
                    <span className="text-slate-400 ml-1.5">x{item.qty}</span>
                  </div>
                  <span className="font-semibold text-slate-700">
                    Rp {item.subtotal.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}

              <div className="pt-2 flex items-center justify-between font-extrabold text-base text-slate-900">
                <span>Total</span>
                <span className="text-emerald-600">
                  Rp {totalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Form Identitas Singkat */}
            <form onSubmit={handleSendWhatsApp} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Pemesan *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Andi"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor Meja / Alamat / Catatan (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Contoh: Meja No. 4, es sedikit / Kirim ke Jl. Merdeka No. 10"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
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