'use client';

import { useState } from 'react';
import {
  X,
  Store,
  Upload,
  Loader2,
  QrCode,
  Trash2,
  Building2,
  MapPin,
  Clock,
  Phone,
} from 'lucide-react';

const MAX_LOGO_SIZE_MB = 3;

const parsedMaxQrisMb = Number(process.env.NEXT_PUBLIC_MAX_QRIS_IMAGE_MB);
const MAX_QRIS_SIZE_MB = parsedMaxQrisMb > 0 ? parsedMaxQrisMb : 3;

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
  qrisUrl?: string | null;
  bankInfo?: string | null;
}

interface StoreSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreSettingsData;
  onSaved: (updated: Partial<StoreSettingsData>) => void;
}

export default function StoreSettingsModal({
  isOpen,
  onClose,
  store,
  onSaved,
}: StoreSettingsModalProps) {
  if (!isOpen) return null;

  return (
    <StoreSettingsDialog
      key={`${store.id}-${store.name}-${store.logoUrl ?? ''}-${store.qrisUrl ?? ''}-${store.bankInfo ?? ''}`}
      onClose={onClose}
      store={store}
      onSaved={onSaved}
    />
  );
}

function StoreSettingsDialog({
  onClose,
  store,
  onSaved,
}: Omit<StoreSettingsModalProps, 'isOpen'>) {
  const [name, setName] = useState(store.name);
  const [whatsappNumber, setWhatsappNumber] = useState(store.whatsappNumber);
  const [description, setDescription] = useState(store.description || '');
  const [address, setAddress] = useState(store.address || '');
  const [openingHours, setOpeningHours] = useState(store.openingHours || '');

  // Logo Toko
  const [logoUrl, setLogoUrl] = useState<string | null>(store.logoUrl);
  const [logoFileId, setLogoFileId] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // QRIS & Rekening Pembayaran Toko
  const [qrisUrl, setQrisUrl] = useState<string | null>(store.qrisUrl ?? null);
  const [qrisFileId, setQrisFileId] = useState<string | null>(null);
  const [removeQris, setRemoveQris] = useState(false);
  const [uploadingQris, setUploadingQris] = useState(false);
  const [bankInfo, setBankInfo] = useState(store.bankInfo || '');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function uploadToImageKit(file: File, folder: string, maxSizeMb: number) {
    if (!file.type.startsWith('image/')) {
      throw new Error('File harus berupa gambar (JPG, PNG, atau WebP)');
    }

    if (file.size > maxSizeMb * 1024 * 1024) {
      throw new Error(`Ukuran gambar maksimal ${maxSizeMb}MB`);
    }

    const authRes = await fetch('/api/imagekit/auth');
    if (!authRes.ok) {
      throw new Error('Gagal mendapatkan token upload');
    }
    const authData = await authRes.json();

    const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
    if (!publicKey) {
      throw new Error('Konfigurasi ImageKit belum lengkap');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', `${Date.now()}-${file.name}`);
    formData.append('publicKey', publicKey);
    formData.append('signature', authData.signature);
    formData.append('expire', String(authData.expire));
    formData.append('token', authData.token);
    formData.append('folder', folder);

    const uploadRes = await fetch(
      'https://upload.imagekit.io/api/v1/files/upload',
      {
        method: 'POST',
        body: formData,
      }
    );

    const uploadData = await uploadRes.json();
    if (!uploadRes.ok) {
      throw new Error(uploadData.message || 'Gagal mengunggah gambar');
    }

    return {
      url: String(uploadData.url),
      fileId: String(uploadData.fileId),
    };
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setError('');
    try {
      const uploaded = await uploadToImageKit(file, '/katalogwa/logos', MAX_LOGO_SIZE_MB);
      setLogoUrl(uploaded.url);
      setLogoFileId(uploaded.fileId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal upload logo');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  }

  async function handleQrisUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingQris(true);
    setError('');
    try {
      const uploaded = await uploadToImageKit(file, '/katalogwa/qris', MAX_QRIS_SIZE_MB);
      setQrisUrl(uploaded.url);
      setQrisFileId(uploaded.fileId);
      setRemoveQris(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal upload gambar QRIS');
    } finally {
      setUploadingQris(false);
      e.target.value = '';
    }
  }

  function handleRemoveQris() {
    setQrisUrl(null);
    setQrisFileId(null);
    setRemoveQris(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !whatsappNumber.trim()) {
      setError('Nama toko dan nomor WhatsApp wajib diisi');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const res = await fetch('/api/store', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          whatsappNumber: whatsappNumber.trim(),
          description: description.trim(),
          address: address.trim(),
          openingHours: openingHours.trim(),
          logoUrl: logoFileId ? logoUrl : undefined,
          logoFileId: logoFileId || undefined,
          qrisUrl: qrisFileId ? qrisUrl : undefined,
          qrisFileId: qrisFileId || undefined,
          removeQris,
          bankInfo: bankInfo.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan pengaturan toko');
        return;
      }

      let cleanWa = whatsappNumber.replace(/\D/g, '');
      if (cleanWa.startsWith('0')) {
        cleanWa = '62' + cleanWa.slice(1);
      }

      onSaved({
        name: name.trim(),
        whatsappNumber: cleanWa,
        description: description.trim(),
        address: address.trim(),
        openingHours: openingHours.trim(),
        logoUrl,
        qrisUrl: removeQris ? null : qrisUrl,
        bankInfo: bankInfo.trim() || null,
      });

      onClose();
    } catch {
      setError('Terjadi kesalahan jaringan saat menyimpan');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 p-6 max-h-[92vh] overflow-y-auto shadow-xl">
        {/* Header Modal */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Pengaturan Profil &amp; Pembayaran
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Atur identitas katalog, QRIS, dan rekening toko
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Logo Toko */}
          <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
            <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Store className="w-7 h-7 text-slate-400" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Logo Toko
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                Format JPG/PNG/WebP, maks. {MAX_LOGO_SIZE_MB}MB
              </p>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition">
                {uploadingLogo ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                    <span>Mengunggah...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{logoUrl ? 'Ganti Logo' : 'Upload Logo'}</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingLogo}
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Nama Toko & WhatsApp */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nama Toko *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama usaha Anda"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>WhatsApp Penerima Order *</span>
              </label>
              <input
                type="tel"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="08123456789"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Tagline / Deskripsi */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tagline / Deskripsi Singkat
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: Kopi susu gula aren & camilan rumahan segar setiap hari"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Jam Operasional & Alamat */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Jam Operasional</span>
              </label>
              <input
                type="text"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                placeholder="Contoh: 08.00 - 21.00 WIB"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Alamat Toko (Pickup)</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Jl. Merdeka No. 10, Medan"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Bagian Metode Pembayaran Toko (QRIS & Rekening Bank) */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3.5">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pembayaran Pelanggan (Opsional)
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Ditampilkan otomatis saat pelanggan memilih QRIS atau Transfer saat checkout.
              </p>
            </div>

            {/* Upload QRIS Toko */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <div className="flex items-start gap-3.5">
                <div className="w-20 h-20 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden shrink-0 p-1">
                  {qrisUrl ? (
                    <img
                      src={qrisUrl}
                      alt="QRIS Toko"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <QrCode className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Gambar QRIS Toko
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                    Upload foto/screenshot kode QRIS toko Anda (maks. {MAX_QRIS_SIZE_MB}MB).
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition">
                      {uploadingQris ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                          <span>Mengunggah...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{qrisUrl ? 'Ganti QRIS' : 'Upload QRIS'}</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingQris}
                        onChange={handleQrisUpload}
                        className="hidden"
                      />
                    </label>

                    {qrisUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveQris}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/70 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Info Rekening Bank */}
            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Info Rekening Transfer Bank</span>
              </label>
              <textarea
                rows={2}
                value={bankInfo}
                onChange={(e) => setBankInfo(e.target.value)}
                placeholder={'Contoh:\nBCA 1234567890 a.n. Budi Santoso\nMandiri 0987654321 a.n. Budi Santoso'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploadingLogo || uploadingQris}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}