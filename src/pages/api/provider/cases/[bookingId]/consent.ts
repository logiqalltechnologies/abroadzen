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
    const role = String(body.role || 'provider').trim().toLowerCase();
    const accepted = body.accepted !== undefined ? Boolean(body.accepted) : true;
    const version = String(body.agreement_version || '1.0').trim() || '1.0';

    if (role !== 'provider' && role !== 'applicant') {
      return jsonResponse({ success: false, error: 'Role must be "provider" or "applicant".' }, 400);
    }

    await pool.query(
      `INSERT INTO case_terms_consent (booking_id, agreement_version)
       VALUES ($1, $2)
       ON CONFLICT (booking_id) DO NOTHING`,
      [bookingId, version]
    );

    const updQuery =
      role === 'provider'
        ? `UPDATE case_terms_consent
           SET provider_accepted = $1,
               provider_accepted_at = CASE WHEN $1 THEN NOW() ELSE NULL END,
               agreement_version = $2,
               updated_at = NOW()
           WHERE booking_id = $3
           RETURNING *`
        : `UPDATE case_terms_consent
           SET applicant_accepted = $1,
               applicant_accepted_at = CASE WHEN $1 THEN NOW() ELSE NULL END,
               agreement_version = $2,
               updated_at = NOW()
           WHERE booking_id = $3
           RETURNING *`;

    const res = await pool.query(updQuery, [accepted, version, bookingId]);
    const consent = res.rows[0];
    const mutualAccepted = Boolean(consent?.provider_accepted && consent?.applicant_accepted);

    const actorLabel = role === 'provider' ? 'Service Provider' : 'Visa Seeker';
    await logCaseActionAndNotify(pool, {
      booking,
      providerId: provider.id,
      actorRole: actorLabel,
      actionText: `${actorLabel} ${accepted ? 'accepted' : 'withdrew'} Visa Assistance Terms v${version}`,
      notifyTitle: mutualAccepted ? 'Mutual Service Terms Confirmed' : `${actorLabel} Consent Updated`,
      notifyMessage: mutualAccepted
        ? `Both parties have accepted Visa Assistance Terms v${version} for case #${bookingId}.`
        : `${actorLabel} recorded Terms & Consent v${version}.`,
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
