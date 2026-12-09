import type { Metadata } from 'next';
import LegalPageLayout from '@/components/landing/LegalPageLayout';
import { FAQ_ITEMS } from '@/lib/faq-data';

export const metadata: Metadata = {
  title: 'FAQ — KatalogWA',
  description: 'Pertanyaan yang sering diajukan seputar platform katalog digital KatalogWA.',
};

export default function FaqPage() {
  return (
    <LegalPageLayout
      title="Pertanyaan yang Sering Diajukan (FAQ)"
      subtitle="Panduan singkat dan jawaban atas pertanyaan umum pemilik toko maupun pembeli."
    >
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {FAQ_ITEMS.map((item) => (
          <div key={item.question} className="py-5 first:pt-0 last:pb-0 space-y-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {item.question}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </LegalPageLayout>
  );
}