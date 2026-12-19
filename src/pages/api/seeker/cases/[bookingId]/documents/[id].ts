import type { APIRoute } from 'astro';
import {
  jsonResponse,
  logCaseActionAndNotify,
  requireSeekerBooking,
} from '../../../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const PATCH: APIRoute = async ({ request, params }) => {
  try {
    const ctx = await requireSeekerBooking(request, params.bookingId);
    if ('errorResponse' in ctx) return ctx.errorResponse;

    const { pool, booking, bookingId } = ctx;
    const docId = parseInt(String(params.id || ''), 10);
    if (!docId || isNaN(docId)) {
      return jsonResponse({ success: false, error: 'Invalid document ID.' }, 400);
    }

    const existingRes = await pool.query(
      'SELECT * FROM case_documents WHERE id = $1 AND booking_id = $2 AND provider_id = $3 LIMIT 1',
      [docId, bookingId, booking.expert_id]
    );
    if (existingRes.rows.length === 0) {
      return jsonResponse({ success: false, error: 'Document item not found.' }, 404);
    }

    const existing = existingRes.rows[0];
    const body = await request.json();

    const nextAvailability = body.availability !== undefined ? String(body.availability) : existing.availability;
    const nextUserComment = body.user_comment !== undefined ? String(body.user_comment) : existing.user_comment;
    const nextFileName = body.file_name !== undefined ? String(body.file_name).trim() : existing.file_name;

    let nextStatus = existing.status;
    if (nextFileName && existing.status === 'Requested') {
      nextStatus = 'Uploaded';
    } else if (nextFileName && existing.status === 'Rejected' && nextFileName !== existing.file_name) {
      nextStatus = 'Uploaded';
    }

    const updRes = await pool.query(
      `UPDATE case_documents
       SET availability = $1,
           user_comment = $2,
           file_name = $3,
           status = $4,
           updated_at = NOW()
       WHERE id = $5 AND booking_id = $6 AND provider_id = $7
       RETURNING *`,
      [nextAvailability, nextUserComment, nextFileName, nextStatus, docId, bookingId, booking.expert_id]
    );

    const actionText = nextFileName && nextFileName !== existing.file_name
      ? `Applicant attached file "${nextFileName}" for "${existing.name}"`
      : `Applicant updated document "${existing.name}" (${nextAvailability})`;

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: booking.expert_id,
      actorRole: 'Applicant',
      actionText,
      notifyTarget: 'expert',
      notifyType: 'document_updated',
      notifyTitle: `Applicant Document Update: ${existing.name}`,
      notifyMessage: actionText,
    });

    return jsonResponse({ success: true, document: updRes.rows[0] });
  } catch (err: any) {
    console.error('[API /seeker/cases/[bookingId]/documents/[id] PATCH] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
