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

export const INITIAL_APPROVED_MILESTONES: Array<{
  step_order: number;
  name: string;
  description: string;
  owner: string;
}> = [
  {
    step_order: 1,
    name: 'Requirements Confirmed & Profile Review',
    description: 'Review approved requirement checklist and applicant details to kick off preparation.',
    owner: 'Provider',
  },
  {
    step_order: 2,
    name: 'Document Collection & Verification',
    description: 'Collect requested records in the Documents Vault and verify authenticity.',
    owner: 'Applicant & Provider',
  },
  {
    step_order: 3,
    name: 'Application Form Preparation',
    description: 'Draft visa portal forms, supporting statements, and submission package.',
    owner: 'Provider',
  },
  {
    step_order: 4,
    name: 'Appointment, Fees & Submission',
    description: 'Coordinate official fee payment, biometrics/VFS appointment, and final filing.',
    owner: 'Applicant & Provider',
  },
  {
    step_order: 5,
    name: 'Tracking & Final Decision',
    description: 'Track application progress through embassy decision and close case.',
    owner: 'Provider',
  },
];

export interface AuthSessionContext {
  pool: Pool;
  type: 'expert' | 'seeker';
  user: any;
}

export async function requireAuthenticatedUser(
  request: Request
): Promise<AuthSessionContext | { errorResponse: Response }> {
  await runMigrations();
  const pool = getPool();
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(/travltik_sid=([^;]+)/);
  const token = match ? decodeURIComponent(match[1]) : '';

  if (!token) {
    return {
      errorResponse: jsonResponse(
        { success: false, error: 'Authentication required. Please log in.' },
        401
      ),
    };
  }

  const authResult = await verifySession(token);
  if (!authResult || !authResult.user?.id) {
    return {
      errorResponse: jsonResponse(
        { success: false, error: 'Invalid or expired session.' },
        401
      ),
    };
  }

  return { pool, type: authResult.type, user: authResult.user };
}

export async function requireProviderAuth(request: Request) {
  const auth = await requireAuthenticatedUser(request);
  if ('errorResponse' in auth) return auth;
  if (auth.type !== 'expert') {
    return {
      errorResponse: jsonResponse(
        { success: false, error: 'Service provider account access required.' },
        403
      ),
    };
  }
  return { pool: auth.pool, provider: auth.user };
}

export async function requireSeekerAuth(request: Request) {
  const auth = await requireAuthenticatedUser(request);
  if ('errorResponse' in auth) return auth;
  if (auth.type !== 'seeker') {
    return {
      errorResponse: jsonResponse(
        { success: false, error: 'Applicant account access required.' },
        403
      ),
    };
  }
  return { pool: auth.pool, seeker: auth.user };
}

export async function requireProviderBooking(request: Request, bookingIdRaw?: string) {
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

  return { pool: auth.pool, provider: auth.provider, bookingId, booking };
}

export async function requireSeekerBooking(request: Request, bookingIdRaw?: string) {
  const auth = await requireSeekerAuth(request);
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
  const seekerEmail = String(auth.seeker.email || '').trim().toLowerCase();
  const bookingSeekerEmail = String(booking.seeker_email || '').trim().toLowerCase();
  const bookingSeekerId = Number(booking.seeker_id) || 0;

  const isOwner =
    (bookingSeekerId > 0 && bookingSeekerId === Number(auth.seeker.id)) ||
    (Boolean(seekerEmail) && bookingSeekerEmail === seekerEmail);

  if (!isOwner) {
    return {
      errorResponse: jsonResponse(
        { success: false, error: 'Forbidden: you do not own this booking.' },
        403
      ),
    };
  }

  return { pool: auth.pool, seeker: auth.seeker, bookingId, booking };
}

export function requireUnlockedBooking(booking: any): Response | null {
  const status = String(booking?.case_status || 'provider_requirements_pending');
  if (status !== 'in_progress') {
    return jsonResponse(
      {
        success: false,
        locked: true,
        case_status: status,
        error: 'Case execution is locked until the applicant approves your submitted requirements.',
      },
      409
    );
  }
  return null;
}

export async function ensureConsentRow(pool: Pool, bookingId: number): Promise<void> {
  await pool.query(
    `INSERT INTO case_terms_consent (booking_id) VALUES ($1) ON CONFLICT (booking_id) DO NOTHING`,
    [bookingId]
  );
}

export async function activateWorkflowOnApproval(
  pool: Pool,
  bookingId: number,
  providerId: number
): Promise<void> {
  const existingRes = await pool.query(
    'SELECT COUNT(*)::int AS cnt FROM case_workflow_milestones WHERE booking_id = $1 AND provider_id = $2',
    [bookingId, providerId]
  );
  if ((existingRes.rows[0]?.cnt || 0) === 0) {
    for (const step of INITIAL_APPROVED_MILESTONES) {
      await pool.query(
        `INSERT INTO case_workflow_milestones (
          booking_id, provider_id, step_order, name, description, owner, status
        ) VALUES ($1, $2, $3, $4, $5, $6, 'pending')`,
        [bookingId, providerId, step.step_order, step.name, step.description, step.owner]
      );
    }
  }
}

