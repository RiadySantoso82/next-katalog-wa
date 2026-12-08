'use client';

import { useState, useRef } from 'react';
import { X, Upload, Loader2, Store } from 'lucide-react';

export interface StoreSettingsData {
  id: number;
  name: string;
  slug: string;
  whatsappNumber: string;
  description: string;
  address: string;
  openingHours: string;
  logoUrl: string | null;
  isOpen: number;
}

export default function StoreSettingsModal({
  isOpen,
  onClose,
  store,
  onSaved,
}: {
  isOpen: boolean;
  onClose: () => void;
  store: StoreSettingsData;
  onSaved: (updated: Partial<StoreSettingsData>) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(store.name);
  const [whatsappNumber, setWhatsappNumber] = useState(store.whatsappNumber);
  const [description, setDescription] = useState(store.description || '');
  const [address, setAddress] = useState(store.address || '');
  const [openingHours, setOpeningHours] = useState(store.openingHours || '');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(store.logoUrl);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('Ukuran logo maksimal 3 MB');
      return;
    }
    setError('');
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  async function uploadLogoToImageKit(file: File) {
    const authRes = await fetch('/api/imagekit/auth');
    if (!authRes.ok) throw new Error('Gagal mendapatkan token upload');
    const { token, expire, signature } = await authRes.json();

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', `logo_${store.id}_${Date.now()}_${file.name}`);
    formData.append('folder', `/katalog-wa/store-${store.id}`);
    formData.append('publicKey', process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!);
    formData.append('signature', signature);
    formData.append('expire', String(expire));
    formData.append('token', token);

    const uploadRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await uploadRes.json();
    if (!uploadRes.ok || !data.url) {
      throw new Error(data.message || 'Gagal mengunggah logo');
    }
    return { url: data.url as string, fileId: data.fileId as string };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      let logoUrl = store.logoUrl;
      let logoFileId: string | null = null;

      if (logoFile) {
        const uploaded = await uploadLogoToImageKit(logoFile);
        logoUrl = uploaded.url;
        logoFileId = uploaded.fileId;
      }

      const res = await fetch('/api/store', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          whatsappNumber,
          description,
          address,
          openingHours,
          logoUrl,
          logoFileId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan profil toko');
        setSaving(false);
        return;
      }

      onSaved({
        name: name.trim(),
        whatsappNumber: whatsappNumber.trim(),
        description: description.trim(),
        address: address.trim(),
        openingHours: openingHours.trim(),
        logoUrl,
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 p-6 max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <Store className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>Pengaturan Profil Toko</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {/* Upload Logo */}
          <div className="flex items-center gap-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-16 h-16 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden cursor-pointer shrink-0 hover:border-emerald-500 transition"
            >
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="Logo Toko"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Upload className="w-5 h-5 text-slate-400" />
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                {logoPreview ? 'Ganti Logo Toko' : 'Unggah Logo Toko'}
              </button>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Rasio 1:1 (persegi), JPG/PNG/WebP maks 3MB.
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              className="hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nama Toko *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nomor WhatsApp Penerima Order *
            </label>
            <input
              type="tel"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tagline / Deskripsi Singkat
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: Kopi susu kekinian & pastry fresh setiap hari"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Jam Operasional
            </label>
            <input
              type="text"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              placeholder="Contoh: Senin - Minggu, 09.00 - 21.00 WIB"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Alamat Toko (Untuk Pengambilan / Pickup)
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Contoh: Jl. Gatot Subroto No. 45, Medan"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </form>
      </div>
    </div>
  );
}