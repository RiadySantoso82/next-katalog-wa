import crypto from 'crypto';

const IPAYMU_VA = process.env.IPAYMU_VA!;
const IPAYMU_API_KEY = process.env.IPAYMU_API_KEY!;
const IPAYMU_BASE_URL =
  process.env.IPAYMU_BASE_URL || 'https://sandbox.ipaymu.com/api/v2';

/**
 * Menghasilkan signature HMAC-SHA256 sesuai spesifikasi iPaymu v2
 */
export function generateIpaymuSignature(
  body: Record<string, unknown>,
  method: 'POST' | 'GET' = 'POST'
) {
  const bodyString = JSON.stringify(body);
  const bodyHash = crypto
    .createHash('sha256')
    .update(bodyString)
    .digest('hex')
    .toLowerCase();

  const stringToSign = `${method}:${IPAYMU_VA}:${bodyHash}:${IPAYMU_API_KEY}`;
  const signature = crypto
    .createHmac('sha256', IPAYMU_API_KEY)
    .update(stringToSign)
    .digest('hex');

  return { signature, bodyString };
}

/**
 * Menghasilkan timestamp format YYYYMMDDHHmmss dalam zona waktu WIB (UTC+7)
 */
export function getIpaymuTimestamp(): string {
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return now.toISOString().replace(/[-:T]/g, '').slice(0, 14);
}

export interface CreateIpaymuParams {
  referenceId: string;
  productName: string;
  amount: number;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  returnUrl: string;
  cancelUrl: string;
  notifyUrl: string;
}

/**
 * Membuat sesi halaman pembayaran (Redirect Payment v2)
 */
export async function createIpaymuPayment(params: CreateIpaymuParams) {
  const payload = {
    product: [params.productName],
    qty: ['1'],
    price: [String(params.amount)],
    returnUrl: params.returnUrl,
    cancelUrl: params.cancelUrl,
    notifyUrl: params.notifyUrl,
    referenceId: params.referenceId,
    buyerName: params.buyerName,
    buyerPhone: params.buyerPhone,
    buyerEmail: params.buyerEmail,
  };

  const { signature, bodyString } = generateIpaymuSignature(payload, 'POST');

  const response = await fetch(`${IPAYMU_BASE_URL}/payment`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      va: IPAYMU_VA,
      signature,
      timestamp: getIpaymuTimestamp(),
    },
    body: bodyString,
    cache: 'no-store',
  });

  const data = await response.json();

  if (!response.ok || data.Status !== 200 || !data.Data?.Url) {
    throw new Error(data.Message || 'Gagal membuat transaksi iPaymu');
  }

  return {
    sessionId: String(data.Data.SessionID),
    paymentUrl: String(data.Data.Url),
  };
}

/**
 * Mengecek status transaksi langsung ke server iPaymu (untuk validasi webhook)
 */
export async function checkIpaymuTransaction(transactionId: string) {
  const payload = {
    transactionId: Number(transactionId),
  };

  const { signature, bodyString } = generateIpaymuSignature(payload, 'POST');

  const response = await fetch(`${IPAYMU_BASE_URL}/transaction`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      va: IPAYMU_VA,
      signature,
      timestamp: getIpaymuTimestamp(),
    },
    body: bodyString,
    cache: 'no-store',
  });

  const data = await response.json();
  return data;
}