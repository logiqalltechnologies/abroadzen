// Shared consultation pricing, consultant budget-range & AbroadZen platform fee helpers

export const PLATFORM_BOOKING_FEE_EUR = 2;

export const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: '€',
  USD: '$',
  GBP: '£',
  CAD: 'CA$',
  AUD: 'A$',
  INR: '₹',
  AED: 'AED ',
};

export const SUPPORTED_CURRENCIES = [
  { code: 'EUR', label: 'EUR (€)' },
  { code: 'USD', label: 'USD ($)' },
  { code: 'GBP', label: 'GBP (£)' },
  { code: 'CAD', label: 'CAD (CA$)' },
  { code: 'AUD', label: 'AUD (A$)' },
  { code: 'INR', label: 'INR (₹)' },
  { code: 'AED', label: 'AED' },
];

export const DEFAULT_CONSULTANT_BUDGET_RANGES = [
  'Under €500',
  '€500 - €1,500',
  '€1,500 - €3,000',
  '€3,000+',
  'To be decided by consultant',
];

export function formatConsultationPrice(amount: number, currency = 'EUR'): string {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return 'Free (Set by Consultant)';
  const code = String(currency || 'EUR').toUpperCase();
  const sym = CURRENCY_SYMBOLS[code] || `${code} `;
  const formatted = Number.isInteger(num) ? num.toLocaleString('en-US') : num.toFixed(2);
  return `${sym}${formatted}`;
}

export function parseBudgetRanges(raw: any): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map((r) => String(r || '').trim()).filter(Boolean);
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((r) => String(r || '').trim()).filter(Boolean);
    } catch {}
    return trimmed
      .split(/[\n,|]+/)
      .map((r) => r.trim())
      .filter(Boolean);
  }
  return [];
}

export function isConsultantPremium(expert?: any): boolean {
  if (!expert) return false;
  return Boolean(
    expert.isPremium ||
      expert.is_premium ||
      String(expert.verificationTier || expert.verification_tier || '').toLowerCase() === 'premium' ||
      String(expert.planTier || expert.plan_tier || '').toLowerCase() === 'premium'
  );
}

export function isUserPremiumMember(userObj?: any): boolean {
  const checkObj = (u: any): boolean => {
    if (!u || typeof u !== 'object') return false;
    if (u.is_premium === true || u.isPremium === true) return true;
    const plan = String(u.plan_tier || u.planTier || u.subscription_tier || u.plan || '').toLowerCase();
    const status = String(u.subscription_status || u.subscriptionStatus || '').toLowerCase();
    if (['pro', 'advanced', 'premium', 'enterprise'].includes(plan) && (!status || status === 'active' || status === 'trialing')) {
      return true;
    }
    return false;
  };

  if (checkObj(userObj)) return true;

  if (typeof window !== 'undefined') {
    try {
      const storedUser = localStorage.getItem('travltik_user');
      if (storedUser && checkObj(JSON.parse(storedUser))) return true;
      const planFlag = (localStorage.getItem('abroadzen_plan') || localStorage.getItem('user_plan') || '').toLowerCase();
      if (['pro', 'advanced', 'premium', 'enterprise'].includes(planFlag)) return true;
    } catch {}
  }
  return false;
}

export interface ConsultationPricingBreakdown {
  consultationFee: number;
  consultationCurrency: string;
  formattedConsultationFee: string;
  platformFeeEur: number;
  isFeeWaived: boolean;
  waivedReason: string;
  totalSummaryLabel: string;
}

export function getConsultationPricingBreakdown(params: {
  consultationFee?: number | string | null;
  consultationCurrency?: string | null;
  expert?: any;
  user?: any;
}): ConsultationPricingBreakdown {
  const feeNum = Math.max(0, Number(params.consultationFee) || 0);
  const currency = String(params.consultationCurrency || params.expert?.consultationCurrency || params.expert?.consultation_currency || 'EUR').toUpperCase();
  const memberPremium = isUserPremiumMember(params.user);
  const consultantPremium = isConsultantPremium(params.expert);
  const isFeeWaived = memberPremium || consultantPremium;
  const platformFeeEur = isFeeWaived ? 0 : PLATFORM_BOOKING_FEE_EUR;
  const waivedReason = consultantPremium
    ? 'Free booking fee for Premium Consultant'
    : memberPremium
    ? 'Free booking fee for Premium Member'
    : '';

  const formattedConsultationFee = formatConsultationPrice(feeNum, currency);
  const totalSummaryLabel =
    feeNum > 0
      ? isFeeWaived
        ? `${formattedConsultationFee} (Booking fee waived)`
        : `${formattedConsultationFee} + €${PLATFORM_BOOKING_FEE_EUR} booking fee`
      : isFeeWaived
      ? '€0 (Free for Premium)'
      : `€${PLATFORM_BOOKING_FEE_EUR} booking fee`;

  return {
    consultationFee: feeNum,
    consultationCurrency: currency,
    formattedConsultationFee,
    platformFeeEur,
    isFeeWaived,
    waivedReason,
    totalSummaryLabel,
  };
}
