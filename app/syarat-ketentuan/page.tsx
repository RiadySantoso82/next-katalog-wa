import type { Metadata } from 'next';
import LegalPageLayout from '@/components/landing/LegalPageLayout';
import { SITE_INFO } from '@/lib/site-info';

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan — KatalogWA',
  description: 'Aturan penggunaan layanan platform katalog digital dan order WhatsApp KatalogWA.',
};

export default function SyaratKetentuanPage() {
  return (
    <LegalPageLayout
      title="Syarat & Ketentuan Layanan"
      subtitle="Aturan dan ketentuan penggunaan platform KatalogWA bagi pemilik usaha (Merchant) dan pengunjung katalog."
      lastUpdated="1 Desember 2026"
    >
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Definisi &amp; Ruang Lingkup Layanan</h2>
        <p>
          <strong>{SITE_INFO.brandName}</strong> adalah layanan perangkat lunak berbasis cloud (SaaS) yang membantu pelaku UMKM membuat katalog produk digital, mengelola variasi harga, membuat QR Code katalog, serta menyusun format pesanan otomatis menuju aplikasi WhatsApp milik Merchant.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Akun &amp; Kewajiban Merchant</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Merchant wajib mendaftarkan alamat email aktif, nomor WhatsApp yang sah, serta informasi toko yang akurat.</li>
          <li>Merchant bertanggung jawab penuh atas kerahasiaan kata sandi akun serta seluruh aktivitas yang terjadi di dalam dashboard tokonya.</li>
          <li>Merchant dilarang mengunggah produk, gambar, deskripsi, maupun informasi pembayaran yang melanggar hukum Republik Indonesia (termasuk barang terlarang, penipuan, atau pelanggaran hak cipta).</li>
          <li>{SITE_INFO.brandName} berhak menonaktifkan atau menghapus katalog yang terbukti melanggar hukum atau merugikan konsumen tanpa pemberitahuan sebelumnya.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Transaksi Pelanggan &amp; Pembayaran Toko</h2>
        <p>
          Seluruh transaksi jual beli produk antara Pembeli dan Merchant dilakukan secara langsung melalui WhatsApp serta metode pembayaran milik Merchant (Transfer Bank, QRIS toko, atau COD). {SITE_INFO.brandName} tidak menampung dana hasil penjualan produk Merchant dan tidak memungut komisi dari transaksi penjualan tersebut.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Paket Langganan Starter &amp; Merchant PRO</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong>Paket Starter (Gratis):</strong> Diberikan tanpa biaya dengan batas maksimal 10 produk aktif dan menampilkan badge identitas {SITE_INFO.brandName}.</li>
          <li><strong>Paket Merchant PRO (Rp 49.000 / 30 hari):</strong> Memberikan akses produk tanpa batas, fitur varian produk multi-harga, serta penghapusan watermark branding.</li>
          <li>Masa aktif paket PRO berlaku selama 30 (tiga puluh) hari kalender sejak pembayaran terkonfirmasi lunas oleh sistem payment gateway dan dapat diperpanjang kapan saja.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. Batasan Tanggung Jawab</h2>
        <p>
          {SITE_INFO.brandName} berupaya menjaga ketersediaan sistem selama 24/7, namun tidak bertanggung jawab atas kerugian tidak langsung yang timbul akibat gangguan jaringan internet pengguna, gangguan layanan pihak ketiga (WhatsApp/operator seluler), maupun perselisihan pengiriman/kualitas barang antara Merchant dan Pembeli.
        </p>
      </section>
    </LegalPageLayout>
  );
}