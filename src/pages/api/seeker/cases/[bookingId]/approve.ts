import type { APIRoute } from 'astro';
import {
  activateWorkflowOnApproval,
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
    let userNote = '';
    try {
      const body = await request.json();
      userNote = String(body?.user_note || '').trim();
    } catch {
      userNote = '';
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
       SET status = 'approved',
           user_note = CASE WHEN $2 != '' THEN $2 ELSE user_note END,
           user_responded_at = NOW(),
           updated_at = NOW()
       WHERE booking_id = $1`,
      [bookingId, userNote]
    );

    await pool.query(
      `UPDATE bookings SET case_status = 'in_progress' WHERE id = $1`,
      [bookingId]
    );

    await activateWorkflowOnApproval(pool, bookingId, booking.expert_id);

    const updatedBooking = { ...booking, case_status: 'in_progress' };
    await logCaseActionAndNotify(pool, {
      booking: updatedBooking,
      providerId: booking.expert_id,
      actorRole: 'Applicant',
      actionText: userNote
        ? `Applicant approved provider requirements ("${reqRes.rows[0].title}"): ${userNote}`
        : `Applicant approved provider requirements ("${reqRes.rows[0].title}") and unlocked workflow`,
      notifyTarget: 'expert',
      notifyType: 'requirement_approved',
      notifyTitle: 'Requirements Approved — Process Started',
      notifyMessage: `${booking.seeker_name || 'Your applicant'} approved your submitted requirements for Case #${bookingId}. Visa workflow is now unlocked.`,
    });

    const bundle = await fetchFullWorkspaceBundle(pool, bookingId, booking.expert_id);
    return jsonResponse({
      success: true,
      case_status: 'in_progress',
      ...bundle,
    });
  } catch (err: any) {
    console.error('[API /seeker/cases/[bookingId]/approve POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
