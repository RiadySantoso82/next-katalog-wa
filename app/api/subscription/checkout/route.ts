import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { createDuitkuPayment } from '@/lib/duitku';
import { RowDataPacket } from 'mysql2';

const PRO_PRICE = 49000;
const PRO_DURATION_DAYS = 30;

export async function POST() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const appUrl = (
      process.env.NEXT_PUBLIC_APP_URL || 'https://katalog-wa.my.id'
    ).replace(/\/$/, '');

    // 1. Ambil data toko & pemilik akun
    const [storeRows] = await db.execute<RowDataPacket[]>(
      `SELECT 
         s.id, 
         s.name, 
         s.whatsapp_number, 
         u.name AS user_name, 
         u.email AS user_email
       FROM stores s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.user_id = ? 
       LIMIT 1`,
      [session.storeId, session.userId]
    );

    const store = storeRows[0];
    if (!store) {
      return NextResponse.json(
        { error: 'Toko tidak ditemukan' },
        { status: 404 }
      );
    }

    // 2. Cek apakah masih ada sesi transaksi PENDING yang belum expired (< 23 jam)
    const [pendingRows] = await db.execute<RowDataPacket[]>(
      `SELECT payment_url, merchant_order_id, gateway_reference 
       FROM subscription_transactions 
       WHERE store_id = ? 
         AND status = 'PENDING' 
         AND amount = ?
         AND created_at > DATE_SUB(NOW(), INTERVAL 23 HOUR)
       ORDER BY id DESC 
       LIMIT 1`,
      [store.id, PRO_PRICE]
    );

    if (pendingRows[0]?.payment_url && pendingRows[0]?.gateway_reference) {
      return NextResponse.json({
        success: true,
        reference: pendingRows[0].gateway_reference,
        paymentUrl: pendingRows[0].payment_url,
        url: pendingRows[0].payment_url,
        merchantOrderId: pendingRows[0].merchant_order_id,
      });
    }

    // 3. Tandai transaksi PENDING lama (> 23 jam) sebagai EXPIRED agar rapi
    await db.execute(
      `UPDATE subscription_transactions 
       SET status = 'EXPIRED' 
       WHERE store_id = ? 
         AND status = 'PENDING' 
         AND created_at <= DATE_SUB(NOW(), INTERVAL 23 HOUR)`,
      [store.id]
    );

    // 4. Generate Merchant Order ID unik (maksimal 50 karakter sesuai aturan Duitku)
    const merchantOrderId = `PRO-${store.id}-${Date.now()}`;

    // Pastikan nomor telepon bersih (hanya angka) dan memiliki fallback valid
    const cleanPhone = String(store.whatsapp_number || '').replace(/\D/g, '');
    const buyerPhone = cleanPhone.length >= 9 ? cleanPhone : '081234567890';

    // 5. Buat sesi invoice ke server Duitku POP
    const duitkuSession = await createDuitkuPayment({
      merchantOrderId,
      productName: `Paket Merchant PRO (${PRO_DURATION_DAYS} Hari) - ${store.name}`,
      amount: PRO_PRICE,
      buyerName: (store.user_name || store.name || 'Merchant KatalogWA').trim(),
      buyerPhone,
      buyerEmail: store.user_email,
      returnUrl: `${appUrl}/dashboard?payment=return`,
      callbackUrl: `${appUrl}/api/webhook/duitku`,
      expiryPeriodMinutes: 1440, // Berlaku 24 jam
    });

    // 6. Simpan transaksi ke TiDB Cloud
    await db.execute(
      `INSERT INTO subscription_transactions 
       (store_id, merchant_order_id, gateway_reference, payment_url, plan_duration_days, amount, status)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING')`,
      [
        store.id,
        merchantOrderId,
        duitkuSession.reference,
        duitkuSession.paymentUrl,
        PRO_DURATION_DAYS,
        PRO_PRICE,
      ]
    );

    return NextResponse.json({
      success: true,
      reference: duitkuSession.reference,
      paymentUrl: duitkuSession.paymentUrl,
      url: duitkuSession.paymentUrl,
      merchantOrderId,
    });
  } catch (error) {
    console.error('POST /api/subscription/checkout error:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Gagal membuat sesi pembayaran Duitku',
      },
      { status: 500 }
    );
  }
}