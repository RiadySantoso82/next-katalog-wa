import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendProSubscriptionReceiptEmail } from '@/lib/email';
import { RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let payload: Record<string, string> = {};

    // iPaymu v2 umumnya mengirim x-www-form-urlencoded, namun kita dukung juga JSON
    if (contentType.includes('application/json')) {
      payload = await req.json();
    } else {
      const rawBody = await req.text();
      const params = new URLSearchParams(rawBody);
      params.forEach((value, key) => {
        payload[key] = value;
      });
    }

    const referenceId = payload.reference_id || '';
    const status = (payload.status || '').toLowerCase();
    const statusCode = String(payload.status_code || '');
    const trxId = payload.trx_id || null;

    if (!referenceId) {
      return NextResponse.json(
        { error: 'Missing reference_id' },
        { status: 400 }
      );
    }

    // Cari data transaksi beserta info toko & pemilik akun untuk kebutuhan nota email
    const [txRows] = await db.execute<RowDataPacket[]>(
      `SELECT 
         t.id, t.store_id, t.merchant_order_id, t.plan_duration_days, t.amount, t.status,
         s.name AS store_name,
         u.name AS user_name, u.email AS user_email
       FROM subscription_transactions t
       JOIN stores s ON s.id = t.store_id
       JOIN users u ON u.id = s.user_id
       WHERE t.merchant_order_id = ? LIMIT 1`,
      [referenceId]
    );

    const transaction = txRows[0];
    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    // Cek apakah status dari iPaymu menandakan pembayaran sukses
    const isPaid = status === 'berhasil' || statusCode === '1';

    if (isPaid) {
      // Idempotency: cegah penambahan durasi ganda & email ganda jika iPaymu mengirim webhook lebih dari sekali
      if (transaction.status !== 'PAID') {
        const durationDays = Number(transaction.plan_duration_days) || 30;

        await db.execute(
          `UPDATE subscription_transactions 
           SET status = 'PAID', gateway_reference = COALESCE(?, gateway_reference), paid_at = NOW() 
           WHERE id = ?`,
          [trxId, transaction.id]
        );

        // Perpanjang masa aktif PRO (jika masih aktif PRO, tambah dari tanggal kadaluarsa terakhir)
        await db.execute(
          `UPDATE stores 
           SET plan_type = 'PRO',
               plan_expires_at = DATE_ADD(
                 IF(plan_expires_at IS NOT NULL AND plan_expires_at > NOW(), plan_expires_at, NOW()),
                 INTERVAL ? DAY
               )
           WHERE id = ?`,
          [durationDays, transaction.store_id]
        );

        // Ambil tanggal plan_expires_at terbaru hasil perhitungan SQL untuk dicantumkan di email
        const [storeRows] = await db.execute<RowDataPacket[]>(
          'SELECT plan_expires_at FROM stores WHERE id = ? LIMIT 1',
          [transaction.store_id]
        );
        const updatedExpiresAt = storeRows[0]?.plan_expires_at;

        // Kirim struk / nota digital ke inbox merchant (aman dari kegagalan jaringan/kuota Resend)
        if (transaction.user_email && updatedExpiresAt) {
          await sendProSubscriptionReceiptEmail({
            to: transaction.user_email,
            userName: transaction.user_name,
            storeName: transaction.store_name,
            merchantOrderId: transaction.merchant_order_id,
            amount: Number(transaction.amount) || 49000,
            durationDays,
            planExpiresAt: updatedExpiresAt,
          });
        }
      }

      return NextResponse.json({
        success: true,
        message: 'Subscription activated',
      });
    }

    // Jika status gagal / expired
    if (status === 'expired' || status === 'gagal' || statusCode === '-2') {
      if (transaction.status === 'PENDING') {
        await db.execute(
          `UPDATE subscription_transactions SET status = 'EXPIRED' WHERE id = ?`,
          [transaction.id]
        );
      }
    }

    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error('iPaymu Webhook Error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}