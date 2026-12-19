import type { APIRoute } from 'astro';
import {
  jsonResponse,
  logCaseActionAndNotify,
  requireProviderBooking,
} from '../../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const POST: APIRoute = async ({ request, params }) => {
  try {
    const ctx = await requireProviderBooking(request, params.bookingId);
    if ('errorResponse' in ctx) return ctx.errorResponse;

    const { pool, provider, booking, bookingId } = ctx;
    const body = await request.json();
    const category = String(body.category || 'Milestone Delivery').trim();
    const subject = String(body.subject || '').trim();
    const detail = String(body.detail || '').trim();
    const raisedBy = String(body.raised_by || 'Service Provider').trim() || 'Service Provider';

    if (!subject || !detail) {
      return jsonResponse({ success: false, error: 'Dispute subject and details are required.' }, 400);
    }

    const cntRes = await pool.query(
      'SELECT COUNT(*)::int AS cnt FROM case_disputes WHERE booking_id = $1',
      [bookingId]
    );
    const disputeCode = `DSP-${101 + Number(cntRes.rows[0]?.cnt || 0)}`;

    const insertRes = await pool.query(
      `INSERT INTO case_disputes (booking_id, dispute_code, category, subject, detail, status, raised_by)
       VALUES ($1, $2, $3, $4, $5, 'Open', $6)
       RETURNING *`,
      [bookingId, disputeCode, category, subject, detail, raisedBy]
    );

    const dispute = { ...insertRes.rows[0], comments: [] };

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actorRole: raisedBy,
      actionText: `Opened dispute ${disputeCode}: "${subject}" (${category})`,
      notifyTitle: `Case Dispute Raised (${disputeCode})`,
      notifyMessage: `${raisedBy} raised dispute ${disputeCode} ("${subject}") in category ${category}.`,
    });

    return jsonResponse({ success: true, dispute }, 201);
  } catch (err: any) {
    console.error('[API /disputes POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
