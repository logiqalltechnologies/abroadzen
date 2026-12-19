import type { APIRoute } from 'astro';
import {
  jsonResponse,
  logCaseActionAndNotify,
  requireProviderBooking,
  requireUnlockedBooking,
} from '../../../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const PATCH: APIRoute = async ({ request, params }) => {
  try {
    const ctx = await requireProviderBooking(request, params.bookingId);
    if ('errorResponse' in ctx) return ctx.errorResponse;

    const { pool, provider, booking, bookingId } = ctx;
    const lockedResponse = requireUnlockedBooking(booking);
    if (lockedResponse) return lockedResponse;
    const milestoneId = parseInt(String(params.id || ''), 10);
    if (!milestoneId || isNaN(milestoneId)) {
      return jsonResponse({ success: false, error: 'Invalid milestone ID.' }, 400);
    }

    const existingRes = await pool.query(
      'SELECT * FROM case_workflow_milestones WHERE id = $1 AND booking_id = $2 AND provider_id = $3 LIMIT 1',
      [milestoneId, bookingId, provider.id]
    );
    if (existingRes.rows.length === 0) {
      return jsonResponse({ success: false, error: 'Workflow milestone not found.' }, 404);
    }

    const existing = existingRes.rows[0];
    const body = await request.json();

    const allowedStatuses = new Set(['pending', 'progress', 'done']);
    const nextStatus = body.status !== undefined
      ? (allowedStatuses.has(String(body.status)) ? String(body.status) : existing.status)
      : existing.status;

    const nextCompletedDate =
      nextStatus === 'done'
        ? String(body.completed_date || existing.completed_date || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }))
        : body.status === 'pending' || body.status === 'progress'
        ? null
        : existing.completed_date;

    const nextNote = body.note !== undefined ? String(body.note) : existing.note;

    const updRes = await pool.query(
      `UPDATE case_workflow_milestones
       SET status = $1, completed_date = $2, note = $3, updated_at = NOW()
       WHERE id = $4 AND booking_id = $5 AND provider_id = $6
       RETURNING *`,
      [nextStatus, nextCompletedDate, nextNote, milestoneId, bookingId, provider.id]
    );

    const statusChanged = nextStatus !== existing.status;
    const noteChanged = body.note !== undefined && String(body.note) !== String(existing.note || '');
    const actionParts: string[] = [];
    if (statusChanged) {
      actionParts.push(
        nextStatus === 'done'
          ? `Marked milestone "${existing.name}" complete`
          : `Updated milestone "${existing.name}" status to ${nextStatus}`
      );
    }
    if (noteChanged) {
      actionParts.push(`Updated note on "${existing.name}"`);
    }

    if (actionParts.length > 0) {
      await logCaseActionAndNotify(pool, {
        booking,
        providerId: provider.id,
        actionText: actionParts.join(' · '),
        notifyTitle: `Workflow Updated: ${existing.name}`,
        notifyMessage: actionParts.join('. '),
      });
    }

    return jsonResponse({ success: true, milestone: updRes.rows[0] });
  } catch (err: any) {
    console.error('[API /workflow/[id] PATCH] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
