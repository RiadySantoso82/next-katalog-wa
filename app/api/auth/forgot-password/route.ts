import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';
import { sendPasswordResetEmail } from '@/lib/email';
import { RowDataPacket } from 'mysql2';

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
      });
    }

    const user = users[0];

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
    });
  } catch (error) {
    console.error('[Forgot Password Error]:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}