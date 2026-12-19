import type { Pool } from 'pg';
import { getPool, runMigrations } from '../backend/db';
import { verifySession } from '../backend/auth';

export const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

export function jsonResponse(body: any, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

export const STANDARD_WORKFLOW_MILESTONES: Array<{
  step_order: number;
  name: string;
  description: string;
  owner: string;
}> = [
  {
    step_order: 1,
    name: 'Enquiry intake & applicant profile',
    description: 'Review applicant background, passport validity, destination goal, and prior travel or visa history.',
    owner: 'Applicant & Provider',
  },
  {
    step_order: 2,
    name: 'Visa route & eligibility assessment',
    description: 'Evaluate eligible visa pathways, statutory requirements, and refusal risk factors.',
    owner: 'Provider',
  },
  {
    step_order: 3,
    name: 'Quotation, scope & agreement',
    description: 'Confirm itemized cost breakdown, payment milestones, and mutual service terms consent.',
    owner: 'Provider',
  },
  {
    step_order: 4,
    name: 'Document checklist & collection',
    description: 'Request mandatory identity, financial, academic, or employment documents in the Documents Vault.',
    owner: 'Applicant',
  },
  {
    step_order: 5,
    name: 'Document quality review',
    description: 'Verify document authenticity, formatting, translations, and embassy compliance standards.',
    owner: 'Provider',
  },
  {
    step_order: 6,
    name: 'Application form preparation',
    description: 'Draft visa application forms, cover letters, SOP/explanation notes, and full filing dossier.',
    owner: 'Provider',
  },
  {
    step_order: 7,
    name: 'Appointment, fees & submission',
    description: 'Coordinate official government fee payment, biometrics/VFS appointment, and portal submission.',
    owner: 'Applicant & Provider',
  },
  {
    step_order: 8,
    name: 'Tracking, decision & closure',
    description: 'Track application progress until embassy decision and record final case completion.',
    owner: 'Provider',
  },
];

export interface ProviderAuthContext {
  pool: Pool;
  provider: {
    id: number;
    business_name: string;
    email: string;
    contact_number?: string;
    advisor_type?: string;
  };
}

export interface ProviderBookingContext extends ProviderAuthContext {
  bookingId: number;
  booking: any;
}

export async function requireProviderAuth(
  request: Request
): Promise<ProviderAuthContext | { errorResponse: Response }> {
  await runMigrations();
  const pool = getPool();
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(/travltik_sid=([^;]+)/);
  const token = match ? decodeURIComponent(match[1]) : '';

  if (!token) {
    return {
      errorResponse: jsonResponse(
        { success: false, error: 'Authentication required. Please log in as a service provider.' },
        401
      ),
    };
  }

  const authResult = await verifySession(token);
  if (!authResult || authResult.type !== 'expert' || !authResult.user?.id) {
    return {
      errorResponse: jsonResponse(
        { success: false, error: 'Service provider account access required.' },
        403
      ),
    };
  }

  return { pool, provider: authResult.user };
}

export async function requireProviderBooking(
  request: Request,
  bookingIdRaw?: string
): Promise<ProviderBookingContext | { errorResponse: Response }> {
  const auth = await requireProviderAuth(request);
  if ('errorResponse' in auth) return auth;

  const bookingId = parseInt(String(bookingIdRaw || '').replace(/\D/g, ''), 10);
  if (!bookingId || isNaN(bookingId) || bookingId <= 0) {
    return { errorResponse: jsonResponse({ success: false, error: 'Invalid bookingId.' }, 400) };
  }

  const bookingRes = await auth.pool.query('SELECT * FROM bookings WHERE id = $1 LIMIT 1', [bookingId]);
  if (bookingRes.rows.length === 0) {
    return { errorResponse: jsonResponse({ success: false, error: 'Booking case not found.' }, 404) };
  }

  const booking = bookingRes.rows[0];
  const providerEmail = String(auth.provider.email || '').trim().toLowerCase();
  const bookingExpertEmail = String(booking.expert_email || '').trim().toLowerCase();
  const bookingExpertId = Number(booking.expert_id) || 0;

  const isOwner =
    (bookingExpertId > 0 && bookingExpertId === Number(auth.provider.id)) ||
    (Boolean(providerEmail) && bookingExpertEmail === providerEmail);

  if (!isOwner) {
    return {
      errorResponse: jsonResponse(
        { success: false, error: 'Forbidden: you do not own this booking case.' },
        403
      ),
    };
  }

  return {
    pool: auth.pool,
    provider: auth.provider,
    bookingId,
    booking,
  };
}

export async function ensureInitialWorkspaceData(
  pool: Pool,
  bookingId: number,
  providerId: number
): Promise<void> {
  const wfCountRes = await pool.query(
    'SELECT COUNT(*)::int AS cnt FROM case_workflow_milestones WHERE booking_id = $1 AND provider_id = $2',
    [bookingId, providerId]
  );

  if ((wfCountRes.rows[0]?.cnt || 0) === 0) {
    for (const step of STANDARD_WORKFLOW_MILESTONES) {
      await pool.query(
        `INSERT INTO case_workflow_milestones (
          booking_id, provider_id, step_order, name, description, owner, status
        ) VALUES ($1, $2, $3, $4, $5, $6, 'pending')`,
        [bookingId, providerId, step.step_order, step.name, step.description, step.owner]
      );
    }

    await pool.query(
      `INSERT INTO case_activity_logs (booking_id, provider_id, actor_role, action_text)
       VALUES ($1, $2, 'System', 'Initialized standard 8-step visa application workflow.')`,
      [bookingId, providerId]
    );
  }

  await pool.query(
    `INSERT INTO case_terms_consent (booking_id) VALUES ($1) ON CONFLICT (booking_id) DO NOTHING`,
    [bookingId]
  );
}

export async function logCaseActionAndNotify(
  pool: Pool,
  params: {
    booking: any;
    providerId: number;
    actorRole?: string;
    actionText: string;
    notifyTitle?: string;
    notifyMessage?: string;
  }
): Promise<void> {
  const { booking, providerId, actorRole = 'Service Provider', actionText, notifyTitle, notifyMessage } = params;

  await pool.query(
    `INSERT INTO case_activity_logs (booking_id, provider_id, actor_role, action_text)
     VALUES ($1, $2, $3, $4)`,
    [booking.id, providerId, actorRole, actionText]
  );

  const applicantEmail = String(booking.seeker_email || '').trim().toLowerCase();
  if (applicantEmail && notifyTitle) {
    try {
      await pool.query(
        `INSERT INTO notifications (recipient_email, recipient_role, booking_id, title, message)
         VALUES ($1, 'applicant', $2, $3, $4)`,
        [applicantEmail, booking.id, notifyTitle, notifyMessage || actionText]
      );
    } catch (err) {
      console.warn('[notifications insert notice]', err);
    }
  }
}

export async function fetchFullWorkspaceBundle(
  pool: Pool,
  bookingId: number,
  providerId: number
) {
  const [wfRes, costRes, payRes, docRes, consentRes, dispRes, commRes, actRes] = await Promise.all([
    pool.query(
      'SELECT * FROM case_workflow_milestones WHERE booking_id = $1 AND provider_id = $2 ORDER BY step_order ASC, id ASC',
      [bookingId, providerId]
    ),
    pool.query(
      'SELECT * FROM case_costs WHERE booking_id = $1 AND provider_id = $2 ORDER BY id ASC',
      [bookingId, providerId]
    ),
    pool.query(
      'SELECT * FROM case_payments WHERE booking_id = $1 AND provider_id = $2 ORDER BY id ASC',
      [bookingId, providerId]
    ),
    pool.query(
      'SELECT * FROM case_documents WHERE booking_id = $1 AND provider_id = $2 ORDER BY id DESC',
      [bookingId, providerId]
    ),
    pool.query(
      'SELECT * FROM case_terms_consent WHERE booking_id = $1 LIMIT 1',
      [bookingId]
    ),
    pool.query(
      'SELECT * FROM case_disputes WHERE booking_id = $1 ORDER BY raised_at DESC, id DESC',
      [bookingId]
    ),
    pool.query(
      `SELECT c.* FROM case_dispute_comments c
       INNER JOIN case_disputes d ON d.id = c.dispute_id
       WHERE d.booking_id = $1
       ORDER BY c.created_at ASC, c.id ASC`,
      [bookingId]
    ),
    pool.query(
      'SELECT * FROM case_activity_logs WHERE booking_id = $1 ORDER BY created_at DESC, id DESC LIMIT 100',
      [bookingId]
    ),
  ]);

  const commentsByDispute = new Map<number, any[]>();
  for (const c of commRes.rows) {
    const list = commentsByDispute.get(c.dispute_id) || [];
    list.push(c);
    commentsByDispute.set(c.dispute_id, list);
  }

  const disputes = dispRes.rows.map((d: any) => ({
    ...d,
    comments: commentsByDispute.get(d.id) || [],
  }));

  return {
    workflow: wfRes.rows,
    costs: costRes.rows.map((c: any) => ({ ...c, amount: Number(c.amount) || 0 })),
    payments: payRes.rows.map((p: any) => ({ ...p, amount: Number(p.amount) || 0 })),
    documents: docRes.rows,
    consent: consentRes.rows[0] || {
      booking_id: bookingId,
      applicant_accepted: false,
      applicant_accepted_at: null,
      provider_accepted: false,
      provider_accepted_at: null,
      agreement_version: '1.0',
    },
    disputes,
    activity: actRes.rows,
  };
}
