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
    const accepted = body.accepted !== undefined ? Boolean(body.accepted) : true;
    const version = String(body.agreement_version || '1.0').trim() || '1.0';

    await pool.query(
      `INSERT INTO case_terms_consent (booking_id, agreement_version)
       VALUES ($1, $2)
       ON CONFLICT (booking_id) DO NOTHING`,
      [bookingId, version]
    );

    const res = await pool.query(
      `UPDATE case_terms_consent
       SET provider_accepted = $1,
           provider_accepted_at = CASE WHEN $1 THEN NOW() ELSE NULL END,
           agreement_version = $2,
           updated_at = NOW()
       WHERE booking_id = $3
       RETURNING *`,
      [accepted, version, bookingId]
    );
    const consent = res.rows[0];
    const mutualAccepted = Boolean(consent?.provider_accepted && consent?.applicant_accepted);

    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actorRole: 'Service Provider',
      actionText: `Service Provider ${accepted ? 'accepted' : 'withdrew'} Visa Assistance Terms v${version}`,
      notifyType: 'consent_updated',
      notifyTitle: mutualAccepted ? 'Mutual Service Terms Confirmed' : 'Service Provider Consent Updated',
      notifyMessage: mutualAccepted
        ? `Both parties have accepted Visa Assistance Terms v${version} for case #${bookingId}.`
        : `Service Provider recorded Terms & Consent v${version}.`,
    });

    return jsonResponse({
      success: true,
      consent,
      mutualAccepted,
    });
  } catch (err: any) {
    console.error('[API /consent POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
