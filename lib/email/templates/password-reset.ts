import { sendEmail } from '../client';
import { wrapEmailLayout } from '../layout';

export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string,
  userName?: string
) {
  const html = wrapEmailLayout(`
    <p style="margin:0 0 14px;">Halo${userName ? ` ${userName}` : ''},</p>
    <p style="margin:0 0 20px;color:#334155;">Kami menerima permintaan untuk mengatur ulang password akun <strong>KatalogWA</strong> Anda.</p>
    <p style="margin:0 0 20px;">
      <a href="${resetUrl}" target="_blank" style="display:inline-block;padding:11px 22px;background:#059669;color:#fff;font-weight:600;text-decoration:none;border-radius:10px;">Reset Password Sekarang</a>
    </p>
    <p style="margin:0 0 14px;font-size:13px;color:#64748b;">
      Tautan berlaku <strong>1 jam</strong> (1x pakai). Atau salin link berikut:<br/>
      <a href="${resetUrl}" style="color:#059669;word-break:break-all;">${resetUrl}</a>
    </p>
    <hr style="border:none;border-top:1px solid #f1f5f9;margin:18px 0;"/>
    <p style="margin:0;font-size:12px;color:#94a3b8;">Abaikan email ini jika Anda tidak meminta reset password.</p>
  `);

  return sendEmail(to, 'Reset Password Akun KatalogWA Anda', html);
}