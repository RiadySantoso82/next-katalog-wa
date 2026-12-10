import crypto from 'crypto';

const DUITKU_MERCHANT_CODE = process.env.DUITKU_MERCHANT_CODE!;
const DUITKU_API_KEY = process.env.DUITKU_API_KEY!;
const DUITKU_BASE_URL =
  process.env.DUITKU_BASE_URL || 'https://api-sandbox.duitku.com';

export interface CreateDuitkuParams {
  merchantOrderId: string;
  productName: string;
  amount: number;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  returnUrl: string;
  callbackUrl: string;
  expiryPeriodMinutes?: number;
}

/**
 * Menghasilkan signature SHA-256 untuk Header Duitku POP API:
 * SHA256(merchantCode + timestamp + apiKey)
 */
function generateDuitkuPopSignature(timestamp: string): string {
  return crypto
    .createHash('sha256')
    .update(`${DUITKU_MERCHANT_CODE}${timestamp}${DUITKU_API_KEY}`)
    .digest('hex');
}

/**
 * Membuat sesi halaman pembayaran Duitku POP (Redirect Invoice)
 */
export async function createDuitkuPayment(params: CreateDuitkuParams) {
  const timestamp = String(Date.now());
  const signature = generateDuitkuPopSignature(timestamp);
  const expiryPeriod = params.expiryPeriodMinutes || 1440; // Default 24 jam (1440 menit)

  const payload = {
    paymentAmount: params.amount,
    merchantOrderId: params.merchantOrderId,
    productDetails: params.productName,
    additionalParam: '',
    merchantUserInfo: params.buyerEmail,
    customerVaName: params.buyerName.slice(0, 20),
    email: params.buyerEmail,
    phoneNumber: params.buyerPhone || '081234567890',
    itemDetails: [
      {
        name: params.productName,
        price: params.amount,
        quantity: 1,
      },
    ],
    customerDetail: {
      firstName: params.buyerName,
      email: params.buyerEmail,
      phoneNumber: params.buyerPhone || '081234567890',
    },
    callbackUrl: params.callbackUrl,
    returnUrl: params.returnUrl,
    expiryPeriod,
  };

  const response = await fetch(
    `${DUITKU_BASE_URL}/api/merchant/createInvoice`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-duitku-signature': signature,
        'x-duitku-timestamp': timestamp,
        'x-duitku-merchantcode': DUITKU_MERCHANT_CODE,
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
    }
  );

  const data = await response.json();

  if (!response.ok || data.statusCode !== '00' || !data.paymentUrl) {
    throw new Error(
      data.statusMessage || data.Message || 'Gagal membuat transaksi Duitku'
    );
  }

  return {
    reference: String(data.reference),
    paymentUrl: String(data.paymentUrl),
  };
}

/**
 * Verifikasi Signature Callback dari Server Duitku:
 * MD5(merchantCode + amount + merchantOrderId + apiKey)
 */
export function verifyDuitkuCallbackSignature(params: {
  merchantCode: string;
  amount: string;
  merchantOrderId: string;
  signature: string;
}): boolean {
  if (!params.merchantCode || !params.signature) return false;
  if (params.merchantCode !== DUITKU_MERCHANT_CODE) return false;

  const expectedSignature = crypto
    .createHash('md5')
    .update(
      `${params.merchantCode}${params.amount}${params.merchantOrderId}${DUITKU_API_KEY}`
    )
    .digest('hex');

  return expectedSignature.toLowerCase() === params.signature.toLowerCase();
}

/**
 * Mengecek status transaksi langsung ke server Duitku (opsional untuk rekonsiliasi)
 */
export async function checkDuitkuTransaction(merchantOrderId: string) {
  const signature = crypto
    .createHash('md5')
    .update(`${DUITKU_MERCHANT_CODE}${merchantOrderId}${DUITKU_API_KEY}`)
    .digest('hex');

  // Endpoint Inquiry v2 menggunakan host passport
  const inquiryBaseUrl = DUITKU_BASE_URL.includes('sandbox')
    ? 'https://sandbox.duitku.com/webapi/api/merchant'
    : 'https://passport.duitku.com/webapi/api/merchant';

  const response = await fetch(`${inquiryBaseUrl}/transactionStatus`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      merchantCode: DUITKU_MERCHANT_CODE,
      merchantOrderId,
      signature,
    }),
    cache: 'no-store',
  });

  return response.json();
}