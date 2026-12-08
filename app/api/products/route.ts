import { NextResponse } from 'next/server';
import ImageKit from 'imagekit';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

const imagekit = new ImageKit({
  publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
  urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT!,
});

// 1. Tambah Produk Baru
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, description, price, categoryId, imageUrl, imageFileId } = await req.json();

    if (!name || price === undefined || Number(price) < 0) {
      return NextResponse.json(
        { error: 'Nama produk dan harga valid wajib diisi' },
        { status: 400 }
      );
    }

    // Cek status paket toko & batas 10 produk untuk paket FREE
    const [storeRows] = await db.execute<RowDataPacket[]>(
      `SELECT plan_type, plan_expires_at FROM stores WHERE id = ? LIMIT 1`,
      [session.storeId]
    );
    const store = storeRows[0];
    if (!store) {
      return NextResponse.json({ error: 'Toko tidak ditemukan' }, { status: 404 });
    }

    const isProActive =
      store.plan_type === 'PRO' &&
      store.plan_expires_at &&
      new Date(store.plan_expires_at) > new Date();

    if (!isProActive) {
      const [countRows] = await db.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS total FROM products WHERE store_id = ?`,
        [session.storeId]
      );
      if (Number(countRows[0].total) >= 10) {
        // Jika upload gambar sudah terlanjur masuk ImageKit tapi kuota DB penuh, hapus file ImageKit-nya
        if (imageFileId) {
          await imagekit.deleteFile(imageFileId).catch(() => {});
        }
        return NextResponse.json(
          {
            error:
              'Batas maksimal paket FREE adalah 10 produk. Silakan upgrade ke Merchant PRO.',
          },
          { status: 403 }
        );
      }
    }

    const parsedCategoryId = categoryId ? Number(categoryId) : null;

    const [result] = await db.execute<ResultSetHeader>(
      `INSERT INTO products (store_id, category_id, name, description, price, image_url, image_file_id, is_available)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        session.storeId,
        parsedCategoryId,
        name.trim(),
        description?.trim() || null,
        Number(price),
        imageUrl || null,
        imageFileId || null,
      ]
    );

    return NextResponse.json({
      success: true,
      product: {
        id: Number(result.insertId),
        category_id: parsedCategoryId,
        name: name.trim(),
        description: description?.trim() || '',
        price: Number(price),
        image_url: imageUrl || null,
        image_file_id: imageFileId || null,
        is_available: 1,
      },
    });
  } catch (error) {
    console.error('Create Product Error:', error);
    return NextResponse.json({ error: 'Gagal menyimpan produk' }, { status: 500 });
  }
}

// 2. Edit Produk & Ganti Foto (Otomatis hapus foto lama di ImageKit)
export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, name, description, price, categoryId, imageUrl, imageFileId } = await req.json();

    if (!id || !name || price === undefined || Number(price) < 0) {
      return NextResponse.json({ error: 'Data produk tidak lengkap' }, { status: 400 });
    }

    const [existingRows] = await db.execute<RowDataPacket[]>(
      `SELECT image_file_id FROM products WHERE id = ? AND store_id = ? LIMIT 1`,
      [id, session.storeId]
    );
    const existing = existingRows[0];
    if (!existing) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }

    const parsedCategoryId = categoryId ? Number(categoryId) : null;

    await db.execute(
      `UPDATE products 
       SET category_id = ?, name = ?, description = ?, price = ?, image_url = ?, image_file_id = ?
       WHERE id = ? AND store_id = ?`,
      [
        parsedCategoryId,
        name.trim(),
        description?.trim() || null,
        Number(price),
        imageUrl || null,
        imageFileId || null,
        id,
        session.storeId,
      ]
    );

    // Jika foto diganti dengan file baru, hapus file lama di ImageKit
    if (
      existing.image_file_id &&
      existing.image_file_id !== imageFileId
    ) {
      await imagekit.deleteFile(existing.image_file_id).catch((err) => {
        console.warn('Gagal hapus foto lama ImageKit:', err);
      });
    }

    return NextResponse.json({
      success: true,
      product: {
        id: Number(id),
        category_id: parsedCategoryId,
        name: name.trim(),
        description: description?.trim() || '',
        price: Number(price),
        image_url: imageUrl || null,
        image_file_id: imageFileId || null,
      },
    });
  } catch (error) {
    console.error('Update Product Full Error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui produk' }, { status: 500 });
  }
}

// 3. Ubah Status Stok (Tersedia / Habis)
export async function PATCH(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId, isAvailable } = await req.json();

    await db.execute(
      `UPDATE products SET is_available = ? WHERE id = ? AND store_id = ?`,
      [isAvailable ? 1 : 0, productId, session.storeId]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Toggle Stock Error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui stok' }, { status: 500 });
  }
}

// 4. Hapus Produk & Hapus File Gambar di ImageKit
export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('id');

    if (!productId) {
      return NextResponse.json({ error: 'ID produk wajib ada' }, { status: 400 });
    }

    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT image_file_id FROM products WHERE id = ? AND store_id = ? LIMIT 1`,
      [productId, session.storeId]
    );

    const product = rows[0];
    if (!product) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }

    await db.execute(`DELETE FROM products WHERE id = ? AND store_id = ?`, [
      productId,
      session.storeId,
    ]);

    if (product.image_file_id) {
      await imagekit.deleteFile(product.image_file_id).catch((err) => {
        console.warn('Gagal menghapus file di ImageKit:', err);
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete Product Error:', error);
    return NextResponse.json({ error: 'Gagal menghapus produk' }, { status: 500 });
  }
}