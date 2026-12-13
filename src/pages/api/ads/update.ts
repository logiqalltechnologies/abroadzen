import type { APIRoute } from 'astro';
import { getPool, runMigrations } from '../../../backend/db';
import { verifySession } from '../../../backend/auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json().catch(() => ({}));
    const rawId = body?.id;
    const numericId = Number(rawId);

    const {
      title,
      company,
      category,
      cover_photo,
      images,
      description,
      expert_email,
      country,
      price,
      ad_type,
      contact_phone,
      hashtags
    } = body;

    if (!rawId || Number.isNaN(numericId)) {
      return new Response(JSON.stringify({ status: 'error', message: 'Valid ad ID required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (!title || !category || !description) {
      return new Response(JSON.stringify({ status: 'error', message: 'Title, category, and description are required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    let resolvedEmail = (expert_email || '').trim();
    try {
      const cookieHeader = request.headers.get('Cookie') || '';
      const match = cookieHeader.match(/travltik_sid=([^;]+)/);
      if (match?.[1]) {
        const authResult = await verifySession(match[1]);
        if (authResult?.user?.email) {
          resolvedEmail = authResult.user.email;
        }
      }
    } catch {}

    await runMigrations();
    const pool = getPool();

    const normalizedImages = Array.isArray(images)
      ? images.map((s: any) => String(s || '').trim()).filter(Boolean).slice(0, 5)
      : (cover_photo && String(cover_photo).trim() ? [String(cover_photo).trim()] : []);
    const primaryCover = (cover_photo && String(cover_photo).trim()) || normalizedImages[0] || '';

    const params = [
      title,
      company || 'Service Provider',
      category,
      primaryCover,
      JSON.stringify(normalizedImages),
      description,
      country || '',
      price || 'FREE',
      ad_type || 'free',
      contact_phone || '',
      JSON.stringify(Array.isArray(hashtags) ? hashtags : []),
      numericId
    ];

    const result = resolvedEmail
      ? await pool.query(
          `UPDATE ads
           SET title = $1, company = $2, category = $3, cover_photo = $4, images = $5, description = $6,
               country = $7, price = $8, ad_type = $9, contact_phone = $10, hashtags = $11
           WHERE id = $12 AND (LOWER(expert_email) = LOWER($13) OR expert_email IS NULL OR expert_email = '')
           RETURNING *;`,
          [...params, resolvedEmail]
        )
      : await pool.query(
          `UPDATE ads
           SET title = $1, company = $2, category = $3, cover_photo = $4, images = $5, description = $6,
               country = $7, price = $8, ad_type = $9, contact_phone = $10, hashtags = $11
           WHERE id = $12
           RETURNING *;`,
          params
        );

    if (!result.rows.length) {
      return new Response(JSON.stringify({ status: 'error', message: 'Ad not found or unauthorized.' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({
      status: 'success',
      message: 'Classified ad updated successfully!',
      ad: result.rows[0]
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    console.error('Failed to update ad:', err);
    return new Response(JSON.stringify({
      status: 'error',
      message: err?.message || 'Failed to update ad.'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
