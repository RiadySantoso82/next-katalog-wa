import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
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

    // Cari data transaksi berdasarkan merchant_order_id
    const [txRows] = await db.execute<RowDataPacket[]>(
      `SELECT id, store_id, plan_duration_days, status 
       FROM subscription_transactions 
       WHERE merchant_order_id = ? LIMIT 1`,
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
      // Idempotency: cegah penambahan durasi ganda jika iPaymu mengirim webhook lebih dari sekali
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