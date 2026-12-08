'use client';

import { useState, useRef, useEffect } from 'react';
import { Upload, Loader2, X, ImageIcon } from 'lucide-react';

export interface CategoryItem {
  id: number;
  name: string;
}

export interface ProductData {
  id: number;
  category_id: number | null;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  image_file_id: string | null;
  is_available: number;
}

interface Props {
  storeId: number;
  categories: CategoryItem[];
  editingProduct: ProductData | null;
  onClose: () => void;
  onSaved: (product: ProductData, isEdit: boolean) => void;
}

// Kompresi gambar di sisi client sebelum upload ke ImageKit
async function compressImage(file: File, maxWidth = 1000, quality = 0.82): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);

      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas tidak didukung'));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Gagal mengompres gambar'));
        },
        'image/webp',
        quality
      );
    };
    img.onerror = () => reject(new Error('File gambar tidak valid'));
  });
}

export default function ProductFormModal({
  storeId,
  categories,
  editingProduct,
  onClose,
  onSaved,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [description, setDescription] = useState('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [existingFileId, setExistingFileId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setPrice(String(editingProduct.price));
      setCategoryId(editingProduct.category_id ? String(editingProduct.category_id) : '');
      setDescription(editingProduct.description || '');
      setExistingImageUrl(editingProduct.image_url);
      setExistingFileId(editingProduct.image_file_id);
      setPreviewUrl(
        editingProduct.image_url
          ? `${editingProduct.image_url}?tr=w-400,h-400,c-at_max,f-webp`
          : null
      );
    }
  }, [editingProduct]);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar (JPG, PNG, WebP)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran file mentah maksimal 10 MB');
      return;
    }

    setError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleRemoveImage() {
    setSelectedFile(null);
    setPreviewUrl(null);
    setExistingImageUrl(null);
    setExistingFileId(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function uploadToImageKit(file: File) {
    setStatusText('Mengoptimalkan gambar...');
    const compressedBlob = await compressImage(file);

    setStatusText('Meminta izin upload...');
    const authRes = await fetch('/api/imagekit/auth');
    if (!authRes.ok) throw new Error('Gagal mendapatkan token ImageKit');
    const { token, expire, signature } = await authRes.json();

    setStatusText('Mengunggah ke cloud...');
    const formData = new FormData();
    formData.append('file', compressedBlob, `prod_${storeId}_${Date.now()}.webp`);
    formData.append('fileName', `prod_${storeId}_${Date.now()}.webp`);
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
      throw new Error(uploadData.message || 'Upload gambar gagal');
    }

    return {
      url: uploadData.url as string,
      fileId: uploadData.fileId as string,
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      let finalImageUrl = existingImageUrl;
      let finalFileId = existingFileId;

      if (selectedFile) {
        const uploaded = await uploadToImageKit(selectedFile);
        finalImageUrl = uploaded.url;
        finalFileId = uploaded.fileId;
      }

      setStatusText('Menyimpan ke database...');
      const isEdit = Boolean(editingProduct);

      const res = await fetch('/api/products', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingProduct?.id,
          name,
          price: Number(price),
          categoryId: categoryId ? Number(categoryId) : null,
          description,
          imageUrl: finalImageUrl,
          imageFileId: finalFileId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan produk');
        setSubmitting(false);
        return;
      }

      onSaved(
        {
          ...data.product,
          is_available: editingProduct ? editingProduct.is_available : 1,
        },
        isEdit
      );
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan');
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900">
            {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
          </h3>
          <button
            onClick={onClose}
            disabled={submitting}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          {/* Area Upload Foto */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Foto Produk
            </label>

            {previewUrl ? (
              <div className="relative w-36 h-36 mx-auto rounded-xl overflow-hidden border border-slate-200 group">
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 bg-white text-slate-800 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Ganti
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="px-2.5 py-1 bg-red-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-5 text-center cursor-pointer transition bg-slate-50"
              >
                <Upload className="w-6 h-6 mx-auto mb-1 text-slate-400" />
                <span className="text-xs font-semibold text-slate-600">
                  Klik untuk unggah foto produk
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Otomatis dikompres ke WebP agar ringan
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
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
              placeholder="Contoh: Kopi Susu Gula Aren"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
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
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kategori
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Tanpa Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Deskripsi Singkat
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Komposisi, ukuran porsi, atau pilihan rasa"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{statusText || 'Menyimpan...'}</span>
                </>
              ) : (
                <>
                  <ImageIcon className="w-4 h-4" />
                  <span>{editingProduct ? 'Simpan Perubahan' : 'Simpan Produk'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}