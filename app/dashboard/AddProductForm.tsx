'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Plus,
  Pencil,
  Upload,
  Loader2,
  Trash2,
  Sparkles,
  X,
  ImagePlus,
} from 'lucide-react';
import { ProductItem } from './types';

const parsedMaxMb = Number(process.env.NEXT_PUBLIC_MAX_PRODUCT_IMAGE_MB);
const MAX_IMAGE_SIZE_MB = parsedMaxMb > 0 ? parsedMaxMb : 5;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

interface AddProductFormProps {
  storeId: number;
  isPro: boolean;
  editingProduct: ProductItem | null;
  onCancelEdit: () => void;
  onProductSaved: (product: ProductItem, isEdit: boolean) => void;
}

export default function AddProductForm({
  storeId,
  isPro,
  editingProduct,
  onCancelEdit,
  onProductSaved,
}: AddProductFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formContainerRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [variants, setVariants] = useState<{ name: string; price: string }[]>([]);
  const [description, setDescription] = useState('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [existingImageFileId, setExistingImageFileId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const isEditMode = Boolean(editingProduct);

  function resetForm() {
    setName('');
    setPrice('');
    setCompareAtPrice('');
    setVariants([]);
    setDescription('');
    setSelectedFile(null);
    setPreviewUrl(null);
    setExistingImageUrl(null);
    setExistingImageFileId(null);
    setFormError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  useEffect(() => {
    if (editingProduct) {
      setFormError('');
      setName(editingProduct.name);
      setPrice(String(editingProduct.price));
      setCompareAtPrice(
        editingProduct.compare_at_price ? String(editingProduct.compare_at_price) : ''
      );
      setVariants(
        Array.isArray(editingProduct.variants)
          ? editingProduct.variants.map((v) => ({
              name: v.name,
              price: String(v.price),
            }))
          : []
      );
      setDescription(editingProduct.description || '');
      setSelectedFile(null);
      setExistingImageUrl(editingProduct.image_url);
      setExistingImageFileId(editingProduct.image_file_id);
      setPreviewUrl(
        editingProduct.image_url
          ? `${editingProduct.image_url}?tr=w-240,h-240,c-at_max,f-webp`
          : null
      );
      if (fileInputRef.current) fileInputRef.current.value = '';

      formContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      resetForm();
    }
  }, [editingProduct]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('File harus berupa gambar (JPG, PNG, atau WebP)');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setFormError(`Ukuran gambar maksimal ${MAX_IMAGE_SIZE_MB} MB`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setFormError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleRemovePhoto() {
    setSelectedFile(null);
    setPreviewUrl(null);
    setExistingImageUrl(null);
    setExistingImageFileId(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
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
      let imageUrl: string | null = existingImageUrl;
      let imageFileId: string | null = existingImageFileId;

      if (selectedFile) {
        const uploaded = await uploadToImageKit(selectedFile);
        imageUrl = uploaded.url;
        imageFileId = uploaded.fileId;
      }

      const formattedVariants = variants
        .filter((v) => v.name.trim() && v.price !== '')
        .map((v) => ({ name: v.name.trim(), price: Number(v.price) }));

      const res = await fetch('/api/products', {
        method: isEditMode ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingProduct?.id,
          name: name.trim(),
          price: Number(price),
          compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
          variants: formattedVariants.length > 0 ? formattedVariants : null,
          description: description.trim(),
          imageUrl,
          imageFileId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Gagal menyimpan produk');
        setSubmitting(false);
        return;
      }

      const savedProduct: ProductItem = {
        ...data.product,
        is_available: editingProduct ? editingProduct.is_available : 1,
      };

      onProductSaved(savedProduct, isEditMode);

      if (isEditMode) {
        onCancelEdit();
      } else {
        resetForm();
      }
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      ref={formContainerRef}
      className={`bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border transition-colors ${
        isEditMode
          ? 'border-emerald-400 dark:border-emerald-600 ring-2 ring-emerald-500/15'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Header Form */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-base">
          {isEditMode ? (
            <>
              <Pencil className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Edit Produk</span>
            </>
          ) : (
            <>
              <Plus className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>Tambah Produk Baru</span>
            </>
          )}
        </h2>

        {isEditMode && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Batal</span>
          </button>
        )}
      </div>

      {formError && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400 text-xs">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Upload Foto Ringkas & Rapi */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Foto Produk <span className="font-normal text-slate-400">(Opsional)</span>
          </label>

          {previewUrl ? (
            <div className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60">
              <img
                src={previewUrl}
                alt="Preview"
                className="w-16 h-16 object-cover rounded-lg border border-slate-200 dark:border-slate-700 shrink-0"
              />
              <div className="flex flex-col gap-1.5 min-w-0">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                  {selectedFile ? selectedFile.name : 'Foto terpasang'}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
                  >
                    <ImagePlus className="w-3 h-3" />
                    Ganti
                  </button>
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-3 border border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 rounded-xl p-3 cursor-pointer transition bg-slate-50/80 dark:bg-slate-800/50"
            >
              <div className="w-11 h-11 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5 text-slate-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Pilih foto produk
                </p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  JPG, PNG, WebP (Maks. {MAX_IMAGE_SIZE_MB}MB)
                </p>
              </div>
            </div>
          )}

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
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Nama Produk / Menu *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Es Kopi Susu Gula Aren"
            className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Harga Jual & Harga Coret */}
        <div className="grid grid-cols-2 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 truncate">
              Harga Jual (Rp) *
            </label>
            <input
              type="number"
              required
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="18000"
              className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 truncate">
              Harga Coret <span className="font-normal text-slate-400">(Opsional)</span>
            </label>
            <input
              type="number"
              min={0}
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              placeholder="22000"
              className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Varian Produk (Khusus PRO) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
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
          ) : variants.length > 0 ? (
            <div className="space-y-2">
              {variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_92px_32px] gap-1.5 items-center">
                  <input
                    type="text"
                    required
                    value={v.name}
                    onChange={(e) => handleVariantChange(idx, 'name', e.target.value)}
                    placeholder="Contoh: Large"
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    value={v.price}
                    onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                    placeholder="Harga"
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveVariant(idx)}
                    className="h-9 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                    title="Hapus varian"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Deskripsi */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Deskripsi Singkat
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Espresso arabika + susu segar + gula aren asli"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
          />
        </div>

        <div className="pt-1 flex items-center gap-2">
          {isEditMode && (
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={submitting}
              className="py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm transition cursor-pointer"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting
              ? 'Menyimpan...'
              : isEditMode
              ? 'Simpan Perubahan'
              : 'Simpan Produk'}
          </button>
        </div>
      </form>
    </div>
  );
}