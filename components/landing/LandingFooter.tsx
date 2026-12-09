import Link from 'next/link';
import { Store, Mail, Phone, MapPin } from 'lucide-react';
import { SITE_INFO } from '@/lib/site-info';

export default function LandingFooter() {
  return (
    <footer className="bg-slate-950 text-slate-400 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid gap-8 md:grid-cols-12 pb-10 border-b border-slate-800/80">
        {/* Brand */}
        <div className="md:col-span-5 space-y-3">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-white text-base">
              Katalog<span className="text-emerald-400">WA</span>
            </span>
          </Link>
          <p className="text-xs leading-relaxed text-slate-400 max-w-sm">
            Platform Katalog Digital &amp; Order WhatsApp untuk membantu UMKM Indonesia menerima pesanan lebih cepat tanpa potongan komisi transaksi.
          </p>
        </div>

        {/* Informasi & Legal */}
        <div className="md:col-span-3 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Informasi &amp; Bantuan
          </h3>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/faq" className="hover:text-emerald-400 transition">
                FAQ (Tanya Jawab)
              </Link>
            </li>
            <li>
              <Link href="/syarat-ketentuan" className="hover:text-emerald-400 transition">
                Syarat &amp; Ketentuan
              </Link>
            </li>
            <li>
              <Link href="/kebijakan-refund" className="hover:text-emerald-400 transition">
                Kebijakan Refund
              </Link>
            </li>
            <li>
              <Link href="/kontak" className="hover:text-emerald-400 transition">
                Kontak Kami
              </Link>
            </li>
          </ul>
        </div>

        {/* Kontak Usaha */}
        <div className="md:col-span-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Kontak Usaha
          </h3>
          <ul className="space-y-2 text-xs">
            <li className="flex items-start gap-2">
              <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <a href={`mailto:${SITE_INFO.supportEmail}`} className="hover:text-emerald-400 transition">
                {SITE_INFO.supportEmail}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <a
                href={`https://wa.me/${SITE_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-emerald-400 transition"
              >
                {SITE_INFO.phoneDisplay}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{SITE_INFO.address}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <p>© {new Date().getFullYear()} {SITE_INFO.brandName}. Seluruh hak cipta dilindungi.</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/syarat-ketentuan" className="hover:text-white transition">
            Syarat &amp; Ketentuan
          </Link>
          <Link href="/kebijakan-refund" className="hover:text-white transition">
            Kebijakan Refund
          </Link>
          <Link href="/faq" className="hover:text-white transition">
            FAQ
          </Link>
          <Link href="/kontak" className="hover:text-white transition">
            Kontak
          </Link>
        </div>
      </div>
    </footer>
  );
}