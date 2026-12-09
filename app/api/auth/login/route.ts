import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { createSession } from '@/lib/auth';
import { RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT u.id AS user_id, u.name, u.email, u.password_hash, s.id AS store_id
       FROM users u
       JOIN stores s ON s.user_id = u.id
       WHERE u.email = ? LIMIT 1`,
      [email?.toLowerCase().trim()]
    );

    const user = rows[0];
    if (!user) {
      return NextResponse.json({ error: 'Email atau password salah' }, { status: 401 });
    }

    if (!user.password_hash) {
      return NextResponse.json(
        {
          error:
            'Akun ini terdaftar menggunakan Google. Silakan klik tombol "Masuk dengan Google" di atas.',
        },
        { status: 400 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return NextResponse.json({ error: 'Email atau password salah' }, { status: 401 });
    }

    await createSession({
      userId: user.user_id,
      storeId: user.store_id,
      email: user.email,
      name: user.name,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Login Error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}