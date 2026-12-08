import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Metadata } from 'next';
import { db } from '@/lib/db';
import { RowDataPacket } from 'mysql2';
import CatalogClient from './CatalogClient';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT name, description FROM stores WHERE slug = ? AND is_active = 1 LIMIT 1`,
    [slug]
  );

  const store = rows[0];
  if (!store) {
    return { title: 'Toko Tidak Ditemukan' };
  }

  return {
    title: `${store.name} — Katalog & Order WhatsApp`,
    description:
      store.description ||
      `Lihat daftar menu dan produk terbaru dari ${store.name}. Pesan langsung via WhatsApp.`,
  };
}

export default async function PublicCatalogPage({ params }: Props) {
  await connection();
  const { slug } = await params;

  const [storeRows] = await db.execute<RowDataPacket[]>(
    `SELECT id, name, slug, whatsapp_number, description, logo_url, qris_url, bank_info, address, opening_hours, is_open, plan_type, plan_expires_at 
     FROM stores WHERE slug = ? AND is_active = 1 LIMIT 1`,
    [slug]
  );

  const store = storeRows[0];
  if (!store) {
    notFound();
  }

  const [productRows] = await db.execute<RowDataPacket[]>(
    `SELECT id, name, description, price, compare_at_price, variants, image_url, is_available 
     FROM products 
     WHERE store_id = ? 
     ORDER BY is_available DESC, sort_order ASC, id DESC`,
    [store.id]
  );

  const isProActive = Boolean(
    store.plan_type === 'PRO' &&
      store.plan_expires_at &&
      new Date(store.plan_expires_at) > new Date()
  );

  const serializedStore = {
    id: Number(store.id),
    name: String(store.name),
    slug: String(store.slug),
    whatsappNumber: String(store.whatsapp_number),
    description: store.description ? String(store.description) : '',
    logoUrl: store.logo_url ? String(store.logo_url) : null,
    qrisUrl: store.qris_url ? String(store.qris_url) : null,
    bankInfo: store.bank_info ? String(store.bank_info) : null,
    address: store.address ? String(store.address) : '',
    openingHours: store.opening_hours ? String(store.opening_hours) : '',
    isOpen: store.is_open !== undefined ? Number(store.is_open) : 1,
    isPro: isProActive,
  };

  const serializedProducts = productRows.map((p) => {
    let parsedVariants = null;
    if (p.variants) {
      try {
        parsedVariants =
          typeof p.variants === 'string' ? JSON.parse(p.variants) : p.variants;
      } catch {
        parsedVariants = null;
      }
    }

    return {
      id: Number(p.id),
      name: String(p.name),
      description: p.description ? String(p.description) : '',
      price: Number(p.price),
      compare_at_price: p.compare_at_price ? Number(p.compare_at_price) : null,
      variants:
        Array.isArray(parsedVariants) && parsedVariants.length > 0
          ? parsedVariants
          : null,
      image_url: p.image_url ? String(p.image_url) : null,
      is_available: Number(p.is_available),
    };
  });

  return <CatalogClient store={serializedStore} products={serializedProducts} />;
}