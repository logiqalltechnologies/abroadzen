import type { APIRoute } from 'astro';
import { runMigrations, getReadPool } from '../../backend/db';
import { cacheGet, cacheSet } from '../../backend/redis';
import { computeRecommendationPercent } from '../../lib/recommendations';
import { isValidExpertPhoto } from '../../lib/expertSlug';

export const prerender = false;

const memExpertsCache = new Map<string, { data: any[]; expiresAt: number }>();

export const GET: APIRoute = async ({ url }) => {
  try {
    const q       = url.searchParams.get('q')?.trim() || '';
    const idParam = url.searchParams.get('id')?.trim() || '';
    const country = url.searchParams.get('country')?.trim() || '';
    const purpose = url.searchParams.get('purpose')?.trim() || '';
    const city    = url.searchParams.get('city')?.trim() || '';

    const cacheKey = `experts:search:${idParam}:${q}:${country}:${purpose}:${city}`.toLowerCase();
    const memHit = memExpertsCache.get(cacheKey);
    if (memHit && memHit.expiresAt > Date.now()) {
      return new Response(JSON.stringify({ success: true, experts: memHit.data, total: memHit.data.length, cached: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=30' }
      });
    }

    const cachedData = await cacheGet<any[]>(cacheKey);
    if (cachedData && Array.isArray(cachedData) && cachedData.length > 0) {
      memExpertsCache.set(cacheKey, { data: cachedData, expiresAt: Date.now() + 30000 });
      return new Response(JSON.stringify({ success: true, experts: cachedData, total: cachedData.length, cached: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=30' }
      });
    }

    const pool = getReadPool();

    // Build WHERE clause dynamically
    const conditions: string[] = [];
    const params: any[] = [];
    let idx = 1;

    // Show all valid active non-test expert profiles
    conditions.push(`((business_name IS NOT NULL AND business_name != '') OR (email IS NOT NULL AND email != ''))`);
    conditions.push(`COALESCE(is_test, false) = false`);
    conditions.push(`COALESCE(verification_status, 'active') != 'archived'`);

    if (idParam) {
      const cleanId = idParam.replace(/^db_/i, '').trim();
      const numId = parseInt(cleanId, 10);
      if (!isNaN(numId)) {
        conditions.push(`id = $${idx}`);
        params.push(numId);
        idx++;
      }
    }

    if (q) {
      conditions.push(`(
        LOWER(COALESCE(business_name, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(full_name, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(about_me, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(advisor_type, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(expertise_tags::text, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(countries_expertise::text, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(office_address, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(city, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(state, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(country, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(email, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(contact_number, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(service_category, '')) LIKE LOWER($${idx})
      )`);
      params.push(`%${q}%`);
      idx++;
    }

    if (country) {
      conditions.push(`(LOWER(COALESCE(countries_expertise::text, '')) LIKE LOWER($${idx}) OR LOWER(COALESCE(country, '')) LIKE LOWER($${idx}))`);
      params.push(`%${country}%`);
      idx++;
    }

    if (purpose) {
      let purposeKeyword = purpose.toLowerCase();
      if (purposeKeyword.includes('stud') || purposeKeyword.includes('student') || purposeKeyword.includes('education')) {
        purposeKeyword = 'stud';
      } else if (purposeKeyword.includes('work') || purposeKeyword.includes('job') || purposeKeyword.includes('permit')) {
        purposeKeyword = 'work';
      } else if (purposeKeyword.includes('visit') || purposeKeyword.includes('tourist')) {
        purposeKeyword = 'visit';
      }
      conditions.push(`(
        LOWER(COALESCE(expertise_tags::text, '')) LIKE LOWER($${idx}) OR 
        LOWER(COALESCE(advisor_type, '')) LIKE LOWER($${idx}) OR 
        LOWER(COALESCE(service_category, '')) LIKE LOWER($${idx}) OR
        LOWER(COALESCE(about_me, '')) LIKE LOWER($${idx})
      )`);
      params.push(`%${purposeKeyword}%`);
      idx++;
    }

    if (city) {
      conditions.push(`(LOWER(COALESCE(office_address, '')) LIKE LOWER($${idx}) OR LOWER(COALESCE(city, '')) LIKE LOWER($${idx}) OR LOWER(COALESCE(state, '')) LIKE LOWER($${idx}))`);
      params.push(`%${city}%`);
      idx++;
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const querySql = `SELECT
        e.id,
        e.business_name,
        e.full_name,
        e.email,
        e.contact_number,
        e.advisor_type,
        e.about_me,
        e.portfolio_link,
        e.office_address,
        e.city,
        e.state,
        e.country,
        e.gov_registration_number,
        e.expertise_tags,
        e.countries_expertise,
        e.profile_photo,
        e.is_verified,
        e.verification_status,
        e.verification_tier,
        e.hourly_rate,
        e.consultation_fee,
        e.consultation_currency,
        e.budget_ranges,
        e.is_premium,
        COALESCE(NULLIF(e.experience, ''), e.experience_years) AS experience,
        e.experience_years,
        e.escrow_protected,
        e.escrow_accepted,
        e.milestone_payment,
        e.languages_spoken,
        e.is_google_verified,
        e.service_category,
        e.is_claimed,
        e.claim_status,
        e.created_at,
        e.rating,
        e.review_count,
        COUNT(r.id)::int AS reviews_count,
        COALESCE(ROUND(AVG(r.rating)::numeric, 1), 0.0) AS avg_rating,
        COUNT(CASE WHEN r.rating <= 2 THEN 1 END)::int AS low_rating_count,
        COALESCE(MAX(rec.rec_count), 0)::int AS recommend_count
      FROM experts e
      LEFT JOIN reviews r ON r.expert_id = e.id
      LEFT JOIN (
        SELECT expert_id, COUNT(*)::int AS rec_count
        FROM expert_recommendations
        GROUP BY expert_id
      ) rec ON rec.expert_id = e.id
      ${where ? where.replace(/\b(advisor_type|expertise_tags|countries_expertise|office_address|city|state|country|email|contact_number|service_category|about_me)\b/g, 'e.$1') : ''}
      GROUP BY e.id
      ORDER BY
        CASE
          WHEN LOWER(COALESCE(e.business_name, '')) LIKE '%matrix venture%' THEN 0
          WHEN LOWER(COALESCE(e.business_name, '')) LIKE '%one point%' THEN 99
          ELSE 1
        END,
        e.created_at DESC
      LIMIT 100`;

    let result;
    try {
      result = await pool.query(querySql, params);
    } catch (queryErr: any) {
      if (queryErr?.code === '42P01' || queryErr?.code === '42703') {
        await runMigrations();
        result = await pool.query(querySql, params);
      } else {
        throw queryErr;
      }
    }

    // Clean Postgres array format e.g. {"Uk","Canada"} or JSON array
    const parseArrayField = (val: any): string[] => {
      if (!val) return [];
      if (Array.isArray(val)) {
        return val.map(x => String(x).replace(/^[\{\"\s]+|[\}\"\s]+$/g, '')).filter(Boolean);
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
    };

    // Deduplicate by email ONLY so experts with similar business names are not dropped
    const seenEmails = new Set<string>();
    const uniqueRows = result.rows.filter((row: any) => {
      const emailKey = (row.email || String(row.id)).toLowerCase().trim();
      if (!emailKey) return true;
      if (seenEmails.has(emailKey)) return false;
      seenEmails.add(emailKey);
      return true;
    });

    const experts = uniqueRows.map((row: any) => {
      const tags = parseArrayField(row.expertise_tags);
      const countries = parseArrayField(row.countries_expertise);

      return {
        id: `db_${row.id}`,
        name: row.business_name || row.full_name || (row.email ? row.email.split('@')[0] : 'Abroad Zen Consultant'),
        businessName: row.business_name || '',
        fullName: row.full_name || '',
        role: row.advisor_type || 'Immigration Consultant',
        city: row.city || row.office_address || 'Remote',
        state: row.state || '',
        country: row.country || 'India',
        address: '',
        bio: row.about_me || 'Verified Abroad Zen Immigration Consultant.',
        email: '',
        phone: '',
        hasContactDetails: Boolean(row.email || row.contact_number),
        govReg: row.gov_registration_number || '',
        portfolio: row.portfolio_link || '',
        tags: tags.length > 0 ? tags : ['Visa Consultation', 'Immigration'],
        countries: countries.length > 0 ? countries : ['Worldwide'],
        image: isValidExpertPhoto(row.profile_photo) ? row.profile_photo : '',
        rating: row.reviews_count > 0 ? Number(row.avg_rating) : (Number(row.rating) || 0),
        reviews: row.reviews_count > 0 ? Number(row.reviews_count) : (Number(row.review_count) || 0),
        recommendCount: Number(row.recommend_count) || 0,
        recommendationPercent: computeRecommendationPercent(
          Number(row.recommend_count) || 0,
          Number(row.low_rating_count) || 0
        ),
        isVerified: row.is_verified === true || row.verification_status === 'active',
        isGoogleVerified: row.is_google_verified === true,
        isClaimed: row.is_claimed === true,
        claimStatus: row.claim_status || 'unclaimed',
        verificationTier: row.verification_tier || 'email_verified',
        hourlyRate: row.consultation_fee != null ? Number(row.consultation_fee) : (Number(row.hourly_rate) || 0),
        consultationFee: row.consultation_fee != null ? Number(row.consultation_fee) : 0,
        consultationCurrency: row.consultation_currency || 'EUR',
        budgetRanges: parseArrayField(row.budget_ranges),
        isPremium: Boolean(row.is_premium) || String(row.verification_tier || '').toLowerCase() === 'premium',
        experience: row.experience || row.experience_years || '',
        experienceYears: row.experience || row.experience_years || '',
        escrowAccepted: row.escrow_accepted !== false && row.escrow_protected !== false,
        milestonePayment: row.milestone_payment !== false,
        languages: parseArrayField(row.languages_spoken),
        serviceCategory: row.service_category || '',
        isRemote: true,
        createdAt: row.created_at,
      };
    });

    // Cache in memory + Redis cleanly when non-empty
    if (experts.length > 0) {
      memExpertsCache.set(cacheKey, { data: experts, expiresAt: Date.now() + 30000 });
      await cacheSet(cacheKey, experts, 300);
    }

    return new Response(JSON.stringify({ success: true, experts, total: experts.length }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
    });

  } catch (err: any) {
    console.error('[API /api/experts] Error:', err);
    return new Response(
      JSON.stringify({ success: false, experts: [], error: err?.message || 'Server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
