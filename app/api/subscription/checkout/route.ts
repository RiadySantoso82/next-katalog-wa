import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { createIpaymuPayment } from '@/lib/ipaymu';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { planDays = 30, buyerPhone = '08123456789' } = await req.json();
    const amount = planDays === 365 ? 399000 : 49000;
    const merchantOrderId = `SUB-${session.storeId}-${Date.now()}`;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const isLocalhost =
      appUrl.includes('localhost') ||
      appUrl.includes('127.0.0.1') ||
      appUrl.includes('192.168.');

    // iPaymu v2 mewajibkan notifyUrl berupa domain publik http(s) yang valid
    const notifyUrl = isLocalhost
      ? 'https://example.com/api/webhook/ipaymu'
      : `${appUrl}/api/webhook/ipaymu`;

    await db.execute(
      `INSERT INTO subscription_transactions 
       (store_id, merchant_order_id, plan_duration_days, amount, status) 
       VALUES (?, ?, ?, ?, 'PENDING')`,
      [session.storeId, merchantOrderId, planDays, amount]
    );

    const payment = await createIpaymuPayment({
      referenceId: merchantOrderId,
      productName: `Paket PRO Katalog WA (${planDays} Hari)`,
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
    });
  } catch (error: unknown) {
    console.error('Checkout Error:', error);
    const message =
      error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}