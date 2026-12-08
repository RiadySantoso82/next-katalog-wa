import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { RowDataPacket } from 'mysql2';

async function deleteImageKitFile(fileId: string) {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey || !fileId) return;

  const authHeader = Buffer.from(`${privateKey}:`).toString('base64');
  await fetch(`https://api.imagekit.io/v1/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Basic ${authHeader}` },
  }).catch(() => {});
}

// PATCH: Toggle cepat status Buka / Tutup Toko
export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { isOpen } = await req.json();
    const statusValue = isOpen ? 1 : 0;

    await db.execute(
      `UPDATE stores SET is_open = ? WHERE id = ? AND user_id = ?`,
      [statusValue, session.storeId, session.userId]
    );

    return NextResponse.json({ success: true, isOpen: statusValue });
  } catch (error) {
    console.error('PATCH /api/store error:', error);
    return NextResponse.json({ error: 'Gagal mengubah status toko' }, { status: 500 });
  }
}

// PUT: Update Profil Toko (Nama, WA, Deskripsi, Alamat, Jam Operasional, Logo)
export async function PUT(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      whatsappNumber,
      description,
      address,
      openingHours,
      logoUrl,
      logoFileId,
    } = body;

    if (!name?.trim() || !whatsappNumber?.trim()) {
      return NextResponse.json(
        { error: 'Nama toko dan nomor WhatsApp wajib diisi' },
        { status: 400 }
      );
    }

    // Normalisasi nomor WA ke format 628xxx
    let cleanWa = String(whatsappNumber).replace(/\D/g, '');
    if (cleanWa.startsWith('0')) {
      cleanWa = '62' + cleanWa.slice(1);
    }

    // Cek logo lama untuk dihapus dari ImageKit jika ada pergantian
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT logo_file_id FROM stores WHERE id = ? AND user_id = ? LIMIT 1`,
      [session.storeId, session.userId]
    );

    const oldFileId = rows[0]?.logo_file_id;
    if (oldFileId && logoFileId && oldFileId !== logoFileId) {
      await deleteImageKitFile(String(oldFileId));
    }

    await db.execute(
      `UPDATE stores 
       SET name = ?, 
           whatsapp_number = ?, 
           description = ?, 
           address = ?, 
           opening_hours = ?, 
           logo_url = COALESCE(?, logo_url), 
           logo_file_id = COALESCE(?, logo_file_id)
       WHERE id = ? AND user_id = ?`,
      [
        name.trim(),
        cleanWa,
        description?.trim() || null,
        address?.trim() || null,
        openingHours?.trim() || null,
        logoUrl ?? null,
        logoFileId ?? null,
        session.storeId,
        session.userId,
      ]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PUT /api/store error:', error);
    return NextResponse.json({ error: 'Gagal menyimpan pengaturan toko' }, { status: 500 });
  }
}