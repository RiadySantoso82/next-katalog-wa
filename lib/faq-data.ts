export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Apakah membuat toko di KatalogWA benar-benar gratis?',
    answer:
      'Ya. Anda bisa mendaftar dan menggunakan Paket Starter Gratis selamanya tanpa kartu kredit. Paket Gratis mencakup hingga 10 produk aktif, QR Code katalog siap cetak, harga coret, tampilan QRIS/rekening toko, serta checkout otomatis ke WhatsApp.',
  },
  {
    question: 'Apakah KatalogWA memotong komisi dari setiap pesanan pelanggan?',
    answer:
      'Tidak sama sekali (0% komisi). Uang hasil penjualan produk langsung masuk ke rekening bank atau QRIS milik toko Anda. KatalogWA hanya mengenakan biaya berlangganan flat Rp 49.000/bulan jika Anda memilih upgrade ke Paket Merchant PRO.',
  },
  {
    question: 'Apakah pembeli harus install aplikasi untuk memesan?',
    answer:
      'Tidak perlu. Pelanggan cukup membuka link katalog toko Anda (atau scan QR Code) langsung dari browser HP, memilih produk beserta variannya, lalu klik tombol Pesan WA untuk mengirim rincian pesanan yang sudah terhitung otomatis.',
  },
  {
    question: 'Apa saja keuntungan upgrade ke Paket Merchant PRO?',
    answer:
      'Dengan Rp 49.000/bulan, Anda mendapatkan kuota upload produk tanpa batas (unlimited), fitur varian produk multi-harga (seperti ukuran S/M/L atau pilihan rasa), serta penghapusan badge watermark KatalogWA sehingga katalog tampil 100% atas nama brand usaha Anda.',
  },
  {
    question: 'Bagaimana cara mengaktifkan atau memperpanjang Paket PRO?',
    answer:
      'Masuk ke Dashboard Pengelola Toko lalu klik tombol "Upgrade PRO". Pembayaran mendukung QRIS dan Virtual Account berbagai bank yang terverifikasi otomatis 24/7, dan nota pembayaran digital langsung dikirim ke email Anda.',
  },
  {
    question: 'Bisakah saya menutup toko sementara saat sedang libur atau kehabisan bahan?',
    answer:
      'Bisa. Di bagian atas Dashboard tersedia tombol status "Toko Buka / Toko Tutup". Saat diubah menjadi Toko Tutup, pengunjung tetap bisa melihat menu tetapi tombol pemesanan sementara dinonaktifkan hingga Anda membukanya kembali.',
  },
];