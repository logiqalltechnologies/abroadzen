import type { APIRoute } from 'astro';
import {
  jsonResponse,
  logCaseActionAndNotify,
  requireProviderBooking,
  requireUnlockedBooking,
} from '../../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const POST: APIRoute = async ({ request, params }) => {
  try {
    const ctx = await requireProviderBooking(request, params.bookingId);
    if ('errorResponse' in ctx) return ctx.errorResponse;

    const { pool, provider, booking, bookingId } = ctx;
    const lockedResponse = requireUnlockedBooking(booking);
    if (lockedResponse) return lockedResponse;
    const body = await request.json();
    const name = String(body.name || '').trim();
    const description = String(body.description || '').trim();
    const owner = String(body.owner || 'Provider').trim() || 'Provider';
    const note = String(body.note || '').trim();

    if (!name) {
      return jsonResponse({ success: false, error: 'Milestone name is required.' }, 400);
    }

    const maxRes = await pool.query(
      'SELECT COALESCE(MAX(step_order), 0)::int AS max_order FROM case_workflow_milestones WHERE booking_id = $1 AND provider_id = $2',
      [bookingId, provider.id]
    );
    const nextOrder = (maxRes.rows[0]?.max_order || 0) + 1;

    const insertRes = await pool.query(
      `INSERT INTO case_workflow_milestones (
        booking_id, provider_id, step_order, name, description, owner, status, note
      ) VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7)
      RETURNING *`,
      [bookingId, provider.id, nextOrder, name, description, owner, note]
    );

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actionText: `Added workflow milestone #${nextOrder}: "${name}"`,
      notifyTitle: 'New Visa Workflow Milestone Added',
      notifyMessage: `Your consultant added milestone "${name}" to your visa application workflow.`,
    });

    return jsonResponse({ success: true, milestone: insertRes.rows[0] }, 201);
  } catch (err: any) {
    console.error('[API /workflow POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