export async function logCaseActionAndNotify(
  pool: Pool,
  params: {
    booking: any;
    providerId: number;
    actorRole?: string;
    actionText: string;
    notifyType?: string;
    notifyTarget?: 'seeker' | 'expert';
    notifyTitle?: string;
    notifyMessage?: string;
  }
): Promise<void> {
  const {
    booking,
    providerId,
    actorRole = 'Service Provider',
    actionText,
    notifyType = 'case_update',
    notifyTarget = 'seeker',
    notifyTitle,
    notifyMessage,
  } = params;

  await pool.query(
    `INSERT INTO case_activity_logs (booking_id, provider_id, actor_role, action_text)
     VALUES ($1, $2, $3, $4)`,
    [booking.id, providerId, actorRole, actionText]
  );

  const recipientEmail =
    notifyTarget === 'expert'
      ? String(booking.expert_email || '').trim().toLowerCase()
      : String(booking.seeker_email || '').trim().toLowerCase();
  const recipientId =
    notifyTarget === 'expert'
      ? Number(providerId || booking.expert_id) || 0
      : Number(booking.seeker_id) || 0;
  const recipientType = notifyTarget === 'expert' ? 'provider' : 'user';
  const actionUrl =
    notifyTarget === 'expert'
      ? `/service-provider/dashboard?tab=case-workspace&bookingId=${booking.id}`
      : `/traveller/dashboard?tab=consultations&bookingId=${booking.id}`;

  if ((recipientEmail || recipientId > 0) && notifyTitle) {
    try {
      await pool.query(
        `INSERT INTO notifications (
           recipient_id, recipient_email, recipient_role, recipient_type, type, booking_id, action_url, title, message, is_read
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, FALSE)`,
        [
          recipientId,
          recipientEmail || '',
          notifyTarget === 'expert' ? 'provider' : 'applicant',
          recipientType,
          notifyType,
          booking.id,
          actionUrl,
          notifyTitle,
          notifyMessage || actionText,
        ]
      );
    } catch (err) {
      console.warn('[notifications insert notice]', err);
    }
  }
}

export async function notifyProviderNewBooking(
  pool: Pool,
  params: { booking: any; providerId?: number; source?: string }
): Promise<void> {
  const { booking } = params;
  if (!booking?.id) return;

  const providerId = Number(params.providerId || booking.expert_id) || 0;
  const providerEmail = String(booking.expert_email || '').trim().toLowerCase();
  const seekerName = String(booking.seeker_name || 'Applicant').trim() || 'Applicant';
  const visaCategory = String(booking.visa_category || 'Visa Consultation').trim() || 'Visa Consultation';
  const bookingId = Number(booking.id);

  // Idempotency: avoid duplicate new-booking notification on webhook/retry
  const existingNotif = await pool.query(
    `SELECT id FROM notifications WHERE booking_id = $1 AND type = 'new_booking_requirements' LIMIT 1`,
    [bookingId]
  );
  if (existingNotif.rows.length > 0) return;

  await pool.query(
    `INSERT INTO case_activity_logs (booking_id, provider_id, actor_role, action_text)
     VALUES ($1, $2, 'System', $3)`,
    [
      bookingId,
      providerId,
      `New booking created for ${seekerName} (${visaCategory}) — waiting for service provider to submit requirements.`,
    ]
  );

  if (providerEmail || providerId > 0) {
    await pool.query(
      `INSERT INTO notifications (
         recipient_id, recipient_email, recipient_role, recipient_type, type, booking_id, action_url, title, message, is_read
       ) VALUES ($1, $2, 'provider', 'provider', 'new_booking_requirements', $3, $4, $5, $6, FALSE)`,
      [
        providerId,
        providerEmail,
        bookingId,
        `/service-provider/dashboard?tab=case-workspace&bookingId=${bookingId}`,
        'New Booking Received — Submit Requirements',
        `${seekerName} ne ${visaCategory} ke liye booking ki hai. Case start karne ke liye requirements submit karein.`,
      ]
    );
  }
}

export async function fetchFullWorkspaceBundle(
  pool: Pool,
  bookingId: number,
  providerId: number
) {
  const [reqRes, wfRes, costRes, payRes, docRes, consentRes, dispRes, commRes, actRes, escRes] = await Promise.all([
    pool.query('SELECT * FROM appointment_requirements WHERE booking_id = $1 LIMIT 1', [bookingId]),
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
    pool.query('SELECT * FROM case_terms_consent WHERE booking_id = $1 LIMIT 1', [bookingId]),
    pool.query('SELECT * FROM case_disputes WHERE booking_id = $1 ORDER BY raised_at DESC, id DESC', [bookingId]),
    pool.query(
      `SELECT c.* FROM case_dispute_comments c
       INNER JOIN case_disputes d ON d.id = c.dispute_id
       WHERE d.booking_id = $1
       ORDER BY c.created_at ASC, c.id ASC`,
      [bookingId]
    ),
    pool.query('SELECT * FROM case_activity_logs WHERE booking_id = $1 ORDER BY created_at DESC, id DESC LIMIT 100', [
      bookingId,
    ]),
    pool.query(
      'SELECT id, step_order, title, percentage, amount, status, released_at FROM escrow_milestones WHERE booking_id = $1 ORDER BY step_order ASC',
      [String(bookingId)]
    ).catch(() => ({ rows: [] })),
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

  const rawReq = reqRes.rows[0] || null;
  let requirements = null;
  if (rawReq) {
    let parsedItems: string[] = [];
    if (Array.isArray(rawReq.required_items)) parsedItems = rawReq.required_items;
    else if (typeof rawReq.required_items === 'string') {
      try {
        const j = JSON.parse(rawReq.required_items);
        if (Array.isArray(j)) parsedItems = j;
      } catch {}
    }
    requirements = { ...rawReq, required_items: parsedItems };
  }

  return {
    requirements,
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
    bookingPaymentMilestones: (escRes.rows || []).map((m: any) => ({
      ...m,
      amount: Number(m.amount) || 0,
      percentage: Number(m.percentage) || 0,
    })),
  };
}
