import type { APIRoute } from 'astro';
import {
  jsonResponse,
  logCaseActionAndNotify,
  requireProviderBooking,
} from '../../../../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const POST: APIRoute = async ({ request, params }) => {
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
      return jsonResponse({ success: false, error: 'Dispute not found for this booking.' }, 404);
    }

    const existing = existingRes.rows[0];
    const body = await request.json();
    const authorRole = String(body.author_role || 'Service Provider').trim() || 'Service Provider';
    const commentText = String(body.comment_text || '').trim();

    if (!commentText) {
      return jsonResponse({ success: false, error: 'Comment text is required.' }, 400);
    }

    const insertRes = await pool.query(
      `INSERT INTO case_dispute_comments (dispute_id, author_role, comment_text)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [disputeId, authorRole, commentText]
    );

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actorRole: authorRole,
      actionText: `Added comment on dispute ${existing.dispute_code}: "${commentText}"`,
      notifyTitle: `New Comment on Dispute ${existing.dispute_code}`,
      notifyMessage: `${authorRole} commented on ${existing.dispute_code}: "${commentText}"`,
    });

    return jsonResponse({ success: true, comment: insertRes.rows[0] }, 201);
  } catch (err: any) {
    console.error('[API /disputes/[id]/comments POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
