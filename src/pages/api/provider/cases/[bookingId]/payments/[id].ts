import type { APIRoute } from 'astro';
import {
  jsonResponse,
  logCaseActionAndNotify,
  requireProviderBooking,
} from '../../../../../../lib/providerCaseWorkspace';

export const prerender = false;

export const PATCH: APIRoute = async ({ request, params }) => {
  try {
    const ctx = await requireProviderBooking(request, params.bookingId);
    if ('errorResponse' in ctx) return ctx.errorResponse;

    const { pool, provider, booking, bookingId } = ctx;
    const paymentId = parseInt(String(params.id || ''), 10);
    if (!paymentId || isNaN(paymentId)) {
      return jsonResponse({ success: false, error: 'Invalid payment ID.' }, 400);
    }

    const existingRes = await pool.query(
      'SELECT * FROM case_payments WHERE id = $1 AND booking_id = $2 AND provider_id = $3 LIMIT 1',
      [paymentId, bookingId, provider.id]
    );
    if (existingRes.rows.length === 0) {
      return jsonResponse({ success: false, error: 'Payment milestone not found.' }, 404);
    }

    const existing = existingRes.rows[0];
    const body = await request.json();
    const nextStatus = body.status === 'Paid' ? 'Paid' : body.status === 'Pending' ? 'Pending' : (existing.status === 'Paid' ? 'Pending' : 'Paid');

    const updRes = await pool.query(
      `UPDATE case_payments
       SET status = $1
       WHERE id = $2 AND booking_id = $3 AND provider_id = $4
       RETURNING *`,
      [nextStatus, paymentId, bookingId, provider.id]
    );

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actionText: `Marked payment milestone "${existing.name}" as ${nextStatus}`,
      notifyTitle: `Payment Milestone ${nextStatus}`,
      notifyMessage: `Payment milestone "${existing.name}" (₹${Number(existing.amount || 0).toLocaleString('en-IN')}) is now marked ${nextStatus}.`,
    });

    const row = updRes.rows[0];
    return jsonResponse({ success: true, payment: { ...row, amount: Number(row.amount) || 0 } });
  } catch (err: any) {
    console.error('[API /payments/[id] PATCH] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
