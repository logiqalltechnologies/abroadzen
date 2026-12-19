import type { APIRoute } from 'astro';
import {
  jsonResponse,
  logCaseActionAndNotify,
  requireSeekerBooking,
} from '../../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const POST: APIRoute = async ({ request, params }) => {
  try {
    const ctx = await requireSeekerBooking(request, params.bookingId);
    if ('errorResponse' in ctx) return ctx.errorResponse;

    const { pool, booking, bookingId } = ctx;
    const body = await request.json();
    const category = String(body.category || 'Milestone Delivery').trim();
    const subject = String(body.subject || '').trim();
    const detail = String(body.detail || '').trim();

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
       VALUES ($1, $2, $3, $4, $5, 'Open', 'Applicant')
       RETURNING *`,
      [bookingId, disputeCode, category, subject, detail]
    );

    const dispute = { ...insertRes.rows[0], comments: [] };

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: booking.expert_id,
      actorRole: 'Applicant',
      actionText: `Applicant opened dispute ${disputeCode}: "${subject}" (${category})`,
      notifyTarget: 'expert',
      notifyType: 'dispute_raised',
      notifyTitle: `Case Dispute Raised (${disputeCode})`,
      notifyMessage: `Applicant raised dispute ${disputeCode} ("${subject}") in category ${category}.`,
    });

    return jsonResponse({ success: true, dispute }, 201);
  } catch (err: any) {
    console.error('[API /seeker/cases/[bookingId]/disputes POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
