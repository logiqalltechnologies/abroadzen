// src/pages/api/bookings/create-order.ts
// Creates server-side payment order for consultation bookings
import type { APIRoute } from 'astro';
import { runMigrations, getPool } from '../../../backend/db';
import crypto from 'crypto';

export const prerender = false;

const getEnvVar = (key: string): string => {
  return (process.env[key] || (import.meta.env && (import.meta.env as any)[key]) || '').trim();
};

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

    const cleanSeekerEmail = seekerEmail.trim().toLowerCase();
    const numericExpertId = parseInt(String(expertId).replace(/\D/g, ''), 10) || 0;
    let resolvedExpertId = numericExpertId;
    let resolvedExpertName = expertName || 'Advisor';
    let resolvedExpertEmail = String(expertEmail || '').trim().toLowerCase();

    // Validate/resolve provider record so booking maps strictly to assigned expert
    if (numericExpertId > 0) {
      const expRes = await pool.query(
        `SELECT id, business_name, email FROM experts WHERE id = $1 LIMIT 1`,
        [numericExpertId]
      );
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
      const expRes = await pool.query(
        `SELECT id, business_name, email FROM experts WHERE LOWER(email) = LOWER($1) LIMIT 1`,
        [resolvedExpertEmail]
      );
      if (expRes.rows.length > 0) {
        resolvedExpertId = Number(expRes.rows[0].id);
        resolvedExpertName = expRes.rows[0].business_name || resolvedExpertName;
        resolvedExpertEmail = (expRes.rows[0].email || resolvedExpertEmail).trim().toLowerCase();
      }
    }

    let resolvedSeekerId = Number(body.seekerId) || 0;
    if (!resolvedSeekerId && cleanSeekerEmail) {
      const seekRes = await pool.query(
        `SELECT id FROM seekers WHERE LOWER(email) = LOWER($1) LIMIT 1`,
        [cleanSeekerEmail]
      );
      if (seekRes.rows[0]?.id) resolvedSeekerId = Number(seekRes.rows[0].id);
    }

    const cleanCurrency = (currency || 'EUR').toUpperCase();
    const numAmount = Math.max(0, Number(amount) || 0);
    const amountInSubunits = Math.round(numAmount * 100);
    const feeNote = `Consultation: ${consultationFee} ${cleanCurrency} + Booking Fee: €${Number(platformFeeEur) || 0}`;

    let actualBookingId = bookingId;

    // 1. Create or get pending booking in database
    if (!actualBookingId) {
      const bookRes = await pool.query(
        `INSERT INTO bookings (
          seeker_id,
          seeker_name,
          seeker_email,
          seeker_phone,
          expert_id,
          expert_name,
          expert_email,
          visa_category,
          booking_date,
          status,
          case_status,
          payment_status,
          escrow_status,
          details,
          terms_accepted,
          terms_accepted_at,
          commission_rate
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending', 'provider_requirements_pending', 'pending', 'pending', $10, $11, $12, $13)
        RETURNING id`,
        [
          resolvedSeekerId,
          seekerName || 'Consultation Client',
          cleanSeekerEmail,
          seekerPhone || '',
          resolvedExpertId,
          resolvedExpertName,
          resolvedExpertEmail,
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

    // 2. Create real Razorpay order when keys are present and amount > 0
    const razorpayKeyId =
      getEnvVar('RAZORPAY_KEY_ID') ||
      getEnvVar('NEXT_PUBLIC_RAZORPAY_KEY_ID') ||
      getEnvVar('PUBLIC_RAZORPAY_KEY_ID');
    const razorpaySecret =
      getEnvVar('RAZORPAY_KEY_SECRET') ||
      getEnvVar('RAZORPAY_SECRET');

    let orderId = `order_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    let isLiveGateway = false;

    if (razorpayKeyId && razorpaySecret && amountInSubunits > 0) {
      const receiptId = `rcpt_bk_${actualBookingId}_${Date.now().toString(36)}`;
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Basic ' + Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString('base64')
        },
        body: JSON.stringify({
          amount: amountInSubunits,
          currency: cleanCurrency,
          receipt: receiptId,
          notes: {
            booking_id: String(actualBookingId),
            expert_id: String(resolvedExpertId),
            visa_category: String(visaCategory || 'Consultation')
          }
        })
      });

      const rzpData = await rzpRes.json().catch(() => ({}));
      if (!rzpRes.ok || !rzpData.id) {
        console.error('[API /api/bookings/create-order] Razorpay error:', rzpData);
        return new Response(
          JSON.stringify({
            success: false,
            error: rzpData?.error?.description || 'Failed to create Razorpay payment order.'
          }),
          { status: rzpRes.status >= 400 ? rzpRes.status : 502, headers: { 'Content-Type': 'application/json' } }
        );
      }

      orderId = rzpData.id;
      isLiveGateway = true;
    }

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
      [orderId, actualBookingId, numAmount, cleanCurrency, isTermsAccepted, parsedAcceptedAt, resolvedCommissionRate]
    );

    return new Response(
      JSON.stringify({
        success: true,
        orderId,
        bookingId: actualBookingId,
        amount: numAmount,
        amountSubunits: amountInSubunits,
        currency: cleanCurrency,
        keyId: razorpayKeyId,
        isLiveGateway,
        expertName: resolvedExpertName,
        seekerName,
        seekerEmail: cleanSeekerEmail,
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
