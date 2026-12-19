// src/pages/api/bookings.ts
// Handles booking consultation requests and enquiries between Seekers and Experts
import type { APIRoute } from 'astro';
import { runMigrations, getPool } from '../../backend/db';
import { createEscrowMilestones } from '../../lib/escrow';
import { notifyProviderNewBooking } from '../../lib/providerCaseWorkspace';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    await runMigrations();
    const pool = getPool();
    const body = await request.json();

    const {
      seekerName = '',
      seekerEmail = '',
      seekerPhone = '',
      expertName = '',
      expertEmail = '',
      visaCategory = 'General Inquiry',
      details = '',
      bookingDate = null
    } = body;

    if (!seekerEmail || !expertEmail) {
      return new Response(
        JSON.stringify({ success: false, error: 'Both seekerEmail and expertEmail are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    let resolvedExpertId = parseInt(String(body.expertId || '').replace(/\D/g, ''), 10) || 0;
    let resolvedExpertName = expertName || '';
    let resolvedExpertEmail = String(expertEmail || '').trim().toLowerCase();

    if (resolvedExpertId > 0) {
      const expRes = await pool.query(`SELECT id, business_name, email FROM experts WHERE id = $1 LIMIT 1`, [resolvedExpertId]);
      if (expRes.rows.length === 0) {
        return new Response(
          JSON.stringify({ success: false, error: 'Selected service provider could not be found.' }),
          { status: 404, headers: { 'Content-Type': 'application/json' } }
        );
      }
      resolvedExpertId = Number(expRes.rows[0].id);
      resolvedExpertName = expRes.rows[0].business_name || resolvedExpertName;
      resolvedExpertEmail = (expRes.rows[0].email || resolvedExpertEmail).trim().toLowerCase();
    } else if (resolvedExpertEmail) {
      const expRes = await pool.query(`SELECT id, business_name, email FROM experts WHERE LOWER(email) = LOWER($1) LIMIT 1`, [resolvedExpertEmail]);
      if (expRes.rows.length > 0) {
        resolvedExpertId = Number(expRes.rows[0].id);
        resolvedExpertName = expRes.rows[0].business_name || resolvedExpertName;
        resolvedExpertEmail = (expRes.rows[0].email || resolvedExpertEmail).trim().toLowerCase();
      }
    }

    let resolvedSeekerId = Number(body.seekerId) || 0;
    const cleanSeekerEmail = seekerEmail.trim().toLowerCase();
    if (!resolvedSeekerId && cleanSeekerEmail) {
      const sRes = await pool.query(`SELECT id FROM seekers WHERE LOWER(email) = LOWER($1) LIMIT 1`, [cleanSeekerEmail]);
      if (sRes.rows[0]?.id) resolvedSeekerId = Number(sRes.rows[0].id);
    }

    const totalAmount = Number(body.totalAmount || body.amount || 0);
    const isPaid = totalAmount > 0 && Boolean(body.paid);

    const result = await pool.query(
      `INSERT INTO bookings (
        seeker_id,
        expert_id,
        seeker_name,
        seeker_email,
        seeker_phone,
        expert_name,
        expert_email,
        visa_category,
        details,
        booking_date,
        status,
        case_status,
        payment_status,
        escrow_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10::timestamp, CURRENT_TIMESTAMP), $11, 'provider_requirements_pending', $12, $13)
      RETURNING id, seeker_id, expert_id, seeker_name, seeker_email, expert_name, expert_email, visa_category, case_status, payment_status, escrow_status, created_at`,
      [
        resolvedSeekerId,
        resolvedExpertId,
        seekerName,
        cleanSeekerEmail,
        seekerPhone,
        resolvedExpertName,
        resolvedExpertEmail,
        visaCategory,
        details || body.notes || '',
        bookingDate || body.preferredDate || null,
        isPaid ? 'confirmed' : 'pending',
        isPaid ? 'paid' : 'free_confirmed',
        isPaid ? 'escrow_held' : 'free_session'
      ]
    );

    const inserted = result.rows[0];

    try {
      if (inserted?.id) {
        if (totalAmount > 0) {
          await createEscrowMilestones(String(inserted.id), totalAmount);
        }
        await notifyProviderNewBooking(pool, {
          booking: inserted,
          providerId: resolvedExpertId,
        });
      }
    } catch (hookErr) {
      console.warn('[API /api/bookings hook warning]:', hookErr);
    }

    // Trigger Automated Email Notification via Resend to Expert
    const resendKey = (import.meta?.env?.RESEND_API_KEY as string) || (process.env.RESEND_API_KEY as string) || '';
    if (resendKey && expertEmail) {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Abroad Zen <noreply@abroadzen.com>',
            to: [expertEmail],
            subject: `🎉 New Client Enquiry from ${seekerName || 'Applicant'} (${visaCategory})`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
                <div style="background-color: #581c87; color: white; padding: 16px 24px; border-radius: 12px 12px 0 0; text-align: center;">
                  <h2 style="margin: 0; font-size: 20px;">Abroad Zen — New Consultation Request</h2>
                </div>
                <div style="padding: 24px; color: #1e293b;">
                  <p style="font-size: 16px; font-weight: bold;">Hello ${expertName || 'Consultant'},</p>
                  <p>You have received a new consultation enquiry on Abroad Zen platform!</p>

                  <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; margin: 16px 0;">
                    <p style="margin: 6px 0;"><strong>👤 Applicant Name:</strong> ${seekerName || 'N/A'}</p>
                    <p style="margin: 6px 0;"><strong>📧 Email:</strong> <a href="mailto:${seekerEmail}">${seekerEmail}</a></p>
                    <p style="margin: 6px 0;"><strong>📞 Phone:</strong> <a href="tel:${seekerPhone}">${seekerPhone || 'Not provided'}</a></p>
                    <p style="margin: 6px 0;"><strong>📋 Visa Category:</strong> ${visaCategory}</p>
                    <p style="margin: 6px 0;"><strong>📝 Message / Details:</strong> ${details || 'No additional details provided.'}</p>
                  </div>

                  <p style="font-size: 13px; color: #64748b;">Log into your <strong>Consultant Dashboard</strong> on Abroad Zen to manage this enquiry and connect with the applicant.</p>
                </div>
              </div>
            `,
          }),
        });
      } catch (emailErr) {
        console.warn('[API /api/bookings] Email dispatch warning:', emailErr);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Booking enquiry submitted successfully!',
        id: inserted.id,
        createdAt: inserted.created_at
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    console.error('[API /api/bookings] Error:', err);
    return new Response(
      JSON.stringify({ success: false, error: err?.message || 'Server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};

export const GET: APIRoute = async ({ url }) => {
  try {
    await runMigrations();
    const pool = getPool();
    const expertEmail = url.searchParams.get('expertEmail')?.trim();
    const seekerEmail = url.searchParams.get('seekerEmail')?.trim();

    let query = `SELECT b.*, ar.status AS requirement_status FROM bookings b LEFT JOIN appointment_requirements ar ON ar.booking_id = b.id ORDER BY b.created_at DESC LIMIT 50`;
    let params: any[] = [];

    if (expertEmail) {
      query = `SELECT b.*, ar.status AS requirement_status FROM bookings b LEFT JOIN appointment_requirements ar ON ar.booking_id = b.id WHERE LOWER(COALESCE(b.expert_email, '')) = LOWER($1) ORDER BY b.created_at DESC LIMIT 50`;
      params = [expertEmail];
    } else if (seekerEmail) {
      query = `SELECT b.*, ar.status AS requirement_status FROM bookings b LEFT JOIN appointment_requirements ar ON ar.booking_id = b.id WHERE LOWER(COALESCE(b.seeker_email, '')) = LOWER($1) ORDER BY b.created_at DESC LIMIT 50`;
      params = [seekerEmail];
    }

    const result = await pool.query(query, params);

    const bookings = result.rows.map((row: any) => ({
      id: row.id,
      seekerId: row.seeker_id || 0,
      expertId: row.expert_id || 0,
      seekerName: row.seeker_name || 'Anonymous Applicant',
      seekerEmail: row.seeker_email || '',
      seekerPhone: row.seeker_phone || '',
      expertName: row.expert_name || '',
      expertEmail: row.expert_email || '',
      visaCategory: row.visa_category || 'General Consultation',
      status: row.status || 'pending',
      caseStatus: row.case_status || 'provider_requirements_pending',
      paymentStatus: row.payment_status || 'pending',
      escrowStatus: row.escrow_status || 'pending',
      requirementStatus: row.requirement_status || null,
      details: row.details || '',
      bookingDate: row.booking_date,
      createdAt: row.created_at
    }));

    return new Response(
      JSON.stringify({ success: true, bookings, total: bookings.length }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    console.error('[API /api/bookings GET] Error:', err);
    return new Response(
      JSON.stringify({ success: false, bookings: [], error: err?.message || 'Server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
