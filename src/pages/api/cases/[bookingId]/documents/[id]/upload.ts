import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  jsonResponse,
  logCaseActionAndNotify,
  requireAuthenticatedUser,
  requireUnlockedBooking,
} from '../../../../../../lib/providerCaseWorkspace';

export const prerender = false;

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTS = new Set(['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.doc', '.docx']);
const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads', 'case-documents');

function sanitizeFilename(raw: string): string {
  const base = path.basename(String(raw || 'document')).replace(/[^a-zA-Z0-9._-]/g, '_');
  return base.slice(0, 120) || 'document';
}

export const POST: APIRoute = async ({ request, params }) => {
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
      return jsonResponse({ success: false, error: 'Forbidden: you cannot upload to this document.' }, 403);
    }

    if (type === 'expert') {
      const locked = requireUnlockedBooking(booking);
      if (locked) return locked;
    }

    const docRes = await pool.query(
      'SELECT * FROM case_documents WHERE id = $1 AND booking_id = $2 LIMIT 1',
      [docId, bookingId]
    );
    if (docRes.rows.length === 0) {
      return jsonResponse({ success: false, error: 'Document item not found.' }, 404);
    }
    const existingDoc = docRes.rows[0];

    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('multipart/form-data')) {
      return jsonResponse({ success: false, error: 'Expected multipart/form-data file upload.' }, 400);
    }

    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return jsonResponse({ success: false, error: 'No file selected for upload.' }, 400);
    }

    if (file.size <= 0) {
      return jsonResponse({ success: false, error: 'Uploaded file is empty.' }, 400);
    }
    if (file.size > MAX_BYTES) {
      return jsonResponse({ success: false, error: 'File size exceeds the 10 MB limit.' }, 400);
    }

    const safeName = sanitizeFilename(file.name);
    const ext = path.extname(safeName).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      return jsonResponse(
        { success: false, error: 'Unsupported file type. Allowed: PDF, PNG, JPG, WEBP, DOC, DOCX.' },
        400
      );
    }

    const targetDir = path.resolve(UPLOAD_ROOT, String(bookingId));
    if (!targetDir.startsWith(UPLOAD_ROOT)) {
      return jsonResponse({ success: false, error: 'Invalid storage path.' }, 400);
    }
    await fs.mkdir(targetDir, { recursive: true });

    const storedName = `${docId}-${crypto.randomBytes(6).toString('hex')}-${safeName}`;
    const targetPath = path.resolve(targetDir, storedName);
    if (!targetPath.startsWith(targetDir)) {
      return jsonResponse({ success: false, error: 'Invalid storage path.' }, 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(targetPath, buffer);

    const downloadUrl = `/api/cases/${bookingId}/documents/${docId}/file`;
    const storedRelRef = path.posix.join(String(bookingId), storedName);
    const mimeType = file.type || (ext === '.pdf' ? 'application/pdf' : 'application/octet-stream');
    const nextStatus = existingDoc.status === 'Verified' ? 'Verified' : 'Uploaded';

    const updRes = await pool.query(
      `UPDATE case_documents
       SET file_name = $1,
           file_url = $2,
           file_size = $3,
           mime_type = $4,
           availability = CASE WHEN $5 = 'seeker' THEN 'Available' ELSE availability END,
           status = $6,
           updated_at = NOW()
       WHERE id = $7 AND booking_id = $8
       RETURNING *`,
      [safeName, `${downloadUrl}?ref=${encodeURIComponent(storedRelRef)}`, file.size, mimeType, type, nextStatus, docId, bookingId]
    );

    const actorRole = type === 'expert' ? 'Service Provider' : 'Applicant';
    await logCaseActionAndNotify(pool, {
      booking,
      providerId: Number(booking.expert_id) || 0,
      actorRole,
      actionText: `${actorRole} uploaded file "${safeName}" (${Math.max(1, Math.round(file.size / 1024))} KB) for "${existingDoc.name}".`,
      notifyTarget: type === 'expert' ? 'seeker' : 'expert',
      notifyType: 'document_uploaded',
      notifyTitle: `Document Uploaded: ${existingDoc.name}`,
      notifyMessage: `${actorRole} uploaded "${safeName}" for "${existingDoc.name}" in Case #${bookingId}.`,
    });

    return jsonResponse({
      success: true,
      document: updRes.rows[0],
      downloadUrl,
    });
  } catch (err: any) {
    console.error('[API /cases/[bookingId]/documents/[id]/upload POST] Error:', err);
    return jsonResponse({ success: false, error: err?.message || 'File upload failed.' }, 500);
  }
};
