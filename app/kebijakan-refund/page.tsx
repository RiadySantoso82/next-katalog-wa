import type { Metadata } from 'next';
import LegalPageLayout from '@/components/landing/LegalPageLayout';
import { SITE_INFO } from '@/lib/site-info';

export const metadata: Metadata = {
  title: 'Kebijakan Refund — KatalogWA',
  description: 'Prosedur dan ketentuan pengembalian dana langganan dan transaksi di KatalogWA.',
};

export default function KebijakanRefundPage() {
  return (
    <LegalPageLayout
      title="Kebijakan Pengembalian Dana (Refund)"
      subtitle="Prosedur pengajuan pengembalian dana untuk biaya langganan Merchant PRO maupun transaksi belanja katalog."
      lastUpdated="1 Desember 2026"
    >
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Pengembalian Dana Biaya Langganan Merchant PRO</h2>
        <p>
          Pembayaran paket langganan <strong>Merchant PRO (Rp 49.000/bulan)</strong> diproses secara otomatis untuk mengaktifkan fitur premium akun toko Anda. Pengembalian dana (<em>refund</em>) biaya langganan dapat diajukan apabila memenuhi salah satu kondisi berikut:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong>Pembayaran Ganda (Double Payment):</strong> Terjadi pendebetan atau pembayaran lebih dari satu kali untuk periode perpanjangan yang sama akibat gangguan sistem.</li>
          <li><strong>Kegagalan Aktivasi Sistem:</strong> Pembayaran telah berstatus berhasil/lunas pada payment gateway, namun status paket PRO pada akun toko tidak aktif dalam waktu 1x24 jam setelah bukti bayar dilaporkan.</li>
          <li><strong>Gangguan Layanan Berkepanjangan:</strong> Terjadi kegagalan fungsi utama sistem {SITE_INFO.brandName} secara menyeluruh selama lebih dari 72 jam berturut-turut yang disebabkan oleh sisi server kami.</li>
        </ul>
        <p className="pt-1 text-slate-600 dark:text-slate-400">
          <em>Catatan:</em> Pengembalian dana tidak berlaku apabila akun sudah menggunakan fitur PRO (mengunggah lebih dari 10 produk atau menggunakan varian produk) kemudian membatalkan langganan di tengah masa aktif berjalan.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Prosedur &amp; Waktu Proses Refund Langganan</h2>
        <ol className="list-decimal pl-5 space-y-1.5">
          <li>Kirimkan permohonan refund melalui email ke <strong>{SITE_INFO.supportEmail}</strong> atau WhatsApp layanan pelanggan di <strong>{SITE_INFO.phoneDisplay}</strong> maksimal <strong>3 hari kalender</strong> sejak tanggal transaksi.</li>
          <li>Sertakan <strong>Nomor Order / Referensi Pembayaran</strong>, email akun terdaftar, dan bukti transfer/pembayaran.</li>
          <li>Tim kami akan memverifikasi laporan dalam waktu maksimal <strong>2 hari kerja</strong>.</li>
          <li>Jika disetujui, dana akan ditransfer kembali ke rekening bank atau e-wallet pengirim dalam waktu <strong>3–5 hari kerja</strong> (dipotong biaya administrasi transfer antarbank apabila ada).</li>
        </ol>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Pengembalian Dana Pembelian Produk ke Toko (Merchant)</h2>
        <p>
          Karena {SITE_INFO.brandName} tidak menampung dana pembayaran pesanan produk (pembayaran pembeli dikirim langsung ke rekening bank atau QRIS milik masing-masing Merchant), maka seluruh permohonan pembatalan pesanan, penukaran barang, maupun pengembalian dana belanja diproses langsung oleh <strong>Merchant pemilik toko</strong> melalui kontak WhatsApp toko yang tertera pada katalog terkait.
        </p>
      </section>
    </LegalPageLayout>
  );
}