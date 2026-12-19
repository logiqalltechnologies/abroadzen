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
    const payee = String(body.payee || 'To be confirmed').trim() || 'To be confirmed';
    const amount = Number(body.amount);
    const costType = String(body.cost_type || 'Provider fee').trim() || 'Provider fee';
    const note = String(body.note || '').trim();

    if (!name || !Number.isFinite(amount) || amount < 0) {
      return jsonResponse({ success: false, error: 'Valid cost description and non-negative amount are required.' }, 400);
    }

    const insertRes = await pool.query(
      `INSERT INTO case_costs (booking_id, provider_id, name, payee, amount, cost_type, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [bookingId, provider.id, name, payee, amount.toFixed(2), costType, note]
    );

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actionText: `Added itemized cost "${name}" (${costType}) — ₹${amount.toLocaleString('en-IN')}`,
      notifyTitle: 'New Case Cost Component Added',
      notifyMessage: `Consultant added "${name}" (${costType}, ₹${amount.toLocaleString('en-IN')}) to your case cost breakdown.`,
    });

    const row = insertRes.rows[0];
    return jsonResponse({ success: true, cost: { ...row, amount: Number(row.amount) || 0 } }, 201);
  } catch (err: any) {
    console.error('[API /costs POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
