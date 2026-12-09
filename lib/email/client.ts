import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL =
  process.env.FROM_EMAIL?.trim() || 'KatalogWA <noreply@notif.katalog-wa.my.id>';

export async function sendEmail(to: string, subject: string, html: string) {
  if (!process.env.RESEND_API_KEY) {
    console.warn('[Resend] RESEND_API_KEY belum diatur. Email ke:', to);
    return { success: false, error: 'RESEND_API_KEY tidak ditemukan' };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    });

    if (error) {
      console.error('[Resend] Gagal mengirim email:', error);
      return { success: false, error: error.message };
    }

    return { success: true, id: data?.id };
  } catch (err) {
    console.error('[Resend] Exception:', err);
    return { success: false, error: 'Gagal menghubungi layanan email' };
  }
}