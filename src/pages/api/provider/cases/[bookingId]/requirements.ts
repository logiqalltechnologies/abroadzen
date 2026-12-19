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

    const title = String(body.title || '').trim();
    const instructions = String(body.instructions || '').trim();
    const estimatedTimeline = String(body.estimated_timeline || '').trim();
    const requiredItems = Array.isArray(body.required_items)
      ? body.required_items.map((x: any) => String(x || '').trim()).filter(Boolean)
      : [];

    if (!title) {
      return jsonResponse({ success: false, error: 'Requirement title is required.' }, 400);
    }

    const existingReqRes = await pool.query(
      'SELECT id FROM appointment_requirements WHERE booking_id = $1 LIMIT 1',
      [bookingId]
    );
    const isResubmit = existingReqRes.rows.length > 0;

    const upsertRes = await pool.query(
      `INSERT INTO appointment_requirements (
        booking_id, provider_id, title, instructions, required_items,
        estimated_timeline, status, user_note, submitted_at, user_responded_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5::jsonb, $6, 'pending_user_approval', NULL, NOW(), NULL, NOW())
      ON CONFLICT (booking_id) DO UPDATE SET
        provider_id = EXCLUDED.provider_id,
        title = EXCLUDED.title,
        instructions = EXCLUDED.instructions,
        required_items = EXCLUDED.required_items,
        estimated_timeline = EXCLUDED.estimated_timeline,
        status = 'pending_user_approval',
        user_note = NULL,
        submitted_at = NOW(),
        user_responded_at = NULL,
        updated_at = NOW()
      RETURNING *`,
      [bookingId, provider.id, title, instructions, JSON.stringify(requiredItems), estimatedTimeline]
    );

    await pool.query(
      `UPDATE bookings SET case_status = 'awaiting_user_approval' WHERE id = $1`,
      [bookingId]
    );

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actorRole: 'Service Provider',
      actionText: isResubmit
        ? `Resubmitted updated case requirements "${title}" (${requiredItems.length} item${requiredItems.length === 1 ? '' : 's'}) — awaiting applicant approval.`
        : `Submitted case requirements "${title}" (${requiredItems.length} item${requiredItems.length === 1 ? '' : 's'}) — awaiting applicant approval.`,
      notifyType: isResubmit ? 'requirement_resubmitted' : 'requirement_submitted',
      notifyTarget: 'seeker',
      notifyTitle: isResubmit
        ? 'Action Required: Review Updated Requirements'
        : 'Action Required: Review Provider Requirements',
      notifyMessage: `${provider.business_name || 'Your consultant'} ne aapke appointment ke liye requirements submit ki hain ("${title}"). Process start karne ke liye review aur approve karein.`,
    });

    const row = upsertRes.rows[0];
    return jsonResponse({
      success: true,
      case_status: 'awaiting_user_approval',
      requirements: {
        ...row,
        required_items: requiredItems,
      },
    });
  } catch (err: any) {
    console.error('[API /requirements POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
