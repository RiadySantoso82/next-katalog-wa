import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { createSession } from '@/lib/auth';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
  const connection = await db.getConnection();
  try {
    const { name, email, password, storeName, whatsappNumber } = await req.json();

    if (!name || !email || !password || !storeName || !whatsappNumber) {
      return NextResponse.json({ error: 'Semua field wajib diisi' }, { status: 400 });
    }

    // Cek apakah email sudah terdaftar
    const [existing] = await connection.execute<RowDataPacket[]>(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email.toLowerCase().trim()]
    );

    if (existing.length > 0) {
      return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Buat slug unik dari nama toko
    const baseSlug = storeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Normalisasi nomor WA ke format 628xxx
    let wa = whatsappNumber.replace(/\D/g, '');
    if (wa.startsWith('0')) wa = '62' + wa.slice(1);

    await connection.beginTransaction();

    const [userRes] = await connection.execute<ResultSetHeader>(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name.trim(), email.toLowerCase().trim(), passwordHash]
    );
    const userId = userRes.insertId;

    const [storeRes] = await connection.execute<ResultSetHeader>(
      `INSERT INTO stores (user_id, name, slug, whatsapp_number, plan_type) 
       VALUES (?, ?, ?, ?, 'FREE')`,
      [userId, storeName.trim(), slug, wa]
    );
    const storeId = storeRes.insertId;

    await connection.commit();

    // Simpan sesi ke HttpOnly Cookie
    await createSession({
      userId,
      storeId,
      email: email.toLowerCase().trim(),
      name: name.trim(),
    });

    return NextResponse.json({ success: true, slug });
  } catch (error) {
    await connection.rollback();
    console.error('Register Error:', error);
    return NextResponse.json({ error: 'Gagal mendaftarkan akun' }, { status: 500 });
  } finally {
    connection.release();
  }
}