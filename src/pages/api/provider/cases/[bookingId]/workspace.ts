import type { APIRoute } from 'astro';
import {
  ensureConsentRow,
  fetchFullWorkspaceBundle,
  jsonResponse,
  requireProviderBooking,
} from '../../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const GET: APIRoute = async ({ request, params }) => {
  try {
    const ctx = await requireProviderBooking(request, params.bookingId);
    if ('errorResponse' in ctx) return ctx.errorResponse;

    const { pool, provider, booking, bookingId } = ctx;
    await ensureConsentRow(pool, bookingId);
    const bundle = await fetchFullWorkspaceBundle(pool, bookingId, provider.id);

    return jsonResponse({
      success: true,
      booking,
      case_status: booking.case_status || 'provider_requirements_pending',
      ...bundle,
    });
  } catch (err: any) {
    console.error('[API /workspace GET] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
