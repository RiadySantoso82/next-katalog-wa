import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT id, name, sort_order FROM categories WHERE store_id = ? ORDER BY sort_order ASC, id ASC`,
    [session.storeId]
  );

  return NextResponse.json({ categories: rows });
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name } = await req.json();
    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Nama kategori wajib diisi' }, { status: 400 });
    }

    const [result] = await db.execute<ResultSetHeader>(
      `INSERT INTO categories (store_id, name) VALUES (?, ?)`,
      [session.storeId, name.trim()]
    );

    return NextResponse.json({
      success: true,
      category: {
        id: Number(result.insertId),
        name: name.trim(),
        sort_order: 0,
      },
    });
  } catch (error) {
    console.error('Create Category Error:', error);
    return NextResponse.json({ error: 'Gagal membuat kategori' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID kategori wajib ada' }, { status: 400 });
    }

    await db.execute(`DELETE FROM categories WHERE id = ? AND store_id = ?`, [
      id,
      session.storeId,
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete Category Error:', error);
    return NextResponse.json({ error: 'Gagal menghapus kategori' }, { status: 500 });
  }
}