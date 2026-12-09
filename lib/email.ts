import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = 'KatalogWA <noreply@notif.katalog-wa.my.id>';

export async function sendPasswordResetEmail(to: string, resetUrl: string, userName?: string) {
  if (!process.env.RESEND_API_KEY) {
    console.warn('[Resend] RESEND_API_KEY belum diatur. Link reset:', resetUrl);
    return { success: false, error: 'RESEND_API_KEY tidak ditemukan' };
  }

  const greeting = userName ? `Halo ${userName},` : 'Halo,';

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: 'Reset Password Akun KatalogWA Anda',
      html: `
        <!DOCTYPE html>
        <html lang="id">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        </head>
        <body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
          <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
            <tr>
              <td align="center">
                <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#ffffff;border-radius:16px;border:1px solid #e2e8f0;overflow:hidden;">
                  <tr>
                    <td style="padding:28px 32px 20px;border-bottom:1px solid #f1f5f9;">
                      <span style="font-size:20px;font-weight:800;color:#059669;letter-spacing:-0.5px;">KatalogWA</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:28px 32px;">
                      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">${greeting}</p>
                      <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#334155;">
                        Kami menerima permintaan untuk mengatur ulang password akun <strong>KatalogWA</strong> Anda. Klik tombol di bawah ini untuk membuat password baru:
                      </p>
                      <table cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
                        <tr>
                          <td style="background-color:#059669;border-radius:10px;">
                            <a href="${resetUrl}" target="_blank" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">
                              Reset Password Sekarang
                            </a>
                          </td>
                        </tr>
                      </table>
                      <p style="margin:0 0 12px;font-size:13px;line-height:1.5;color:#64748b;">
                        Tautan ini hanya berlaku selama <strong>1 jam</strong> dan hanya dapat digunakan satu kali.
                      </p>
                      <p style="margin:0 0 20px;font-size:13px;line-height:1.5;color:#64748b;">
                        Jika tombol di atas tidak berfungsi, salin dan tempel tautan berikut di browser Anda:<br />
                        <a href="${resetUrl}" style="color:#059669;word-break:break-all;">${resetUrl}</a>
                      </p>
                      <hr style="border:none;border-top:1px solid #f1f5f9;margin:20px 0;" />
                      <p style="margin:0;font-size:12px;line-height:1.5;color:#94a3b8;">
                        Jika Anda tidak merasa meminta reset password, abaikan email ini. Akun dan toko Anda tetap aman.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('[Resend] Gagal mengirim email reset password:', error);
      return { success: false, error: error.message };
    }

    return { success: true, id: data?.id };
  } catch (err) {
    console.error('[Resend] Exception saat mengirim email:', err);
    return { success: false, error: 'Gagal menghubungi layanan email' };
  }
}