import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { RowDataPacket } from 'mysql2';
import DashboardClient from './DashboardClient';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const [storeRows] = await db.execute<RowDataPacket[]>(
    `SELECT id, name, slug, whatsapp_number, description, address, opening_hours, logo_url, qris_url, bank_info, is_open, plan_type, plan_expires_at 
     FROM stores WHERE id = ? LIMIT 1`,
    [session.storeId]
  );

  const store = storeRows[0];
  if (!store) {
    redirect('/login');
  }

  const [productRows] = await db.execute<RowDataPacket[]>(
    `SELECT id, name, description, price, compare_at_price, variants, image_url, image_file_id, is_available 
     FROM products WHERE store_id = ? ORDER BY id DESC`,
    [session.storeId]
  );

  const isProActive =
    store.plan_type === 'PRO' &&
    store.plan_expires_at &&
    new Date(store.plan_expires_at) > new Date();

  const serializedStore = {
    id: Number(store.id),
    name: String(store.name),
    slug: String(store.slug),
    whatsappNumber: store.whatsapp_number ? String(store.whatsapp_number) : '',
    description: store.description ? String(store.description) : '',
    address: store.address ? String(store.address) : '',
    openingHours: store.opening_hours ? String(store.opening_hours) : '',
    logoUrl: store.logo_url ? String(store.logo_url) : null,
    qrisUrl: store.qris_url ? String(store.qris_url) : null,
    bankInfo: store.bank_info ? String(store.bank_info) : null,
    isOpen: store.is_open !== undefined ? Number(store.is_open) : 1,
    planType: isProActive ? 'PRO' : 'FREE',
    planExpiresAt: store.plan_expires_at
      ? new Date(store.plan_expires_at).toISOString()
      : null,
  };

  const serializedProducts = productRows.map((p) => ({
    id: Number(p.id),
    name: String(p.name),
    description: p.description ? String(p.description) : '',
    price: Number(p.price),
    image_url: p.image_url ? String(p.image_url) : null,
    image_file_id: p.image_file_id ? String(p.image_file_id) : null,
    is_available: Number(p.is_available),
    compare_at_price: p.compare_at_price ? Number(p.compare_at_price) : null,
    variants: p.variants
      ? typeof p.variants === 'string'
        ? JSON.parse(p.variants)
        : p.variants
      : null,
  }));

  return (
    <DashboardClient
      store={serializedStore}
      initialProducts={serializedProducts}
      appUrl={process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}
    />
  );
}