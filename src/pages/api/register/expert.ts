import type { APIRoute } from 'astro';
import { getPool, runMigrations } from '../../../backend/db';
import { createSession } from '../../../backend/auth';
import bcrypt from 'bcryptjs';
import { sendWelcomeEmail } from '../../../lib/email';
import { deleteOtpRecord } from '../../../lib/otp';
import { verifyTurnstileToken } from '../../../lib/verify-turnstile';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const tokenHeader = request.headers.get('x-turnstile-token');
    const turnstileToken = body.turnstileToken || tokenHeader;

    if (turnstileToken) {
      verifyTurnstileToken(turnstileToken, request).catch(() => {});
    }

    const { 
      business_name, email, password, contact_number, advisor_type, 
      about_me, portfolio_link, office_address, gov_registration_number, 
      license_document_url, expertise_tags, countries_expertise,
      business_type, year_established, business_email, business_phone,
      website, city, state, country, pin_code, full_name,
      experience, experience_years, languages_spoken, services, is_google_verified,
      escrow_accepted, milestone_payment,
      terms_accepted, terms_accepted_at, commission_rate,
      referral_code, invite_code
    } = body;

    if (terms_accepted === false) {
      return new Response(JSON.stringify({
        status: 'error',
        message: 'You must agree to the Commission Structure and Escrow Settlement Policy to continue.'
      }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email || !emailRegex.test(email)) {
      return new Response(JSON.stringify({ status: 'error', message: 'Please provide a valid email address.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const pool = getPool();
    await runMigrations().catch(err => console.warn('[RegisterExpert] Migration check:', err));

    // ── Step 1: Duplicate Check (Seeker or Expert) ──────────────
    const cleanEmail = email.toLowerCase().trim();
    const [seekerCheck, expertCheck] = await Promise.all([
      pool.query('SELECT id FROM seekers WHERE LOWER(email) = LOWER($1)', [cleanEmail]),
      pool.query('SELECT id FROM experts WHERE LOWER(email) = LOWER($1)', [cleanEmail]),
    ]);
    if (seekerCheck.rows.length > 0 || expertCheck.rows.length > 0) {
      return new Response(JSON.stringify({
        status: 'error',
        code: 'EMAIL_ALREADY_EXISTS',
        message: 'This email is already registered. Please log in instead.'
      }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // ── Step 2: Mandatory OTP Verification Check (15 min validity) ───
    if (!is_google_verified) {
      const otpCheck = await pool.query(
        `SELECT verified, created_at FROM email_verifications 
         WHERE LOWER(email) = LOWER($1) AND verified = true 
           AND created_at > NOW() - INTERVAL '15 minutes'
         ORDER BY created_at DESC LIMIT 1`,
        [cleanEmail]
      );

      if (otpCheck.rows.length === 0) {
        return new Response(JSON.stringify({ 
          status: 'error', 
          code: 'EMAIL_NOT_VERIFIED',
          message: 'Please verify your email with the 6-digit code first.' 
        }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    // Hash password with bcrypt (12 salt rounds)
    const hashedPassword = password ? await bcrypt.hash(password, 12) : '';

    const resolvedBusinessName = business_name || full_name || 'Business Partner';
    const resolvedAdvisorType = advisor_type || business_type || 'Consultant';
    const resolvedServices = expertise_tags || services || [];
    const resolvedCountries = typeof countries_expertise === 'string' ? countries_expertise : JSON.stringify(countries_expertise || []);
    const resolvedLanguages = typeof languages_spoken === 'string' ? languages_spoken : JSON.stringify(languages_spoken || []);
    const resolvedServiceCategory = body.service_category || body.serviceCategory || (Array.isArray(resolvedServices) && resolvedServices.includes('work_permit') ? 'work_permit' : 'work_permit');

    // Resolve referral/invite code and channel partner if provided
    const cleanReferralCode = String(referral_code || invite_code || '').trim();
    let matchedChannelPartnerId: number | null = null;
    if (cleanReferralCode) {
      try {
        const cpMatch = await pool.query(
          'SELECT id FROM channel_partners WHERE LOWER(invite_code) = LOWER($1) LIMIT 1',
          [cleanReferralCode]
        );
        if (cpMatch.rows.length > 0) {
          matchedChannelPartnerId = cpMatch.rows[0].id;
        }
      } catch (cpErr) {
        console.warn('[RegisterExpert] Channel Partner match check warning:', cpErr);
      }
    }

    // ── Step 3: Insert Expert Record with Race Condition Protection ───
    try {
      const resolvedExperience = String(experience || experience_years || '').trim();
      const resolvedEscrowAccepted = escrow_accepted !== false;
      const resolvedMilestonePayment = milestone_payment !== false;
      const isTermsAccepted = Boolean(terms_accepted);
      const parsedAcceptedAt = isTermsAccepted
        ? (terms_accepted_at && !isNaN(Date.parse(terms_accepted_at)) ? new Date(terms_accepted_at) : new Date())
        : null;
      const resolvedCommissionRate = Number.isFinite(Number(commission_rate)) ? Number(commission_rate) : 15.0;

      await pool.query(`
        INSERT INTO experts (
          business_name, email, password_hash, contact_number, advisor_type, 
          about_me, portfolio_link, office_address, gov_registration_number, 
          license_document_url, expertise_tags, countries_expertise,
          business_type, year_established, business_email, business_phone,
          website, city, state, country, pin_code, full_name,
          experience, experience_years, languages_spoken, is_google_verified, service_category,
          escrow_protected, escrow_accepted, milestone_payment,
          terms_accepted, terms_accepted_at, commission_rate,
          referral_code, channel_partner_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35);
      `, [
        resolvedBusinessName,
        cleanEmail,
        hashedPassword,
        contact_number || business_phone || '',
        resolvedAdvisorType,
        about_me || '',
        website || portfolio_link || '',
        office_address || '',
        gov_registration_number || '',
        license_document_url || '',
        JSON.stringify(resolvedServices),
        resolvedCountries,
        business_type || '',
        year_established || '',
        business_email || cleanEmail,
        business_phone || contact_number || '',
        website || '',
        city || '',
        state || '',
        country || '',
        pin_code || '',
        full_name || '',
        resolvedExperience,
        resolvedExperience,
        resolvedLanguages,
        !!is_google_verified,
        resolvedServiceCategory,
        resolvedEscrowAccepted,
        resolvedEscrowAccepted,
        resolvedMilestonePayment,
        isTermsAccepted,
        parsedAcceptedAt,
        resolvedCommissionRate,
        cleanReferralCode || null,
        matchedChannelPartnerId
      ]);
      // Sync to referral_consultants so channel partner sees them immediately in their dashboard
      if (matchedChannelPartnerId) {
        try {
          const existingRef = await pool.query(
            'SELECT id FROM referral_consultants WHERE LOWER(email) = LOWER($1)',
            [cleanEmail]
          );
          if (existingRef.rows.length === 0) {
            await pool.query(
              `INSERT INTO referral_consultants (
                country_partner_id, consultant_name, email, phone, region, speciality, status, password_hash
              ) VALUES ($1, $2, $3, $4, $5, $6, 'approved', $7)`,
              [
                matchedChannelPartnerId,
                resolvedBusinessName,
                cleanEmail,
                contact_number || business_phone || '',
                city || country || 'Remote',
                resolvedAdvisorType,
                hashedPassword
              ]
            );
          } else {
            await pool.query(
              'UPDATE referral_consultants SET country_partner_id = $1, status = $2 WHERE id = $3',
              [matchedChannelPartnerId, 'approved', existingRef.rows[0].id]
            );
          }
        } catch (refSyncErr) {
          console.warn('[RegisterExpert] referral_consultants sync error:', refSyncErr);
        }
      }
    } catch (insertErr: any) {
      // PostgreSQL unique constraint error code 23505
      if (insertErr?.code === '23505' || insertErr?.message?.includes('duplicate key') || insertErr?.message?.includes('unique')) {
        return new Response(JSON.stringify({
          status: 'error',
          code: 'EMAIL_ALREADY_EXISTS',
          message: 'This email is already registered. Please log in instead.'
        }), {
          status: 409,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      throw insertErr;
    }

    // ── Step 4: Cleanup OTP & Send Dedicated Service Provider Welcome Email ──
    try {
      await deleteOtpRecord(cleanEmail);
      await sendWelcomeEmail({
        firstName: full_name || resolvedBusinessName,
        displayName: resolvedBusinessName,
        email: cleanEmail,
        userType: 'expert',
      });
    } catch (emailErr) {
      console.error('Post-registration actions failed for expert:', emailErr);
    }

    const userRes = await pool.query('SELECT * FROM experts WHERE LOWER(email) = LOWER($1)', [email.toLowerCase().trim()]);
    const user = userRes.rows[0];

    const token = await createSession(user.id, 'expert');
    const headers = new Headers();
    headers.append('Content-Type', 'application/json');
    headers.append(
      'Set-Cookie',
      `travltik_sid=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60};`
    );

    return new Response(JSON.stringify({
      status: 'success',
      message: 'Expert registered successfully!',
      user: {
        uid: `expert_${user.id}`,
        email: user.email,
        displayName: user.business_name || full_name,
        type: 'expert',
        rawUser: { ...user, password_hash: undefined }
      }
    }), {
      status: 200,
      headers
    });
  } catch (err: any) {
    console.error('Expert API error:', err);
    return new Response(JSON.stringify({ status: 'error', message: err.message || 'Server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
