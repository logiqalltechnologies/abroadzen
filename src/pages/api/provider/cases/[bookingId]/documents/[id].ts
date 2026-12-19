import type { APIRoute } from 'astro';
import {
  jsonResponse,
  logCaseActionAndNotify,
  requireProviderBooking,
  requireUnlockedBooking,
} from '../../../../../../lib/providerCaseWorkspace';

export const prerender = false;

const DECISION_STATUS_MAP: Record<string, string> = {
  approved: 'Verified',
  approve: 'Verified',
  verified: 'Verified',
  'review required': 'Uploaded',
  review: 'Uploaded',
  refused: 'Rejected',
  refuse: 'Rejected',
  rejected: 'Rejected',
};

export const PATCH: APIRoute = async ({ request, params }) => {
  try {
    const ctx = await requireProviderBooking(request, params.bookingId);
    if ('errorResponse' in ctx) return ctx.errorResponse;

    const { pool, provider, booking, bookingId } = ctx;
    const lockedResponse = requireUnlockedBooking(booking);
    if (lockedResponse) return lockedResponse;
    const docId = parseInt(String(params.id || ''), 10);
    if (!docId || isNaN(docId)) {
      return jsonResponse({ success: false, error: 'Invalid document ID.' }, 400);
    }

    const existingRes = await pool.query(
      'SELECT * FROM case_documents WHERE id = $1 AND booking_id = $2 AND provider_id = $3 LIMIT 1',
      [docId, bookingId, provider.id]
    );
    if (existingRes.rows.length === 0) {
      return jsonResponse({ success: false, error: 'Document item not found.' }, 404);
    }

    const existing = existingRes.rows[0];
    const body = await request.json();

    const decisionRaw = body.decision !== undefined ? String(body.decision).trim() : '';
    let nextStatus = body.status !== undefined ? String(body.status).trim() : existing.status;
    let nextDecisionComment = body.decision_comment !== undefined ? String(body.decision_comment).trim() : (existing.decision_comment || '');

    if (decisionRaw) {
      const mapped = DECISION_STATUS_MAP[decisionRaw.toLowerCase()];
      if (!mapped) {
        return jsonResponse({ success: false, error: 'Invalid document decision.' }, 400);
      }
      if (!nextDecisionComment) {
        return jsonResponse(
          { success: false, error: 'Decision comment is required when approving, reviewing, or refusing a document.' },
          400
        );
      }
      nextStatus = mapped;
    }

    const nextAvailability = body.availability !== undefined ? String(body.availability) : existing.availability;
    const nextUserComment = body.user_comment !== undefined ? String(body.user_comment) : existing.user_comment;
    const nextProviderComment = body.provider_comment !== undefined
      ? String(body.provider_comment)
      : (decisionRaw && nextDecisionComment ? nextDecisionComment : existing.provider_comment);
    const nextFileName = body.file_name !== undefined ? String(body.file_name).trim() : existing.file_name;

    if (!decisionRaw && body.file_name && !body.status && existing.status === 'Requested') {
      nextStatus = 'Uploaded';
    }

    const updRes = await pool.query(
      `UPDATE case_documents
       SET availability = $1,
           user_comment = $2,
           provider_comment = $3,
           status = $4,
           file_name = $5,
           decision_comment = $6,
           updated_at = NOW()
       WHERE id = $7 AND booking_id = $8 AND provider_id = $9
       RETURNING *`,
      [
        nextAvailability,
        nextUserComment,
        nextProviderComment,
        nextStatus,
        nextFileName,
        nextDecisionComment,
        docId,
        bookingId,
        provider.id,
      ]
    );

    const actionText = decisionRaw
      ? `Recorded "${decisionRaw}" (${nextStatus}) on document "${existing.name}": ${nextDecisionComment}`
      : nextFileName && nextFileName !== existing.file_name
      ? `Attached file "${nextFileName}" to document "${existing.name}"`
      : `Updated details for document "${existing.name}" (${nextStatus})`;

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actionText,
      notifyType: 'document_update',
      notifyTitle: decisionRaw ? `Document ${nextStatus}: ${existing.name}` : `Document Updated: ${existing.name}`,
      notifyMessage: actionText,
    });

    return jsonResponse({ success: true, document: updRes.rows[0] });
  } catch (err: any) {
    console.error('[API /documents/[id] PATCH] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
