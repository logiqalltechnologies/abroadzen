// src/pages/api/bookings/create-order.ts
// Creates server-side payment order for consultation bookings
import type { APIRoute } from 'astro';
import { runMigrations, getPool } from '../../../backend/db';
import crypto from 'crypto';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    await runMigrations();
    const pool = getPool();
    const body = await request.json();

    const {
      bookingId,
      expertId,
      expertName = '',
      expertEmail = '',
      seekerName = '',
      seekerEmail = '',
      seekerPhone = '',
      amount = 0,
      currency = 'EUR',
      platformFeeEur = 2,
      consultationFee = 0,
      visaCategory = 'General Consultation',
      bookingDate = new Date().toISOString(),
      terms_accepted,
      terms_accepted_at,
      commission_rate = 15.0
    } = body;

    if (terms_accepted === false) {
      return new Response(
        JSON.stringify({ success: false, error: 'Please accept the Escrow Milestone Agreement and Refund Policy to proceed.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const isTermsAccepted = Boolean(terms_accepted);
    const parsedAcceptedAt = isTermsAccepted
      ? (terms_accepted_at && !isNaN(Date.parse(terms_accepted_at)) ? new Date(terms_accepted_at) : new Date())
      : null;
    const resolvedCommissionRate = Number.isFinite(Number(commission_rate)) ? Number(commission_rate) : 15.0;

    if (!seekerEmail || !expertId) {
      return new Response(
        JSON.stringify({ success: false, error: 'Seeker email and Expert ID are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    let actualBookingId = bookingId;

    // 1. Create or get pending booking in database
    if (!actualBookingId) {
      const bookRes = await pool.query(
        `INSERT INTO bookings (
          seeker_name,
          seeker_email,
          seeker_phone,
          expert_id,
          expert_name,
          expert_email,
          visa_category,
          booking_date,
          status,
          details,
          terms_accepted,
          terms_accepted_at,
          commission_rate
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', $9, $10, $11, $12)
        RETURNING id`,
        [
          seekerName || 'Consultation Client',
          seekerEmail.trim().toLowerCase(),
          seekerPhone || '',
          expertId,
          expertName || 'Advisor',
          expertEmail || '',
          visaCategory,
          bookingDate,
          feeNote,
          isTermsAccepted,
          parsedAcceptedAt,
          resolvedCommissionRate
        ]
      );
      actualBookingId = bookRes.rows[0].id;
    }

    // 2. Generate unique server-side Order ID
    const orderId = `order_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const numAmount = Math.max(0, Number(amount) || 0);
    const feeNote = `Consultation: ${consultationFee} ${currency} + Booking Fee: €${Number(platformFeeEur) || 0}`;

    // 3. Register payment order record in database
    await pool.query(
      `INSERT INTO payment_orders (
        order_id,
        booking_id,
        amount,
        currency,
        provider,
        status,
        terms_accepted,
        terms_accepted_at,
        commission_rate
      ) VALUES ($1, $2, $3, $4, 'razorpay', 'created', $5, $6, $7)`,
      [orderId, actualBookingId, numAmount, currency, isTermsAccepted, parsedAcceptedAt, resolvedCommissionRate]
    );

    const razorpayKeyId = import.meta?.env?.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || 'rzp_test_travltik_live';

    return new Response(
      JSON.stringify({
        success: true,
        orderId,
        bookingId: actualBookingId,
        amount: numAmount,
        currency,
        keyId: razorpayKeyId,
        expertName,
        seekerName,
        seekerEmail,
        seekerPhone
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    console.error('[API /api/bookings/create-order POST] Error:', err);
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to initialize payment order.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
