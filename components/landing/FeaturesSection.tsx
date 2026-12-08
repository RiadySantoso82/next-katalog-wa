import {
  MessageCircle,
  Smartphone,
  Zap,
  QrCode,
  Percent,
  Layers,
  CreditCard,
  ShieldCheck,
  Store,
} from 'lucide-react';

const FEATURES = [
  {
    icon: MessageCircle,
    title: 'Format Order WhatsApp Otomatis',
    description:
      'Sistem menghitung total belanja, varian, tipe pengiriman (Delivery/Pickup), dan catatan pembeli menjadi teks chat rapi siap proses.',
  },
  {
    icon: QrCode,
    title: 'QR Code Katalog Siap Cetak',
    description:
      'Unduh QR Code katalog resolusi tinggi sekali klik untuk dipasang di meja kasir, kemasan produk, atau brosur toko.',
  },
  {
    icon: CreditCard,
    title: 'Tampilkan QRIS & Rekening Toko',
    description:
      'Unggah foto QRIS dan info rekening bank Anda agar pembeli bisa langsung scan atau salin nomor rekening saat checkout.',
  },
  {
    icon: Percent,
    title: 'Harga Coret & Badge Diskon Otomatis',
    description:
      'Atur harga promo dan harga normal untuk memunculkan label diskon (-%) secara otomatis di kartu produk katalog.',
  },
  {
    icon: Layers,
    title: 'Varian Produk Multi-Opsi (PRO)',
    description:
      'Tambahkan pilihan ukuran, rasa, atau level pedas dengan harga berbeda per varian dalam satu tampilan produk yang ringkas.',
  },
  {
    icon: Zap,
    title: 'Kontrol Stok & Status Buka/Tutup Toko',
    description:
      'Tandai menu habis dalam satu klik atau tutup katalog sementara saat toko sedang istirahat tanpa menghapus daftar produk.',
  },
  {
    icon: Smartphone,
    title: 'Mobile-First & Mode Gelap (Dark Mode)',
    description:
      'Tampilan ringan, nyaman di layar HP pelanggan, dilengkapi pencari menu instan dan dukungan Light/Dark Mode otomatis.',
  },
  {
    icon: Store,
    title: 'Profil Lengkap & Auto-Save Pembeli',
    description:
      'Tampilkan logo, jam operasional, dan alamat pickup toko. Data alamat pembeli tersimpan otomatis untuk repeat order lebih cepat.',
  },
  {
    icon: ShieldCheck,
    title: '0% Potongan Komisi Transaksi',
    description:
      'Pembeli bertransaksi langsung ke QRIS atau rekening pribadi Anda. 100% omzet penjualan masuk utuh tanpa potongan platform.',
  },
];

export default function FeaturesSection() {
  return (
    <section id="fitur" className="py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Dirancang Khusus untuk Kecepatan Transaksi UMKM
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2.5">
            Menggantikan daftar menu PDF atau foto panjang yang sering membuat pembeli bingung bertanya harga dan ongkir.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1.5">
                  {feat.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}