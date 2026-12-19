import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';
import { jsonResponse, requireAuthenticatedUser } from '../../../../../../lib/providerCaseWorkspace';

export const prerender = false;

const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads', 'case-documents');

export const GET: APIRoute = async ({ request, params }) => {
  try {
    const auth = await requireAuthenticatedUser(request);
    if ('errorResponse' in auth) return auth.errorResponse;

    const { pool, type, user } = auth;
    const bookingId = parseInt(String(params.bookingId || '').replace(/\D/g, ''), 10);
    const docId = parseInt(String(params.id || '').replace(/\D/g, ''), 10);

    if (!bookingId || !docId || isNaN(bookingId) || isNaN(docId)) {
      return jsonResponse({ success: false, error: 'Invalid booking or document ID.' }, 400);
    }

    const bookingRes = await pool.query('SELECT * FROM bookings WHERE id = $1 LIMIT 1', [bookingId]);
    if (bookingRes.rows.length === 0) {
      return jsonResponse({ success: false, error: 'Booking case not found.' }, 404);
    }
    const booking = bookingRes.rows[0];

    const userEmail = String(user.email || '').trim().toLowerCase();
    const isProviderOwner =
      type === 'expert' &&
      ((Number(booking.expert_id) > 0 && Number(booking.expert_id) === Number(user.id)) ||
        (Boolean(userEmail) && String(booking.expert_email || '').trim().toLowerCase() === userEmail));
    const isSeekerOwner =
      type === 'seeker' &&
      ((Number(booking.seeker_id) > 0 && Number(booking.seeker_id) === Number(user.id)) ||
        (Boolean(userEmail) && String(booking.seeker_email || '').trim().toLowerCase() === userEmail));

    if (!isProviderOwner && !isSeekerOwner) {
      return jsonResponse({ success: false, error: 'Forbidden: you do not have access to this file.' }, 403);
    }

    const docRes = await pool.query(
      'SELECT * FROM case_documents WHERE id = $1 AND booking_id = $2 LIMIT 1',
      [docId, bookingId]
    );
    if (docRes.rows.length === 0 || !docRes.rows[0].file_url) {
      return jsonResponse({ success: false, error: 'Uploaded file not found.' }, 404);
    }

    const doc = docRes.rows[0];
    let relRef = '';
    try {
      const parsed = new URL(doc.file_url, 'http://localhost');
      relRef = parsed.searchParams.get('ref') || '';
    } catch {
      relRef = '';
    }
    if (!relRef) {
      return jsonResponse({ success: false, error: 'File reference missing.' }, 404);
    }

    const safeTarget = path.resolve(UPLOAD_ROOT, relRef);
    if (!safeTarget.startsWith(UPLOAD_ROOT + path.sep)) {
      return jsonResponse({ success: false, error: 'Forbidden file path.' }, 403);
    }

    const data = await fs.readFile(safeTarget);
    const safeDownloadName = String(doc.file_name || 'document').replace(/[^a-zA-Z0-9._-]/g, '_');

    return new Response(data, {
      status: 200,
      headers: {
        'Content-Type': doc.mime_type || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${safeDownloadName}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err: any) {
    if (err?.code === 'ENOENT') {
      return jsonResponse({ success: false, error: 'File no longer exists on server storage.' }, 404);
    }
    console.error('[API /cases/[bookingId]/documents/[id]/file GET] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'Failed to read file.' }, 500);
  }
};
