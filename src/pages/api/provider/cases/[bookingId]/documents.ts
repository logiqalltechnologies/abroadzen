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
    const requestedByDate = String(body.requested_by_date || '').trim() || new Date(Date.now() + 5 * 86400000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const availability = ['Available', 'Partially available', 'Not available'].includes(String(body.availability))
      ? String(body.availability)
      : 'Not available';
    const providerComment = String(body.provider_comment || '').trim();
    const userComment = String(body.user_comment || '').trim();
    const fileName = String(body.file_name || '').trim();
    const status = fileName ? 'Uploaded' : 'Requested';

    if (!name) {
      return jsonResponse({ success: false, error: 'Document name is required.' }, 400);
    }

    const insertRes = await pool.query(
      `INSERT INTO case_documents (
        booking_id, provider_id, name, requested_by_date, availability,
        user_comment, provider_comment, status, file_name
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [bookingId, provider.id, name, requestedByDate, availability, userComment, providerComment, status, fileName]
    );

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actionText: `Requested document "${name}" (due: ${requestedByDate})`,
      notifyTitle: `Document Requested: ${name}`,
      notifyMessage: `Your service provider requested "${name}" by ${requestedByDate}. Please upload it to the Documents Vault.`,
    });

    return jsonResponse({ success: true, document: insertRes.rows[0] }, 201);
  } catch (err: any) {
    console.error('[API /documents POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
