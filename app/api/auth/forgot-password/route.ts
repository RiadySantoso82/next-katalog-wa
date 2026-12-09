import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';
import { sendPasswordResetEmail } from '@/lib/email';
import { RowDataPacket } from 'mysql2';

const parsedCooldown = Number(process.env.NEXT_PUBLIC_PASSWORD_RESET_COOLDOWN);
const COOLDOWN_SECONDS =
  Number.isFinite(parsedCooldown) && parsedCooldown > 0 ? Math.floor(parsedCooldown) : 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Masukkan alamat email yang valid.' },
        { status: 400 }
      );
    }

    // Cek apakah user terdaftar
    const [users] = await db.execute<RowDataPacket[]>(
      'SELECT id, name, email FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    // Selalu kembalikan response sukses meski email tidak ada (mencegah email enumeration)
    if (!users || users.length === 0) {
      return NextResponse.json({
        message: 'Jika email terdaftar, tautan reset password telah dikirim ke inbox Anda.',
        cooldown: COOLDOWN_SECONDS,
      });
    }

    const user = users[0];

    // Cek apakah ada permintaan reset dalam rentang COOLDOWN_SECONDS terakhir (Anti-Spam)
    const [recentResets] = await db.execute<RowDataPacket[]>(
      'SELECT TIMESTAMPDIFF(SECOND, created_at, UTC_TIMESTAMP()) AS elapsed_seconds FROM password_resets WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
      [user.id]
    );

    if (recentResets && recentResets.length > 0) {
      const elapsed = Number(recentResets[0].elapsed_seconds ?? 0);
      if (elapsed >= 0 && elapsed < COOLDOWN_SECONDS) {
        const retryAfter = COOLDOWN_SECONDS - elapsed;
        return NextResponse.json(
          {
            error: `Mohon tunggu ${retryAfter} detik sebelum meminta tautan reset password lagi.`,
            retryAfter,
          },
          { status: 429 }
        );
      }
    }

    // Hapus token lama milik user ini agar tidak menumpuk
    await db.execute('DELETE FROM password_resets WHERE user_id = ?', [user.id]);

    // Generate token acak & simpan hash-nya
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    // Berlaku 1 jam dari sekarang
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000)
      .toISOString()
      .slice(0, 19)
      .replace('T', ' ');

    await db.execute(
      'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
      [user.id, tokenHash, expiresAt]
    );

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const resetUrl = `${appUrl.replace(/\/$/, '')}/reset-password?token=${rawToken}`;

    const emailResult = await sendPasswordResetEmail(user.email, resetUrl, user.name);

    if (!emailResult.success) {
      return NextResponse.json(
        { error: 'Gagal mengirim email reset password. Silakan coba beberapa saat lagi.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Jika email terdaftar, tautan reset password telah dikirim ke inbox Anda.',
      cooldown: COOLDOWN_SECONDS,
    });
  } catch (error) {
    console.error('[Forgot Password Error]:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}