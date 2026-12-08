'use client';

import { useState, useRef } from 'react';
import { Plus, Upload, Loader2, Trash2, Sparkles } from 'lucide-react';
import { ProductItem } from './types';

interface AddProductFormProps {
  storeId: number;
  isPro: boolean;
  onProductAdded: (product: ProductItem) => void;
}

export default function AddProductForm({
  storeId,
  isPro,
  onProductAdded,
}: AddProductFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [variants, setVariants] = useState<{ name: string; price: string }[]>([]);
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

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

  function handleAddVariantRow() {
    if (!isPro) return;
    setVariants((prev) => [...prev, { name: '', price: price || '' }]);
  }

  function handleVariantChange(index: number, field: 'name' | 'price', val: string) {
    setVariants((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: val } : item))
    );
  }

  function handleRemoveVariant(index: number) {
    setVariants((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function uploadToImageKit(file: File) {
    const authRes = await fetch('/api/imagekit/auth');
    if (!authRes.ok) throw new Error('Gagal mendapatkan token upload gambar');
    const { token, expire, signature } = await authRes.json();

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', `prod_${storeId}_${Date.now()}_${file.name}`);
    formData.append('folder', `/katalog-wa/store-${storeId}`);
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

  async function handleSubmit(e: React.FormEvent) {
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

      const formattedVariants = variants
        .filter((v) => v.name.trim() && v.price !== '')
        .map((v) => ({ name: v.name.trim(), price: Number(v.price) }));

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          price: Number(price),
          compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
          variants: formattedVariants.length > 0 ? formattedVariants : null,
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

      onProductAdded(data.product);
      setName('');
      setPrice('');
      setCompareAtPrice('');
      setVariants([]);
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

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
      <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
        <Plus className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
        <span>Tambah Produk Baru</span>
      </h2>

      {formError && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400 text-xs">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Upload Foto */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Foto Produk (Opsional)
          </label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 rounded-xl p-4 text-center cursor-pointer transition bg-slate-50 dark:bg-slate-800/60"
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Preview"
                className="w-28 h-28 object-cover rounded-lg mx-auto"
              />
            ) : (
              <div className="py-2 text-slate-500 dark:text-slate-400">
                <Upload className="w-6 h-6 mx-auto mb-1 text-slate-400" />
                <span className="text-xs font-medium">Klik untuk pilih foto</span>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                  JPG/PNG/WebP maks 5MB
                </p>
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

        {/* Nama Produk */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Nama Produk / Menu *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Es Kopi Susu Gula Aren"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Harga Jual & Harga Coret */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Harga Jual (Rp) *
            </label>
            <input
              type="number"
              required
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="18000"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Harga Coret (Opsional)
            </label>
            <input
              type="number"
              min={0}
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              placeholder="22000"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Varian Produk (Khusus PRO) */}
        <div className="pt-1">
          <div className="flex items-center justify-between mb-1.5">
            <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Varian / Ukuran</span>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 text-[10px] font-bold">
                <Sparkles className="w-2.5 h-2.5" /> PRO
              </span>
            </label>

            {isPro && (
              <button
                type="button"
                onClick={handleAddVariantRow}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                + Tambah Varian
              </button>
            )}
          </div>

          {!isPro ? (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
              Upgrade ke <strong>Merchant PRO</strong> untuk menambahkan opsi ukuran, level, atau rasa dengan harga berbeda.
            </p>
          ) : (
            <div className="space-y-2">
              {variants.map((v, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={v.name}
                    onChange={(e) => handleVariantChange(idx, 'name', e.target.value)}
                    placeholder="Contoh: Large"
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    value={v.price}
                    onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                    placeholder="Harga"
                    className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveVariant(idx)}
                    className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Deskripsi */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Deskripsi Singkat
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Espresso arabika + susu segar + gula aren asli"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
  );
}