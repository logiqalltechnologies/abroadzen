import type { APIRoute } from 'astro';
import {
  fetchFullWorkspaceBundle,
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
    const userNote = String(body?.user_note || '').trim();
    if (!userNote) {
      return jsonResponse(
        { success: false, error: 'Please specify what changes you are requesting.' },
        400
      );
    }

    const reqRes = await pool.query(
      'SELECT * FROM appointment_requirements WHERE booking_id = $1 LIMIT 1',
      [bookingId]
    );
    if (reqRes.rows.length === 0) {
      return jsonResponse(
        { success: false, error: 'Provider has not submitted case requirements yet.' },
        400
      );
    }

    await pool.query(
      `UPDATE appointment_requirements
       SET status = 'changes_requested',
           user_note = $2,
           user_responded_at = NOW(),
           updated_at = NOW()
       WHERE booking_id = $1`,
      [bookingId, userNote]
    );

    await pool.query(
      `UPDATE bookings SET case_status = 'changes_requested' WHERE id = $1`,
      [bookingId]
    );

    const updatedBooking = { ...booking, case_status: 'changes_requested' };
    await logCaseActionAndNotify(pool, {
      booking: updatedBooking,
      providerId: booking.expert_id,
      actorRole: 'Applicant',
      actionText: `Applicant requested changes to requirements: "${userNote}"`,
      notifyTarget: 'expert',
      notifyType: 'requirement_changes_requested',
      notifyTitle: 'Changes Requested on Requirements',
      notifyMessage: `${booking.seeker_name || 'Applicant'} requested changes on Case #${bookingId}: "${userNote}"`,
    });

    const bundle = await fetchFullWorkspaceBundle(pool, bookingId, booking.expert_id);
    return jsonResponse({
      success: true,
      case_status: 'changes_requested',
      ...bundle,
    });
  } catch (err: any) {
    console.error('[API /seeker/cases/[bookingId]/request-changes POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
