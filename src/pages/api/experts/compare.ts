import type { APIRoute } from 'astro';
import { runMigrations, getReadPool } from '../../../backend/db';
import { dummyExperts } from '../../../data/dummyExperts';
import { resolveExpertSpecialities } from '../../../lib/specialities';
import { formatConsultationPrice } from '../../../lib/pricing';

export const prerender = false;

function parseArray(val: any): string[] {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.map(x => String(x).replace(/^[\{\"\s]+|[\}\"\s]+$/g, '').trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map(x => String(x).trim()).filter(Boolean);
    } catch {}
    return val
      .replace(/^\{|\}$/g, '')
      .split(',')
      .map(x => x.replace(/^["'\s]+|["'\s]+$/g, '').trim())
      .filter(Boolean);
  }
  return [];
}

function cleanLicenseLabel(rawLicense: any, rawType: any, govReg: any, isVerified: boolean) {
  const candidates = [rawLicense, govReg].map(v => String(v || '').trim()).filter(Boolean);
  const validReg = candidates.find(v => !/^unverified$/i.test(v) && !/^none$/i.test(v) && !/^n\/?a$/i.test(v));

  let licenseType = String(rawType || '').trim();
  if (!licenseType || /^unverified$/i.test(licenseType)) {
    if (validReg?.toUpperCase().includes('RCIC')) licenseType = 'RCIC Registered';
    else if (validReg?.toUpperCase().includes('MARA')) licenseType = 'MARA Registered';
    else if (validReg?.toUpperCase().includes('OISC')) licenseType = 'OISC Regulated';
    else licenseType = isVerified ? 'Verified Partner' : 'Registered Provider';
  }

  return {
    license: validReg || 'On-File Verification',
    licenseType,
  };
}

export const GET: APIRoute = async ({ url }) => {
  try {
    const idsParam = url.searchParams.get('ids')?.trim() || '';
    if (!idsParam) {
      return new Response(JSON.stringify({ success: true, experts: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
      });
    }

    const rawIds = idsParam
      .split(',')
      .map(s => s.trim().replace(/^db_/i, ''))
      .filter(Boolean);

    if (rawIds.length === 0) {
      return new Response(JSON.stringify({ success: true, experts: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const numericIds = rawIds
      .map(s => parseInt(s, 10))
      .filter(n => !isNaN(n));

    let dbExperts: any[] = [];
    if (numericIds.length > 0) {
      await runMigrations();
      const pool = getReadPool();

      const placeholders = numericIds.map((_, i) => `$${i + 1}`).join(',');
      const query = `
        SELECT
          e.id,
          e.business_name,
          e.full_name,
          e.email,
          e.advisor_type,
          e.service_category,
          e.about_me,
          e.office_address,
          e.city,
          e.state,
          e.country,
          e.gov_registration_number,
          e.license_no,
          e.license_type,
          e.experience_years,
          e.consultation_fee,
          e.consultation_currency,
          e.hourly_rate,
          e.is_premium,
          e.verification_tier,
          e.verification_status,
          e.response_time_minutes,
          e.success_rate,
          e.specializations,
          e.languages,
          e.languages_spoken,
          e.location,
          e.escrow_protected,
          e.profile_photo,
          e.expertise_tags,
          e.countries_expertise,
          e.is_verified,
          COUNT(r.id)::int AS live_reviews_count,
          COALESCE(ROUND(AVG(r.rating)::numeric, 1), 0.0) AS live_avg_rating
        FROM experts e
        LEFT JOIN reviews r ON r.expert_id = e.id
        WHERE e.id IN (${placeholders})
        GROUP BY e.id
      `;

      const result = await pool.query(query, numericIds);

      dbExperts = result.rows.map((row: any) => {
        const dbReviews = Number(row.live_reviews_count) || 0;
        const dbRating = dbReviews > 0 ? Number(row.live_avg_rating) : 0;
        const isVerified = row.is_verified === true || row.verification_status === 'active';
        const isPremium = Boolean(row.is_premium) || String(row.verification_tier || '').toLowerCase() === 'premium';

        const specializations = resolveExpertSpecialities({
          specializations: row.specializations,
          expertise_tags: row.expertise_tags,
          service_category: row.service_category,
        });

        let languages = parseArray(row.languages);
        if (languages.length === 0) languages = parseArray(row.languages_spoken);
        if (languages.length === 0) languages = ['English'];

        const countries = parseArray(row.countries_expertise);
        const { license, licenseType } = cleanLicenseLabel(
          row.license_no,
          row.license_type,
          row.gov_registration_number,
          isVerified
        );

        const location = row.location || [row.city, row.country].filter(Boolean).join(', ') || 'Remote / Worldwide';
        const feeNum = row.consultation_fee != null ? Number(row.consultation_fee) : (Number(row.hourly_rate) || 0);
        const currency = row.consultation_currency || 'EUR';
        const hourlyRate = feeNum > 0
          ? `${formatConsultationPrice(feeNum, currency)} (Pay & Use)`
          : 'Free (Set by Consultant)';

        return {
          id: String(row.id),
          name: row.business_name || row.full_name || (row.email ? row.email.split('@')[0] : 'Service Provider'),
          businessName: row.business_name || '',
          avatar: (row.profile_photo && !row.profile_photo.includes('unsplash.com')) ? row.profile_photo : '',
          role: row.advisor_type || 'Immigration Consultant',
          license,
          licenseType,
          isVerified,
          isPremium,
          experienceYears: row.experience_years ? String(row.experience_years).trim() : 'Registered',
          rating: dbRating,
          reviewCount: dbReviews,
          hourlyRate,
          responseTime: row.response_time_minutes ? (row.response_time_minutes <= 60 ? '< 1 hour' : `${Math.round(row.response_time_minutes / 60)} hours`) : 'Fast Response',
          successRate: row.success_rate ? `${row.success_rate}%` : 'Verified Process',
          specializations,
          countries,
          languages,
          location,
          escrowProtected: row.escrow_protected !== false,
          profileUrl: `/expert/db_${row.id}`
        };
      });
    }

    const dummyMapped = dummyExperts
      .filter(de => rawIds.includes(de.id.toLowerCase()))
      .map(de => ({
        id: de.id,
        name: de.name,
        businessName: de.businessName || '',
        avatar: de.image || '',
        role: de.role,
        license: de.govReg || 'Registered Provider',
        licenseType: de.govReg?.includes('ICCRC') ? 'RCIC' : de.govReg?.includes('OISC') ? 'OISC' : de.govReg?.includes('BAR') ? 'Bar Council' : 'Registered',
        isVerified: true,
        isPremium: false,
        experienceYears: String(de.experienceYears || '8+ Years'),
        rating: Number(de.rating) || 0,
        reviewCount: Number(de.reviews) || 0,
        hourlyRate: 'Pay & Use Consultation',
        responseTime: '< 1 hour',
        successRate: 'Verified Process',
        specializations: resolveExpertSpecialities({ tags: de.tags }),
        countries: de.countries || [],
        languages: de.languages && de.languages.length > 0 ? de.languages : ['English'],
        location: `${de.city}, India`,
        escrowProtected: true,
        profileUrl: `/expert/${de.id}`
      }));

    const allFound = [...dbExperts, ...dummyMapped];

    const sortedExperts = rawIds
      .map(id => allFound.find(e => e.id.toLowerCase() === id.toLowerCase()))
      .filter(Boolean);

    return new Response(JSON.stringify({ success: true, experts: sortedExperts }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
    });
  } catch (err: any) {
    console.error('[API /api/experts/compare] Error:', err);
    return new Response(
      JSON.stringify({ success: false, experts: [], error: err?.message || 'Server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
