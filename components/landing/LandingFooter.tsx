import { Store } from 'lucide-react';

export default function LandingFooter() {
  return (
    <footer className="bg-slate-950 text-slate-400 py-10 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
            <Store className="w-4 h-4" />
          </div>
          <span className="font-bold text-white text-sm">KatalogWA</span>
        </div>
        <p className="text-xs text-center sm:text-right">
          © {new Date().getFullYear()} KatalogWA. Platform Katalog Digital &amp; Order WhatsApp UMKM Indonesia.
        </p>
      </div>
    </footer>
  );
}