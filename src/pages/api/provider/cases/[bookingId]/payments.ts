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
    const name = String(body.name || '').trim();
    const triggerCondition = String(body.trigger_condition || 'Upon milestone completion').trim();
    const amount = Number(body.amount);
    const dueDate = String(body.due_date || 'On milestone trigger').trim();
    const status = body.status === 'Paid' ? 'Paid' : 'Pending';

    if (!name || !Number.isFinite(amount) || amount < 0) {
      return jsonResponse({ success: false, error: 'Valid milestone payment name and non-negative amount are required.' }, 400);
    }

    const insertRes = await pool.query(
      `INSERT INTO case_payments (booking_id, provider_id, name, trigger_condition, amount, due_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [bookingId, provider.id, name, triggerCondition, amount.toFixed(2), dueDate, status]
    );

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actionText: `Added payment milestone "${name}" — ₹${amount.toLocaleString('en-IN')} (${status})`,
      notifyTitle: 'New Payment Milestone Scheduled',
      notifyMessage: `Payment milestone "${name}" (₹${amount.toLocaleString('en-IN')}, trigger: ${triggerCondition}) was added.`,
    });

    const row = insertRes.rows[0];
    return jsonResponse({ success: true, payment: { ...row, amount: Number(row.amount) || 0 } }, 201);
  } catch (err: any) {
    console.error('[API /payments POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
