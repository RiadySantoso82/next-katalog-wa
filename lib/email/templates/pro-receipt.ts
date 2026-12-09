import { sendEmail } from '../client';
import { wrapEmailLayout } from '../layout';

export interface ProReceiptEmailParams {
  to: string;
  userName?: string;
  storeName: string;
  merchantOrderId: string;
  amount: number;
  durationDays: number;
  planExpiresAt: Date | string;
}

export async function sendProSubscriptionReceiptEmail({
  to,
  userName,
  storeName,
  merchantOrderId,
  amount,
  durationDays,
  planExpiresAt,
}: ProReceiptEmailParams) {
  const formattedAmount = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);

  const formattedExpiry = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(planExpiresAt instanceof Date ? planExpiresAt : new Date(planExpiresAt));

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://katalog-wa.my.id').replace(/\/$/, '');

  const html = wrapEmailLayout(
    `
    <p style="margin:0 0 12px;">Halo${userName ? ` ${userName}` : ''},</p>
    <p style="margin:0 0 18px;color:#334155;">Pembayaran langganan <strong>Merchant PRO</strong> untuk toko <strong>${storeName}</strong> telah diterima dan aktif otomatis.</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin-bottom:20px;font-size:13px;">
      <tr><td style="padding:4px 0;color:#64748b;">No. Order</td><td align="right" style="font-weight:600;font-family:monospace;">${merchantOrderId}</td></tr>
      <tr><td style="padding:4px 0;color:#64748b;">Toko</td><td align="right" style="font-weight:600;">${storeName}</td></tr>
      <tr><td style="padding:4px 0;color:#64748b;">Paket</td><td align="right" style="font-weight:600;color:#059669;">Merchant PRO (${durationDays} Hari)</td></tr>
      <tr><td style="padding:4px 0;color:#64748b;">Total Dibayar</td><td align="right" style="font-weight:700;">${formattedAmount}</td></tr>
      <tr><td colspan="2"><hr style="border:none;border-top:1px dashed #cbd5e1;margin:8px 0;"/></td></tr>
      <tr><td style="color:#64748b;">Aktif Hingga</td><td align="right" style="font-weight:700;color:#059669;">${formattedExpiry} WIB</td></tr>
    </table>
    <p style="margin:0 0 20px;">
      <a href="${appUrl}/dashboard" target="_blank" style="display:inline-block;padding:11px 22px;background:#059669;color:#fff;font-weight:600;text-decoration:none;border-radius:10px;">Buka Dashboard Toko</a>
    </p>
    <p style="margin:0;font-size:12px;color:#94a3b8;">Simpan email ini sebagai bukti pembayaran resmi KatalogWA Anda.</p>
  `,
    'MERCHANT PRO'
  );

  return sendEmail(to, `Bukti Pembayaran & Aktivasi Merchant PRO — ${storeName}`, html);
}