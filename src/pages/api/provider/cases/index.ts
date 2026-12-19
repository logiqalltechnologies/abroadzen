import type { APIRoute } from 'astro';
import { jsonResponse, requireProviderAuth } from '../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  try {
    const auth = await requireProviderAuth(request);
    if ('errorResponse' in auth) return auth.errorResponse;

    const { pool, provider } = auth;
    const result = await pool.query(
      `SELECT id, seeker_id, expert_id, seeker_name, seeker_email, seeker_phone,
              expert_name, expert_email, visa_category, booking_date, status, details, created_at
       FROM bookings
       WHERE expert_id = $1 OR (COALESCE($2, '') != '' AND LOWER(COALESCE(expert_email, '')) = LOWER($2))
       ORDER BY created_at DESC, id DESC
       LIMIT 100`,
      [provider.id, provider.email || '']
    );

    return jsonResponse({ success: true, cases: result.rows });
  } catch (err: any) {
    console.error('[API /api/provider/cases GET] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const auth = await requireProviderAuth(request);
    if ('errorResponse' in auth) return auth.errorResponse;

    const { pool, provider } = auth;
    const body = await request.json();
    const seekerName = String(body.seekerName || body.applicantName || '').trim();
    const seekerEmail = String(body.seekerEmail || body.applicantEmail || '').trim().toLowerCase();
    const seekerPhone = String(body.seekerPhone || body.applicantPhone || '').trim();
    const visaCategory = String(body.visaCategory || 'Visa Application').trim();
    const details = String(body.details || '').trim();

    if (!seekerName) {
      return jsonResponse({ success: false, error: 'Applicant name is required.' }, 400);
    }

    const insertRes = await pool.query(
      `INSERT INTO bookings (
        seeker_id, expert_id, seeker_name, seeker_email, seeker_phone,
        expert_name, expert_email, visa_category, details, status
      ) VALUES (0, $1, $2, $3, $4, $5, $6, $7, $8, 'confirmed')
      RETURNING *`,
      [
        provider.id,
        seekerName,
        seekerEmail,
        seekerPhone,
        provider.business_name || 'Service Provider',
        provider.email || '',
        visaCategory,
        details || 'Visa case opened by service provider.',
      ]
    );

    return jsonResponse({ success: true, booking: insertRes.rows[0] }, 201);
  } catch (err: any) {
    console.error('[API /api/provider/cases POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
