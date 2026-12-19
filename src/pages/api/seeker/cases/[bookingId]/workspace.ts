import type { APIRoute } from 'astro';
import {
  ensureConsentRow,
  fetchFullWorkspaceBundle,
  jsonResponse,
  requireSeekerBooking,
} from '../../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const GET: APIRoute = async ({ request, params }) => {
  try {
    const ctx = await requireSeekerBooking(request, params.bookingId);
    if ('errorResponse' in ctx) return ctx.errorResponse;

    const { pool, booking, bookingId } = ctx;
    await ensureConsentRow(pool, bookingId);

    const expertRes = await pool.query(
      'SELECT id, full_name, business_name, advisor_type, email, contact_number, city, country FROM experts WHERE id = $1 LIMIT 1',
      [booking.expert_id]
    );
    const providerInfo = expertRes.rows[0] || null;
    const bundle = await fetchFullWorkspaceBundle(pool, bookingId, booking.expert_id);

    return jsonResponse({
      success: true,
      booking: {
        ...booking,
        provider_name: providerInfo?.business_name || providerInfo?.full_name || 'Service Provider',
        provider_category: providerInfo?.advisor_type || '',
      },
      case_status: booking.case_status || 'provider_requirements_pending',
      ...bundle,
    });
  } catch (err: any) {
    console.error('[API /seeker/cases/[bookingId]/workspace GET] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
