const STEPS = [
  {
    step: '1',
    title: 'Daftarkan Nama Toko',
    description:
      'Buat akun gratis, masukkan nama usaha dan nomor WhatsApp aktif Anda untuk mendapatkan link katalog khusus toko.',
  },
  {
    step: '2',
    title: 'Upload Foto & Harga Produk',
    description:
      'Unggah foto produk atau menu langsung dari galeri HP. Gambar otomatis dikompres agar katalog terbuka super cepat.',
  },
  {
    step: '3',
    title: 'Sebar Link & Terima Order',
    description:
      'Tempel link di bio media sosial atau cetak QR Code di meja kasir. Pembeli pilih menu, dan rincian order langsung masuk ke WA Anda.',
  },
];

export default function HowItWorksSection() {
  return (
    <section id="cara-kerja" className="py-20 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Mulai Jualan dalam 3 Langkah Sederhana
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2.5">
            Tidak perlu keahlian coding atau desain. Semua bisa dikelola langsung dari browser HP Anda.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800"
            >
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center mb-4">
                {item.step}
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}