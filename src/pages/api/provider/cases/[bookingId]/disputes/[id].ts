import type { APIRoute } from 'astro';
import {
  jsonResponse,
  logCaseActionAndNotify,
  requireProviderBooking,
} from '../../../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const PATCH: APIRoute = async ({ request, params }) => {
  try {
    const ctx = await requireProviderBooking(request, params.bookingId);
    if ('errorResponse' in ctx) return ctx.errorResponse;

    const { pool, provider, booking, bookingId } = ctx;
    const disputeId = parseInt(String(params.id || ''), 10);
    if (!disputeId || isNaN(disputeId)) {
      return jsonResponse({ success: false, error: 'Invalid dispute ID.' }, 400);
    }

    const existingRes = await pool.query(
      'SELECT * FROM case_disputes WHERE id = $1 AND booking_id = $2 LIMIT 1',
      [disputeId, bookingId]
    );
    if (existingRes.rows.length === 0) {
      return jsonResponse({ success: false, error: 'Dispute not found.' }, 404);
    }

    const existing = existingRes.rows[0];
    const body = await request.json();
    const allowed = new Set(['Open', 'Under review', 'Resolved']);
    const nextStatus = body.status && allowed.has(String(body.status))
      ? String(body.status)
      : (existing.status === 'Resolved' ? 'Open' : 'Resolved');

    const updRes = await pool.query(
      'UPDATE case_disputes SET status = $1 WHERE id = $2 AND booking_id = $3 RETURNING *',
      [nextStatus, disputeId, bookingId]
    );

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actionText: `Changed dispute ${existing.dispute_code} status to "${nextStatus}"`,
      notifyTitle: `Dispute ${existing.dispute_code}: ${nextStatus}`,
      notifyMessage: `Dispute ${existing.dispute_code} ("${existing.subject}") was marked ${nextStatus}.`,
    });

    return jsonResponse({ success: true, dispute: updRes.rows[0] });
  } catch (err: any) {
    console.error('[API /disputes/[id] PATCH] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
