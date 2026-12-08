import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { createIpaymuPayment } from '@/lib/ipaymu';
import { RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { planDays = 30, buyerPhone = '08123456789' } = await req.json();
    const normalizedPlanDays = Number(planDays) === 365 ? 365 : 30;
    const amount = normalizedPlanDays === 365 ? 399000 : 49000;

    // 1. Cek apakah ada transaksi PENDING dengan paket yang sama yang belum expired (< 23 jam)
    const [existingRows] = await db.execute<RowDataPacket[]>(
      `SELECT id, merchant_order_id, payment_url 
       FROM subscription_transactions 
       WHERE store_id = ? 
         AND plan_duration_days = ? 
         AND status = 'PENDING' 
         AND payment_url IS NOT NULL 
         AND payment_url != ''
         AND created_at > DATE_SUB(NOW(), INTERVAL 23 HOUR)
       ORDER BY id DESC 
       LIMIT 1`,
      [session.storeId, normalizedPlanDays]
    );

    const activePending = existingRows[0];
    if (activePending) {
      return NextResponse.json({
        paymentUrl: String(activePending.payment_url),
        merchantOrderId: String(activePending.merchant_order_id),
        reused: true,
      });
    }

    // 2. Tandai transaksi PENDING lama yang sudah lewat 23 jam sebagai EXPIRED
    await db.execute(
      `UPDATE subscription_transactions 
       SET status = 'EXPIRED' 
       WHERE store_id = ? 
         AND status = 'PENDING' 
         AND created_at <= DATE_SUB(NOW(), INTERVAL 23 HOUR)`,
      [session.storeId]
    );

    // 3. Buat transaksi baru ke iPaymu
    const merchantOrderId = `SUB-${session.storeId}-${Date.now()}`;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const blockedTestDomains = [
      'localhost',
      '127.0.0.1',
      '192.168.',
      'trycloudflare.com',
      'ngrok',
      'localtunnel',
      'webhook.site',
    ];

    const isBlockedByIpaymu = blockedTestDomains.some((domain) =>
      appUrl.toLowerCase().includes(domain)
    );

    const notifyUrl = isBlockedByIpaymu
      ? 'https://example.com/api/webhook/ipaymu'
      : `${appUrl}/api/webhook/ipaymu`;

    await db.execute(
      `INSERT INTO subscription_transactions 
       (store_id, merchant_order_id, plan_duration_days, amount, status) 
       VALUES (?, ?, ?, ?, 'PENDING')`,
      [session.storeId, merchantOrderId, normalizedPlanDays, amount]
    );

    const payment = await createIpaymuPayment({
      referenceId: merchantOrderId,
      productName: `Paket PRO Katalog WA (${normalizedPlanDays} Hari)`,
      amount,
      buyerName: session.name,
      buyerPhone,
      buyerEmail: session.email,
      returnUrl: `${appUrl}/dashboard?status=success`,
      cancelUrl: `${appUrl}/dashboard?status=cancel`,
      notifyUrl,
    });

    await db.execute(
      `UPDATE subscription_transactions 
       SET gateway_reference = ?, payment_url = ? 
       WHERE merchant_order_id = ?`,
      [payment.sessionId, payment.paymentUrl, merchantOrderId]
    );

    return NextResponse.json({
      paymentUrl: payment.paymentUrl,
      merchantOrderId,
      reused: false,
    });
  } catch (error: unknown) {
    console.error('Checkout Error:', error);
    const message =
      error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}