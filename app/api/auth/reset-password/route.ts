import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const token = String(body.token || '').trim();
    const password = String(body.password || '');

    if (!token) {
      return NextResponse.json(
        { error: 'Token reset password tidak valid atau hilang.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password baru minimal 6 karakter.' },
        { status: 400 }
      );
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const records = await query<{ id: number; user_id: number; expires_at: string }[]>(
      'SELECT id, user_id, expires_at FROM password_resets WHERE token_hash = ? LIMIT 1',
      [tokenHash]
    );

    if (!records || records.length === 0) {
      return NextResponse.json(
        { error: 'Tautan reset password tidak valid atau sudah pernah digunakan.' },
        { status: 400 }
      );
    }

    const resetRecord = records[0];
    const expiresTime = new Date(resetRecord.expires_at + 'Z').getTime();

    if (Date.now() > expiresTime) {
      await query('DELETE FROM password_resets WHERE id = ?', [resetRecord.id]);
      return NextResponse.json(
        { error: 'Tautan reset password sudah kedaluwarsa. Silakan ajukan ulang.' },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await query('UPDATE users SET password_hash = ? WHERE id = ?', [
      passwordHash,
      resetRecord.user_id,
    ]);

    // Hapus semua token reset milik user ini
    await query('DELETE FROM password_resets WHERE user_id = ?', [resetRecord.user_id]);

    return NextResponse.json({
      message: 'Password berhasil diperbarui. Silakan login menggunakan password baru Anda.',
    });
  } catch (error) {
    console.error('[Reset Password Error]:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui password.' },
      { status: 500 }
    );
  }
}