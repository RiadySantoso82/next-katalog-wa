import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { RowDataPacket } from 'mysql2';

const parsedMaxQrisMb = Number(process.env.NEXT_PUBLIC_MAX_QRIS_IMAGE_MB);
const MAX_QRIS_SIZE_MB = parsedMaxQrisMb > 0 ? parsedMaxQrisMb : 3;
const MAX_QRIS_SIZE_BYTES = MAX_QRIS_SIZE_MB * 1024 * 1024;

async function deleteImageKitFile(fileId: string) {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey || !fileId) return;

  const authHeader = Buffer.from(`${privateKey}:`).toString('base64');
  await fetch(`https://api.imagekit.io/v1/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Basic ${authHeader}` },
  }).catch(() => {});
}

async function validateImageKitFileSize(
  fileId: string,
  maxBytes: number
): Promise<boolean> {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey || !fileId) return true;

  try {
    const authHeader = Buffer.from(`${privateKey}:`).toString('base64');
    const res = await fetch(`https://api.imagekit.io/v1/files/${fileId}/details`, {
      headers: { Authorization: `Basic ${authHeader}` },
    });

    if (!res.ok) return true;
    const details = await res.json();

    if (typeof details.size === 'number' && details.size > maxBytes) {
      await deleteImageKitFile(fileId);
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

// PATCH: Toggle cepat status Buka / Tutup Toko
export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { isOpen } = await req.json();
    const statusValue = isOpen ? 1 : 0;

    await db.execute(
      `UPDATE stores SET is_open = ? WHERE user_id = ?`,
      [statusValue, session.userId]
    );

    return NextResponse.json({ success: true, isOpen: statusValue });
  } catch (error: unknown) {
    console.error('PATCH /api/store error:', error);
    const message =
      error instanceof Error ? error.message : 'Gagal mengubah status toko';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// PUT: Update Profil, Logo, QRIS & Info Rekening Toko
export async function PUT(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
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
      qrisUrl,
      qrisFileId,
      removeQris,
      bankInfo,
    } = body;

    if (!name?.trim() || !whatsappNumber?.trim()) {
      return NextResponse.json(
        { error: 'Nama toko dan nomor WhatsApp wajib diisi' },
        { status: 400 }
      );
    }

    if (
      qrisFileId &&
      !(await validateImageKitFileSize(String(qrisFileId), MAX_QRIS_SIZE_BYTES))
    ) {
      return NextResponse.json(
        { error: `Ukuran gambar QRIS maksimal ${MAX_QRIS_SIZE_MB}MB` },
        { status: 400 }
      );
    }

    let cleanWa = String(whatsappNumber).replace(/\D/g, '');
    if (cleanWa.startsWith('0')) {
      cleanWa = '62' + cleanWa.slice(1);
    }

    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT logo_file_id, qris_file_id FROM stores WHERE user_id = ? LIMIT 1`,
      [session.userId]
    );

    const oldLogoFileId = rows[0]?.logo_file_id;
    if (oldLogoFileId && logoFileId && oldLogoFileId !== logoFileId) {
      await deleteImageKitFile(String(oldLogoFileId));
    }

    const oldQrisFileId = rows[0]?.qris_file_id;
    if (
      oldQrisFileId &&
      ((qrisFileId && oldQrisFileId !== qrisFileId) || removeQris)
    ) {
      await deleteImageKitFile(String(oldQrisFileId));
    }

    await db.execute(
      `UPDATE stores 
       SET name = ?, 
           whatsapp_number = ?, 
           description = ?, 
           address = ?, 
           opening_hours = ?, 
           logo_url = COALESCE(?, logo_url), 
           logo_file_id = COALESCE(?, logo_file_id),
           qris_url = CASE WHEN ? = 1 THEN NULL ELSE COALESCE(?, qris_url) END,
           qris_file_id = CASE WHEN ? = 1 THEN NULL ELSE COALESCE(?, qris_file_id) END,
           bank_info = ?
       WHERE user_id = ?`,
      [
        name.trim(),
        cleanWa,
        description?.trim() || null,
        address?.trim() || null,
        openingHours?.trim() || null,
        logoUrl ?? null,
        logoFileId ?? null,
        removeQris ? 1 : 0,
        qrisUrl ?? null,
        removeQris ? 1 : 0,
        qrisFileId ?? null,
        bankInfo?.trim() || null,
        session.userId,
      ]
    );

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('PUT /api/store error:', error);
    const message =
      error instanceof Error ? error.message : 'Gagal menyimpan pengaturan toko';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}