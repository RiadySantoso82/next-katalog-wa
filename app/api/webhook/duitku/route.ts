import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendProSubscriptionReceiptEmail } from '@/lib/email';
import { verifyDuitkuCallbackSignature } from '@/lib/duitku';
import { RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let payload: Record<string, string> = {};

    // Duitku umumnya mengirim x-www-form-urlencoded, mendukung JSON sebagai cadangan
    if (contentType.includes('application/json')) {
      const jsonBody = await req.json();
      for (const [key, value] of Object.entries(jsonBody)) {
        payload[key] = String(value ?? '');
      }
    } else {
      const rawBody = await req.text();
      const params = new URLSearchParams(rawBody);
      params.forEach((value, key) => {
        payload[key] = value;
      });
    }

    const merchantCode = payload.merchantCode || '';
    const amount = payload.amount || '';
    const merchantOrderId = payload.merchantOrderId || '';
    const resultCode = payload.resultCode || '';
    const reference = payload.reference || null;
    const signature = payload.signature || '';

    if (!merchantOrderId) {
      return NextResponse.json(
        { error: 'Missing merchantOrderId' },
        { status: 400 }
      );
    }

    // Validasi Signature Callback Duitku (MD5)
    const isValidSignature = verifyDuitkuCallbackSignature({
      merchantCode,
      amount,
      merchantOrderId,
      signature,
    });

    if (!isValidSignature) {
      console.warn('Invalid Duitku webhook signature:', { merchantOrderId });
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // Cari data transaksi beserta info toko & pemilik akun
    const [txRows] = await db.execute<RowDataPacket[]>(
      `SELECT 
         t.id, t.store_id, t.merchant_order_id, t.plan_duration_days, t.amount, t.status,
         s.name AS store_name,
         u.name AS user_name, u.email AS user_email
       FROM subscription_transactions t
       JOIN stores s ON s.id = t.store_id
       JOIN users u ON u.id = s.user_id
       WHERE t.merchant_order_id = ? LIMIT 1`,
      [merchantOrderId]
    );

    const transaction = txRows[0];
    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    // Validasi kecocokan nominal pembayaran
    if (Number(amount) !== Number(transaction.amount)) {
      console.warn('Duitku amount mismatch:', {
        expected: transaction.amount,
        received: amount,
      });
      return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 });
    }

    // resultCode '00' menandakan pembayaran berhasil di Duitku
    if (resultCode === '00') {
      // Idempotency: cegah aktivasi & pengiriman email ganda
      if (transaction.status !== 'PAID') {
        const durationDays = Number(transaction.plan_duration_days) || 30;

        await db.execute(
          `UPDATE subscription_transactions 
           SET status = 'PAID', gateway_reference = COALESCE(?, gateway_reference), paid_at = NOW() 
           WHERE id = ?`,
          [reference, transaction.id]
        );

        // Perpanjang masa aktif PRO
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

        // Ambil tanggal kadaluarsa terbaru untuk nota email
        const [storeRows] = await db.execute<RowDataPacket[]>(
          'SELECT plan_expires_at FROM stores WHERE id = ? LIMIT 1',
          [transaction.store_id]
        );
        const updatedExpiresAt = storeRows[0]?.plan_expires_at;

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

    // resultCode '01' menandakan transaksi gagal / expired
    if (resultCode === '01') {
      if (transaction.status === 'PENDING') {
        await db.execute(
          `UPDATE subscription_transactions SET status = 'EXPIRED' WHERE id = ?`,
          [transaction.id]
        );
      }
    }

    return NextResponse.json({ success: true, resultCode });
  } catch (error) {
    console.error('Duitku Webhook Error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}