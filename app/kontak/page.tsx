import type { Metadata } from 'next';
import { Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react';
import LegalPageLayout from '@/components/landing/LegalPageLayout';
import { SITE_INFO } from '@/lib/site-info';

export const metadata: Metadata = {
  title: 'Hubungi Kami — KatalogWA',
  description: 'Informasi kontak resmi, email dukungan, nomor telepon, dan alamat usaha KatalogWA.',
};

export default function KontakPage() {
  return (
    <LegalPageLayout
      title="Hubungi Kami"
      subtitle="Butuh bantuan teknis, pertanyaan seputar Paket PRO, atau pengajuan layanan? Tim kami siap membantu Anda."
    >
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
          <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
            <Mail className="w-4 h-4" />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Email Resmi
          </p>
          <a
            href={`mailto:${SITE_INFO.supportEmail}`}
            className="block font-bold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 break-all"
          >
            {SITE_INFO.supportEmail}
          </a>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Untuk dukungan akun, billing, dan pengajuan refund.
          </p>
        </div>

        <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
          <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
            <Phone className="w-4 h-4" />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Nomor Telepon &amp; WhatsApp
          </p>
          <a
            href={`https://wa.me/${SITE_INFO.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block font-bold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400"
          >
            {SITE_INFO.phoneDisplay}
          </a>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Respon cepat pada jam operasional layanan.
          </p>
        </div>

        <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5 sm:col-span-2">
          <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
            <MapPin className="w-4 h-4" />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Alamat Usaha ({SITE_INFO.legalEntity})
          </p>
          <p className="font-semibold text-slate-900 dark:text-white">
            {SITE_INFO.address}
          </p>
          <div className="pt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Jam Operasional: {SITE_INFO.operationalHours}</span>
          </div>
        </div>
      </div>

      <div className="pt-2">
        <a
          href={`https://wa.me/${SITE_INFO.whatsappNumber}?text=${encodeURIComponent(
            'Halo Tim KatalogWA, saya ingin bertanya seputar layanan.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Chat Langsung via WhatsApp</span>
        </a>
      </div>
    </LegalPageLayout>
  );
}