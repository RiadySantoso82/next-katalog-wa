import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createSession } from '@/lib/auth';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

interface GoogleUserInfo {
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

export async function GET(req: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const { searchParams } = new URL(req.url);

  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const oauthError = searchParams.get('error');
  const savedState = req.cookies.get('google_oauth_state')?.value;

  const clearStateCookie = (res: NextResponse) => {
    res.cookies.delete('google_oauth_state');
    return res;
  };

  if (oauthError || !code || !state || !savedState || state !== savedState) {
    return clearStateCookie(
      NextResponse.redirect(`${appUrl}/login?error=google_auth_failed`)
    );
  }

  try {
    // 1. Tukar authorization code dengan access_token
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${appUrl}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return clearStateCookie(
        NextResponse.redirect(`${appUrl}/login?error=google_token_failed`)
      );
    }

    // 2. Ambil profil akun Google
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile: GoogleUserInfo = await profileRes.json();
    if (!profileRes.ok || !profile.email) {
      return clearStateCookie(
        NextResponse.redirect(`${appUrl}/login?error=google_profile_failed`)
      );
    }

    const email = profile.email.toLowerCase().trim();
    const displayName = (profile.name || email.split('@')[0]).trim();

    // 3. Cek apakah user sudah terdaftar di database
    const [existingRows] = await db.execute<RowDataPacket[]>(
      `SELECT u.id AS user_id, u.name, u.email, u.google_id, s.id AS store_id
       FROM users u
       LEFT JOIN stores s ON s.user_id = u.id
       WHERE u.email = ? LIMIT 1`,
      [email]
    );

    let userId: number;
    let storeId: number;
    let userName: string;

    if (existingRows.length > 0) {
      const existing = existingRows[0];
      userId = Number(existing.user_id);
      userName = String(existing.name || displayName);

      // Tautkan google_id jika sebelumnya mendaftar via email manual
      if (!existing.google_id && profile.sub) {
        await db.execute(`UPDATE users SET google_id = ? WHERE id = ?`, [
          profile.sub,
          userId,
        ]);
      }

      if (existing.store_id) {
        storeId = Number(existing.store_id);
      } else {
        // Jaga-jaga jika baris user ada namun store belum terbuat
        const baseSlug = userName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') || 'toko';
        const slug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;

        const [storeRes] = await db.execute<ResultSetHeader>(
          `INSERT INTO stores (user_id, name, slug, whatsapp_number, plan_type)
           VALUES (?, ?, ?, NULL, 'FREE')`,
          [userId, `Toko ${userName}`, slug]
        );
        storeId = Number(storeRes.insertId);
      }
    } else {
      // 4. Pendaftaran baru: buat user + toko default dalam transaksi
      const connection = await db.getConnection();
      try {
        await connection.beginTransaction();

        const [userRes] = await connection.execute<ResultSetHeader>(
          `INSERT INTO users (name, email, google_id, password_hash)
           VALUES (?, ?, ?, NULL)`,
          [displayName, email, profile.sub]
        );
        userId = Number(userRes.insertId);

        const baseSlug = displayName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') || 'toko';
        const slug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;

        const [storeRes] = await connection.execute<ResultSetHeader>(
          `INSERT INTO stores (user_id, name, slug, whatsapp_number, plan_type)
           VALUES (?, ?, ?, NULL, 'FREE')`,
          [userId, `Toko ${displayName}`, slug]
        );
        storeId = Number(storeRes.insertId);
        userName = displayName;

        await connection.commit();
      } catch (txErr) {
        await connection.rollback();
        throw txErr;
      } finally {
        connection.release();
      }
    }

    // 5. Buat sesi JWT standar KatalogWA
    await createSession({
      userId,
      storeId,
      email,
      name: userName,
    });

    return clearStateCookie(NextResponse.redirect(`${appUrl}/dashboard`));
  } catch (error) {
    console.error('Google OAuth Callback Error:', error);
    return clearStateCookie(
      NextResponse.redirect(`${appUrl}/login?error=google_server_error`)
    );
  }
}