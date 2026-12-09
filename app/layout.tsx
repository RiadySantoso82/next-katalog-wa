import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://katalog-wa.my.id';

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: 'KatalogWA — Katalog Digital & Order WhatsApp UMKM',
  description:
    'Buat katalog produk online gratis dalam 1 menit dan terima pesanan pelanggan langsung masuk ke WhatsApp Anda tanpa potongan komisi.',
  icons: {
    icon: [
      { url: '/icon-64.webp', sizes: '64x64', type: 'image/webp' },
      { url: '/icon-128.webp', sizes: '128x128', type: 'image/webp' },
    ],
    shortcut: '/icon-64.webp',
    apple: '/icon-128.webp',
  },
  openGraph: {
    title: 'KatalogWA — Katalog Digital & Order WhatsApp UMKM',
    description:
      'Buat katalog produk online gratis dalam 1 menit dan terima pesanan pelanggan langsung masuk ke WhatsApp Anda tanpa potongan komisi.',
    url: appUrl,
    siteName: 'KatalogWA',
    locale: 'id_ID',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 1200,
        alt: 'KatalogWA — Katalog Digital & Order WhatsApp UMKM',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KatalogWA — Katalog Digital & Order WhatsApp UMKM',
    description:
      'Buat katalog produk online gratis dalam 1 menit dan terima pesanan pelanggan langsung masuk ke WhatsApp Anda tanpa potongan komisi.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('katalogwa_theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (saved === 'dark' || (!saved && prefersDark)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${inter.className} bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200`}
      >
        {children}
      </body>
    </html>
  );
}