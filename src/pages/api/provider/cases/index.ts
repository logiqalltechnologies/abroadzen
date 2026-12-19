import type { APIRoute } from 'astro';
import { jsonResponse, requireProviderAuth } from '../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  try {
    const auth = await requireProviderAuth(request);
    if ('errorResponse' in auth) return auth.errorResponse;

    const { pool, provider } = auth;
    const result = await pool.query(
      `SELECT b.id, b.seeker_id, b.expert_id, b.seeker_name, b.seeker_email, b.seeker_phone,
              b.expert_name, b.expert_email, b.visa_category, b.booking_date, b.status,
              COALESCE(b.case_status, 'provider_requirements_pending') AS case_status,
              b.details, b.created_at,
              ar.status AS requirement_status,
              ar.title AS requirement_title
       FROM bookings b
       LEFT JOIN appointment_requirements ar ON ar.booking_id = b.id
       WHERE b.expert_id = $1 OR (COALESCE($2, '') != '' AND LOWER(COALESCE(b.expert_email, '')) = LOWER($2))
       ORDER BY b.created_at DESC, b.id DESC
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
    const seekerName = String(body.seekerName || body.seeker_name || body.applicantName || '').trim();
    const seekerEmail = String(body.seekerEmail || body.seeker_email || body.applicantEmail || '').trim().toLowerCase();
    const seekerPhone = String(body.seekerPhone || body.seeker_phone || body.applicantPhone || '').trim();
    const visaCategory = String(body.visaCategory || body.visa_category || 'Visa Application').trim();
    const details = String(body.details || '').trim();

    if (!seekerName) {
      return jsonResponse({ success: false, error: 'Applicant name is required.' }, 400);
    }

    let seekerId = 0;
    if (seekerEmail) {
      const sRes = await pool.query('SELECT id FROM seekers WHERE LOWER(email) = LOWER($1) LIMIT 1', [seekerEmail]);
      if (sRes.rows[0]?.id) seekerId = Number(sRes.rows[0].id);
    }

    const insertRes = await pool.query(
      `INSERT INTO bookings (
        seeker_id, expert_id, seeker_name, seeker_email, seeker_phone,
        expert_name, expert_email, visa_category, details, status, case_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'confirmed', 'provider_requirements_pending')
      RETURNING *`,
      [
        seekerId,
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

    return jsonResponse({ success: true, booking: insertRes.rows[0], case: insertRes.rows[0] }, 201);
  } catch (err: any) {
    console.error('[API /api/provider/cases POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
