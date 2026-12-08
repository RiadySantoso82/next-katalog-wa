'use client';

import { useState, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Store,
  Truck,
  MapPin,
  Wallet,
  Download,
  Copy,
  Check,
  QrCode,
  Building2,
} from 'lucide-react';
import { StorePublic, CartItem, OrderType, PaymentMethod } from './types';

const CUSTOMER_STORAGE_KEY = 'katalogwa_customer_profile';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StorePublic;
  cartItems: CartItem[];
  totalAmount: number;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  store,
  cartItems,
  totalAmount,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState<OrderType>('DELIVERY');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('TRANSFER');
  const [customerNote, setCustomerNote] = useState('');
  const [copiedBank, setCopiedBank] = useState(false);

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

  if (!isOpen) return null;

  function getPaymentLabel(method: PaymentMethod) {
    switch (method) {
      case 'TRANSFER':
        return 'Transfer Bank';
      case 'QRIS':
        return 'QRIS';
      case 'COD':
        return orderType === 'PICKUP'
          ? 'Bayar di Toko (Tunai)'
          : 'COD / Bayar di Tempat';
    }
  }

  async function handleCopyBankInfo() {
    if (!store.bankInfo) return;
    try {
      await navigator.clipboard.writeText(store.bankInfo);
      setCopiedBank(true);
      setTimeout(() => setCopiedBank(false), 2000);
    } catch {
      // Fallback jika clipboard diblokir browser
    }
  }

  function handleSendWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    if (cartItems.length === 0 || store.isOpen !== 1) return;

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
      const variantLabel = item.variantName ? ` [${item.variantName}]` : '';
      lines.push(
        `${index + 1}. *${item.name}${variantLabel}* (${item.qty}x) — Rp ${item.subtotal.toLocaleString('id-ID')}`
      );
    });

    lines.push('');
    lines.push(`*Total Pesanan: Rp ${totalAmount.toLocaleString('id-ID')}*`);
    lines.push('------------------------');
    lines.push(`*Nama Pemesan:* ${customerName.trim()}`);
    lines.push(
      `*Tipe Pesanan:* ${
        orderType === 'DELIVERY'
          ? 'Kirim ke Alamat (Delivery)'
          : 'Ambil di Toko (Pickup)'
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
    <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 p-6 max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">
            Rincian & Pengiriman
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List Item Keranjang */}
        <div className="py-3.5 space-y-2 border-b border-slate-100 dark:border-slate-800">
          {cartItems.map((item) => (
            <div
              key={item.cartKey}
              className="flex items-center justify-between text-sm"
            >
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {item.name}
                </span>
                {item.variantName && (
                  <span className="ml-1.5 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium">
                    {item.variantName}
                  </span>
                )}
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

          {orderType === 'PICKUP' && store.address && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-slate-800 dark:text-slate-200 mb-0.5">
                Lokasi Pengambilan:
              </p>
              <p>{store.address}</p>
            </div>
          )}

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

          {/* Kartu QRIS Toko (Tampil jika metode = QRIS dan toko sudah upload qrisUrl) */}
          {paymentMethod === 'QRIS' && store.qrisUrl && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center space-y-2.5">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <QrCode className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Scan QRIS {store.name}</span>
              </div>

              <div className="bg-white p-2.5 rounded-xl inline-block border border-slate-200 shadow-2xs">
                <img
                  src={store.qrisUrl}
                  alt={`QRIS ${store.name}`}
                  className="w-44 h-44 object-contain mx-auto"
                />
              </div>

              <div>
                <a
                  href={store.qrisUrl}
                  download={`QRIS-${store.slug}.png`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Simpan / Unduh QRIS</span>
                </a>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Total bayar{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  Rp {totalAmount.toLocaleString('id-ID')}
                </strong>
                . Setelah scan, kirim bukti bayar di chat WhatsApp.
              </p>
            </div>
          )}

          {/* Kartu Info Rekening (Tampil jika metode = TRANSFER dan toko sudah mengisi bankInfo) */}
          {paymentMethod === 'TRANSFER' && store.bankInfo && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Rekening Tujuan Transfer</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyBankInfo}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  {copiedBank ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs font-mono whitespace-pre-line text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 select-all">
                {store.bankInfo}
              </p>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Silakan kirim bukti transfer saat chat WhatsApp terbuka.
              </p>
            </div>
          )}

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
  );
}