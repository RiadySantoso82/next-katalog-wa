import { ReactNode } from 'react';
import LandingNavbar from './LandingNavbar';
import LandingFooter from './LandingFooter';

interface LegalPageLayoutProps {
  title: string;
  subtitle: string;
  lastUpdated?: string;
  children: ReactNode;
}

export default function LegalPageLayout({
  title,
  subtitle,
  lastUpdated,
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <LandingNavbar isLoggedIn={false} />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="mb-8 pb-6 border-b border-slate-200 dark:border-slate-800">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              {subtitle}
            </p>
            {lastUpdated && (
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                Terakhir diperbarui: {lastUpdated}
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-2xs space-y-6 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
            {children}
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}