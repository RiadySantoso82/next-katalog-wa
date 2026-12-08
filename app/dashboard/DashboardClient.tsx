'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Store,
  Plus,
  Trash2,
  ExternalLink,
  Copy,
  Check,
  Upload,
  Sparkles,
  LogOut,
  Loader2,
  ImageIcon,
} from 'lucide-react';

import ThemeToggle from '@/components/ThemeToggle';

interface StoreInfo {
  id: number;
  name: string;
  slug: string;
  whatsappNumber: string;
  planType: string;
  planExpiresAt: string | null;
}

interface ProductItem {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  image_file_id: string | null;
  is_available: number;
}

export default function DashboardClient({
  store,
  initialProducts,
  appUrl,
}: {
  store: StoreInfo;
  initialProducts: ProductItem[];
  appUrl: string;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [copied, setCopied] = useState(false);
  const [upgrading, setUpgrading] = useState(false);

  // State Form Tambah Produk
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const publicCatalogUrl = `${appUrl}/s/${store.slug}`;

  function handleCopyLink() {
    navigator.clipboard.writeText(publicCatalogUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setFormError('Ukuran gambar maksimal 5 MB');
      return;
    }

    setFormError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  // Upload langsung dari browser ke ImageKit.io
  async function uploadToImageKit(file: File) {
    const authRes = await fetch('/api/imagekit/auth');
    if (!authRes.ok) throw new Error('Gagal mendapatkan token upload gambar');
    const { token, expire, signature } = await authRes.json();

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', `prod_${store.id}_${Date.now()}_${file.name}`);
    formData.append('folder', `/katalog-wa/store-${store.id}`);
    formData.append('publicKey', process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!);
    formData.append('signature', signature);
    formData.append('expire', String(expire));
    formData.append('token', token);

    const uploadRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      body: formData,
    });

    const uploadData = await uploadRes.json();
    if (!uploadRes.ok || !uploadData.url) {
      throw new Error(uploadData.message || 'Gagal mengunggah gambar ke ImageKit');
    }

    return {
      url: uploadData.url as string,
      fileId: uploadData.fileId as string,
    };
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      let imageUrl: string | null = null;
      let imageFileId: string | null = null;

      if (selectedFile) {
        const uploaded = await uploadToImageKit(selectedFile);
        imageUrl = uploaded.url;
        imageFileId = uploaded.fileId;
      }

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          price: Number(price),
          description,
          imageUrl,
          imageFileId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Gagal menambah produk');
        setSubmitting(false);
        return;
      }

      setProducts((prev) => [data.product, ...prev]);
      setName('');
      setPrice('');
      setDescription('');
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setSubmitting(false);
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
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Header Dashboard */}
      <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-tight">
                {store.name}
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Dashboard Pengelola Toko
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            <a
              href={`/s/${store.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lihat Toko</span>
            </a>

            <button
              onClick={handleLogout}
              title="Keluar"
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {/* Banner Link Katalog Publik & Status Paket */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Link Katalog Publik Anda
              </p>
              <p className="mt-1.5 text-sm font-medium text-slate-800 break-all bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                {publicCatalogUrl}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Salin Link</span>
                  </>
                )}
              </button>

              <Link
                href={`/s/${store.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white transition"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Buka Katalog</span>
              </Link>
            </div>
          </div>

          {/* Kartu Upgrade Paket */}
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 rounded-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-emerald-100 text-xs font-semibold">
                <Sparkles className="w-4 h-4" />
                <span>STATUS LANGGANAN</span>
              </div>
              {store.planType === 'PRO' ? (
                <>
                  <h2 className="text-xl font-bold mt-1">Merchant PRO Aktif</h2>
                  <p className="text-xs text-emerald-100 mt-1">
                    Berlaku s/d{' '}
                    {store.planExpiresAt
                      ? new Date(store.planExpiresAt).toLocaleDateString('id-ID')
                      : '-'}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-xl font-bold mt-1">Starter Gratis</h2>
                  <p className="text-xs text-emerald-100 mt-1">
                    Terpakai {products.length} / 10 produk gratis.
                  </p>
                </>
              )}
            </div>

            <button
              onClick={handleUpgradePro}
              disabled={upgrading}
              className="mt-4 w-full py-2.5 px-3 rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              {upgrading && <Loader2 className="w-4 h-4 animate-spin" />}
              {store.planType === 'PRO'
                ? 'Perpanjang PRO (Rp49.000)'
                : 'Upgrade PRO — Rp49.000/bln'}
            </button>
          </div>
        </div>

        {/* Grid Utama: Form Tambah Produk + Daftar Produk */}
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          {/* Form Tambah Produk */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
              <Plus className="w-5 h-5 text-emerald-600" />
              <span>Tambah Produk Baru</span>
            </h2>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddProduct} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Foto Produk (Opsional)
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-4 text-center cursor-pointer transition bg-slate-50"
                >
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-28 h-28 object-cover rounded-lg mx-auto"
                    />
                  ) : (
                    <div className="py-2 text-slate-500">
                      <Upload className="w-6 h-6 mx-auto mb-1 text-slate-400" />
                      <span className="text-xs font-medium">Klik untuk pilih foto</span>
                      <p className="text-[11px] text-slate-400 mt-0.5">JPG/PNG/WebP maks 5MB</p>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Produk / Menu *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Es Kopi Susu Gula Aren"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Harga (Rp) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="18000"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Espresso arabika + susu segar + gula aren asli"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Mengunggah & Menyimpan...' : 'Simpan Produk'}
              </button>
            </form>
          </div>

          {/* Daftar Produk */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200">
            <h2 className="font-bold text-slate-900 mb-4">
              Daftar Produk ({products.length})
            </h2>

            {products.length === 0 ? (
              <div className="text-center py-12 text-slate-400 border border-dashed border-slate-200 rounded-xl">
                <ImageIcon className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-medium text-slate-600">Belum ada produk</p>
                <p className="text-xs mt-1">
                  Tambahkan produk pertama Anda melalui form di samping.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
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
                          className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-900 text-sm truncate">
                          {product.name}
                        </h3>
                        <p className="text-emerald-600 font-bold text-sm mt-0.5">
                          Rp {product.price.toLocaleString('id-ID')}
                        </p>
                        {product.description && (
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {product.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleToggleStock(product)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          product.is_available === 1
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {product.is_available === 1 ? 'Tersedia' : 'Habis'}
                      </button>

                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition cursor-pointer"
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
        </div>
      </main>
    </div>
  );
}