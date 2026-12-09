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

const parsedMaxMb = Number(process.env.NEXT_PUBLIC_MAX_PRODUCT_IMAGE_MB);
const MAX_IMAGE_SIZE_MB = parsedMaxMb > 0 ? parsedMaxMb : 5;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

interface VariantInput {
  name?: string;
  price?: number | string;
}

function normalizeVariants(variants: unknown): { name: string; price: number }[] | null {
  if (!Array.isArray(variants) || variants.length === 0) return null;

  const cleaned = variants
    .filter(
      (v): v is VariantInput =>
        typeof v === 'object' &&
        v !== null &&
        typeof (v as VariantInput).name === 'string' &&
        (v as VariantInput).name!.trim() !== '' &&
        Number((v as VariantInput).price) >= 0
    )
    .map((v) => ({
      name: v.name!.trim(),
      price: Number(v.price),
    }));

  return cleaned.length > 0 ? cleaned : null;
}

async function validateImageSize(fileId?: string | null): Promise<boolean> {
  if (!fileId) return true;
  try {
    const details = await imagekit.getFileDetails(fileId);
    if (details.size > MAX_IMAGE_SIZE_BYTES) {
      await imagekit.deleteFile(fileId).catch(() => {});
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

// 1. Tambah Produk Baru
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      name,
      description,
      price,
      compareAtPrice,
      variants,
      categoryId,
      imageUrl,
      imageFileId,
    } = await req.json();

    if (!name || price === undefined || Number(price) < 0) {
      if (imageFileId) {
        await imagekit.deleteFile(imageFileId).catch(() => {});
      }
      return NextResponse.json(
        { error: 'Nama produk dan harga valid wajib diisi' },
        { status: 400 }
      );
    }

    if (imageFileId && !(await validateImageSize(imageFileId))) {
      return NextResponse.json(
        { error: `Ukuran foto produk melebihi batas maksimal ${MAX_IMAGE_SIZE_MB} MB.` },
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
      if (imageFileId) {
        await imagekit.deleteFile(imageFileId).catch(() => {});
      }
      return NextResponse.json({ error: 'Toko tidak ditemukan' }, { status: 404 });
    }

    const isProActive =
      store.plan_type === 'PRO' &&
      store.plan_expires_at &&
      new Date(store.plan_expires_at) > new Date();

    const cleanVariants = normalizeVariants(variants);

    if (cleanVariants && !isProActive) {
      if (imageFileId) {
        await imagekit.deleteFile(imageFileId).catch(() => {});
      }
      return NextResponse.json(
        { error: 'Fitur Varian Produk hanya tersedia untuk paket Merchant PRO.' },
        { status: 403 }
      );
    }

    if (!isProActive) {
      const [countRows] = await db.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS total FROM products WHERE store_id = ?`,
        [session.storeId]
      );
      if (Number(countRows[0].total) >= 10) {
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
    const parsedPrice = Number(price);
    const parsedCompareAtPrice =
      compareAtPrice && Number(compareAtPrice) > parsedPrice
        ? Number(compareAtPrice)
        : null;

    const [result] = await db.execute<ResultSetHeader>(
      `INSERT INTO products (
        store_id, category_id, name, description, price, compare_at_price, variants, image_url, image_file_id, is_available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        session.storeId,
        parsedCategoryId,
        name.trim(),
        description?.trim() || null,
        parsedPrice,
        parsedCompareAtPrice,
        cleanVariants ? JSON.stringify(cleanVariants) : null,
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
        price: parsedPrice,
        compare_at_price: parsedCompareAtPrice,
        variants: cleanVariants,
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

    const {
      id,
      name,
      description,
      price,
      compareAtPrice,
      variants,
      categoryId,
      imageUrl,
      imageFileId,
    } = await req.json();

    if (!id || !name || price === undefined || Number(price) < 0) {
      return NextResponse.json({ error: 'Data produk tidak lengkap' }, { status: 400 });
    }

    const [existingRows] = await db.execute<RowDataPacket[]>(
      `SELECT image_file_id FROM products WHERE id = ? AND store_id = ? LIMIT 1`,
      [id, session.storeId]
    );
    const existing = existingRows[0];
    if (!existing) {
      if (imageFileId) {
        await imagekit.deleteFile(imageFileId).catch(() => {});
      }
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }

    const isNewUploadedImage =
      Boolean(imageFileId) && imageFileId !== existing.image_file_id;

    if (isNewUploadedImage && !(await validateImageSize(imageFileId))) {
      return NextResponse.json(
        { error: `Ukuran foto produk melebihi batas maksimal ${MAX_IMAGE_SIZE_MB} MB.` },
        { status: 400 }
      );
    }

    // Cek status PRO untuk fitur varian saat edit
    const [storeRows] = await db.execute<RowDataPacket[]>(
      `SELECT plan_type, plan_expires_at FROM stores WHERE id = ? LIMIT 1`,
      [session.storeId]
    );
    const store = storeRows[0];
    const isProActive =
      store?.plan_type === 'PRO' &&
      store?.plan_expires_at &&
      new Date(store.plan_expires_at) > new Date();

    const cleanVariants = normalizeVariants(variants);
    if (cleanVariants && !isProActive) {
      if (isNewUploadedImage && imageFileId) {
        await imagekit.deleteFile(imageFileId).catch(() => {});
      }
      return NextResponse.json(
        { error: 'Fitur Varian Produk hanya tersedia untuk paket Merchant PRO.' },
        { status: 403 }
      );
    }

    const parsedCategoryId = categoryId ? Number(categoryId) : null;
    const parsedPrice = Number(price);
    const parsedCompareAtPrice =
      compareAtPrice && Number(compareAtPrice) > parsedPrice
        ? Number(compareAtPrice)
        : null;

    await db.execute(
      `UPDATE products 
       SET category_id = ?, name = ?, description = ?, price = ?, compare_at_price = ?, variants = ?, image_url = ?, image_file_id = ?
       WHERE id = ? AND store_id = ?`,
      [
        parsedCategoryId,
        name.trim(),
        description?.trim() || null,
        parsedPrice,
        parsedCompareAtPrice,
        cleanVariants ? JSON.stringify(cleanVariants) : null,
        imageUrl || null,
        imageFileId || null,
        id,
        session.storeId,
      ]
    );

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
        price: parsedPrice,
        compare_at_price: parsedCompareAtPrice,
        variants: cleanVariants,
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