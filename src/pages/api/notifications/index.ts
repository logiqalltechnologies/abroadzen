import type { APIRoute } from 'astro';
import { jsonResponse, requireAuthenticatedUser } from '../../../lib/providerCaseWorkspace';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  try {
    const auth = await requireAuthenticatedUser(request);
    if ('errorResponse' in auth) return auth.errorResponse;

    const { pool, type, user } = auth;
    const email = String(user.email || '').trim().toLowerCase();
    const userId = Number(user.id) || 0;
    const allowedTypes = type === 'expert' ? ['expert', 'provider'] : ['seeker', 'user', 'applicant'];

    if (!email && userId <= 0) {
      return jsonResponse({ success: true, unreadCount: 0, notifications: [] });
    }

    const res = await pool.query(
      `SELECT id, recipient_id, recipient_email, recipient_role, recipient_type, type, booking_id, action_url, title, message, is_read, created_at
       FROM notifications
       WHERE (
         (COALESCE($1, '') != '' AND LOWER(recipient_email) = LOWER($1))
         OR ($2 > 0 AND COALESCE(recipient_id, 0) = $2)
       )
         AND (recipient_type IS NULL OR recipient_type = ANY($3::text[]))
       ORDER BY created_at DESC, id DESC
       LIMIT 30`,
      [email, userId, allowedTypes]
    );

    const unreadCount = res.rows.filter((n: any) => !n.is_read).length;
    return jsonResponse({
      success: true,
      unreadCount,
      notifications: res.rows,
    });
  } catch (err: any) {
    console.error('[API /api/notifications GET] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};

export const PATCH: APIRoute = async ({ request }) => {
  try {
    const auth = await requireAuthenticatedUser(request);
    if ('errorResponse' in auth) return auth.errorResponse;

    const { pool, type, user } = auth;
    const email = String(user.email || '').trim().toLowerCase();
    const userId = Number(user.id) || 0;
    const allowedTypes = type === 'expert' ? ['expert', 'provider'] : ['seeker', 'user', 'applicant'];
    const body = await request.json().catch(() => ({}));
    const notifId = body.id ? Number(body.id) : null;

    if (notifId) {
      await pool.query(
        `UPDATE notifications SET is_read = TRUE
         WHERE id = $1
           AND ((COALESCE($2, '') != '' AND LOWER(recipient_email) = LOWER($2)) OR ($3 > 0 AND COALESCE(recipient_id, 0) = $3))
           AND (recipient_type IS NULL OR recipient_type = ANY($4::text[]))`,
        [notifId, email, userId, allowedTypes]
      );
    } else {
      await pool.query(
        `UPDATE notifications SET is_read = TRUE
         WHERE ((COALESCE($1, '') != '' AND LOWER(recipient_email) = LOWER($1)) OR ($2 > 0 AND COALESCE(recipient_id, 0) = $2))
           AND (recipient_type IS NULL OR recipient_type = ANY($3::text[]))`,
        [email, userId, allowedTypes]
      );
    }

    return jsonResponse({ success: true });
  } catch (err: any) {
    console.error('[API /api/notifications PATCH] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Server error' }, 500);
  }
};
