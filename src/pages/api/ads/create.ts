import type { APIRoute } from 'astro';
import { getPool, runMigrations } from '../../../backend/db';
import { verifySession } from '../../../backend/auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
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
      hashtags,
      terms_accepted,
      terms_accepted_at,
      commission_rate
    } = body;

    if (terms_accepted === false) {
      return new Response(JSON.stringify({ status: 'error', message: 'You must agree to the Commission Structure and Escrow Settlement Policy to continue.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const isTermsAccepted = Boolean(terms_accepted);
    const parsedAcceptedAt = isTermsAccepted
      ? (terms_accepted_at && !isNaN(Date.parse(terms_accepted_at)) ? new Date(terms_accepted_at) : new Date())
      : null;
    const resolvedCommissionRate = Number.isFinite(Number(commission_rate)) ? Number(commission_rate) : 15.0;

    if (!title || !company || !category || !description) {
      return new Response(JSON.stringify({ status: 'error', message: 'Missing required advertisement details.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    let resolvedEmail = (expert_email || '').trim();
    if (!resolvedEmail) {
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
    }

    await runMigrations();
    const pool = getPool();

    const normalizedImages = Array.isArray(images)
      ? images.map((s: any) => String(s || '').trim()).filter(Boolean).slice(0, 5)
      : (cover_photo && String(cover_photo).trim() ? [String(cover_photo).trim()] : []);
    const primaryCover = (cover_photo && String(cover_photo).trim()) || normalizedImages[0] || '';

    const result = await pool.query(
      `INSERT INTO ads (title, company, category, cover_photo, images, description, expert_email, country, price, ad_type, contact_phone, hashtags, terms_accepted, terms_accepted_at, commission_rate, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 'active')
       RETURNING *;`,
      [
        title,
        company,
        category,
        primaryCover,
        JSON.stringify(normalizedImages),
        description,
        resolvedEmail,
        country || '',
        price || 'FREE',
        ad_type || 'free',
        contact_phone || '',
        JSON.stringify(Array.isArray(hashtags) ? hashtags : []),
        isTermsAccepted,
        parsedAcceptedAt,
        resolvedCommissionRate
      ]
    );

    return new Response(JSON.stringify({
      status: 'success',
      message: 'Classified ad published and live on AbroadZen!',
      ad: result.rows[0]
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    console.error('Failed to insert ad into database:', err);
    return new Response(JSON.stringify({
      status: 'error',
      message: err.message || 'Failed to save ad into database.'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
