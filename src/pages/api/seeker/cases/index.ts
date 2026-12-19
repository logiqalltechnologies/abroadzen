import type { APIRoute } from 'astro';
import { jsonResponse, requireSeekerAuth } from '../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  try {
    const auth = await requireSeekerAuth(request);
    if ('errorResponse' in auth) return auth.errorResponse;

    const { pool, seeker } = auth;
    const res = await pool.query(
      `SELECT b.*,
              COALESCE(NULLIF(e.business_name, ''), NULLIF(e.full_name, ''), 'Service Provider') AS provider_name,
              COALESCE(e.advisor_type, '') AS provider_category,
              e.email AS provider_email,
              ar.title AS requirement_title,
              ar.status AS requirement_status,
              ar.submitted_at AS requirement_submitted_at,
              ar.estimated_timeline AS requirement_timeline,
              ar.user_note AS requirement_user_note,
              (SELECT COUNT(*)::int FROM case_workflow_milestones m WHERE m.booking_id = b.id AND m.status = 'done') AS done_milestones,
              (SELECT COUNT(*)::int FROM case_workflow_milestones m WHERE m.booking_id = b.id) AS total_milestones,
              (SELECT COUNT(*)::int FROM case_documents d WHERE d.booking_id = b.id) AS total_documents,
              (SELECT COUNT(*)::int FROM case_disputes dp WHERE dp.booking_id = b.id AND dp.status != 'Resolved') AS open_disputes
       FROM bookings b
       LEFT JOIN experts e ON e.id = b.expert_id
       LEFT JOIN appointment_requirements ar ON ar.booking_id = b.id
       WHERE b.seeker_id = $1 OR LOWER(b.seeker_email) = LOWER($2)
       ORDER BY b.created_at DESC`,
      [seeker.id, seeker.email]
    );

    return jsonResponse({ success: true, cases: res.rows });
  } catch (err: any) {
    console.error('[API /seeker/cases GET] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
