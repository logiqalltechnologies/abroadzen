// Shared Consultant Type vs Area of Expertise (Specialities) helpers & canonical options

export interface ExpertiseOption {
  id: string;
  label: string;
}

export const AREA_OF_EXPERTISE_OPTIONS: ExpertiseOption[] = [
  { id: 'STUDY', label: 'Study Visa Experts' },
  { id: 'WORK', label: 'Work Permits Experts' },
  { id: 'RESIDENCY BY INVESTMENT', label: 'Residency by Investment Experts' },
  { id: 'VISA APPEALS', label: 'Visa Appeals Experts' },
  { id: 'PR / MIGRATION', label: 'PR & Permanent Residency' },
  { id: 'VISIT', label: 'Tourist & Visitor Visas' },
  { id: 'BUSINESS / INVESTMENT', label: 'Business & Investor Visas' },
  { id: 'FAMILY SPONSORSHIP', label: 'Family & Spouse Visas' },
  { id: 'VISA FILING ASSISTANCE', label: 'Visa Filing Assistance' },
  { id: 'DIGITAL NOMAD', label: 'Digital Nomad Visas' },
];

// Consultant roles / business types belong below the consultant's name, NEVER inside Specialities
const CONSULTANT_TYPE_KEYWORDS = new Set([
  'immigration consultant',
  'visa consultant',
  'immigration & visa consultant',
  'immigration & visa consultancy',
  'visa & immigration consultancy',
  'registered consultant',
  'registered consultancy',
  'registered service provider',
  'authorised immigration / visa appeal lawyer',
  'immigration lawyer',
  'freelancer',
  'individual / freelance consultant',
  'education consultant',
  'travel agent',
  'tour operator',
  'law firm / legal practice',
  'education & training institute',
  'recruitment & manpower agency',
  'travel & tour agency',
  'public limited company',
  'partnership firm',
  'sole proprietorship',
  'limited liability partnership (llp)',
  'universities / higher education institutions',
  'other services',
  'other',
  'consultant',
]);

export const SPECIALITY_ALIASES: Record<string, string> = {
  study: 'Study Visa Experts',
  'study visa': 'Study Visa Experts',
  'study visas': 'Study Visa Experts',
  'study visa experts': 'Study Visa Experts',
  study_visa: 'Study Visa Experts',
  'student visa': 'Study Visa Experts',
  'student visas': 'Study Visa Experts',

  work: 'Work Permits Experts',
  'work permit': 'Work Permits Experts',
  'work permits': 'Work Permits Experts',
  'work permits experts': 'Work Permits Experts',
  work_permit: 'Work Permits Experts',
  'work visa': 'Work Permits Experts',

  'residency by investment': 'Residency by Investment Experts',
  'residency by investment experts': 'Residency by Investment Experts',
  residency_investment: 'Residency by Investment Experts',
  'golden visa': 'Residency by Investment Experts',
  'citizenship by investment': 'Residency by Investment Experts',

  'visa appeals': 'Visa Appeals Experts',
  'visa appeals experts': 'Visa Appeals Experts',
  'visa refusals & appeals': 'Visa Appeals Experts',
  visa_appeals: 'Visa Appeals Experts',
  appeals: 'Visa Appeals Experts',

  pr: 'PR & Permanent Residency',
  'pr / migration': 'PR & Permanent Residency',
  'pr & migration': 'PR & Permanent Residency',
  'pr & permanent residency': 'PR & Permanent Residency',
  'permanent residency': 'PR & Permanent Residency',
  pr_migration: 'PR & Permanent Residency',

  visit: 'Tourist & Visitor Visas',
  'visit visa': 'Tourist & Visitor Visas',
  'tourist visa': 'Tourist & Visitor Visas',
  'tourist & visitor visas': 'Tourist & Visitor Visas',
  'visitor & tourist visas': 'Tourist & Visitor Visas',
  tourist_visa: 'Tourist & Visitor Visas',
  tourist: 'Tourist & Visitor Visas',

  'business / investment': 'Business & Investor Visas',
  'business / investor': 'Business & Investor Visas',
  'business & investor visas': 'Business & Investor Visas',
  'business visa': 'Business & Investor Visas',

  'family sponsorship': 'Family & Spouse Visas',
  'family/dependent visa': 'Family & Spouse Visas',
  'family & spouse visas': 'Family & Spouse Visas',
  'family visa': 'Family & Spouse Visas',

  'digital nomad': 'Digital Nomad Visas',
  'digital nomad visas': 'Digital Nomad Visas',

  'visa filing assistance': 'Visa Filing Assistance',
  'jobs abroad': 'Jobs Abroad',
  accommodation: 'Accommodation Support',
  'travel insurance': 'Travel Insurance',
  'immigration consultation': 'Immigration Advisory',
  'sports visa': 'Sports Visa Experts',
};

const PRESERVE_ACRONYMS = new Set(['PR', 'RCIC', 'MARA', 'LMIA', 'UAE', 'USA', 'UK', 'EU', 'SOP', 'OISC', 'DLI']);

export function isConsultantTypeLabel(raw: string): boolean {
  const normalized = String(raw || '').trim().toLowerCase();
  if (!normalized) return true;
  return CONSULTANT_TYPE_KEYWORDS.has(normalized);
}

export function formatSpecialityLabel(raw: string): string {
  const cleaned = String(raw || '').trim();
  if (!cleaned || isConsultantTypeLabel(cleaned)) return '';
  const alias = SPECIALITY_ALIASES[cleaned.toLowerCase()];
  if (alias) return alias;
  if (cleaned === cleaned.toUpperCase() && cleaned.length > 2) {
    return cleaned
      .toLowerCase()
      .split(/\s+/)
      .map((w) => (PRESERVE_ACRONYMS.has(w.toUpperCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
      .join(' ');
  }
  return cleaned;
}

export function parseListField(val: any): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((x) => String(x || '').trim()).filter(Boolean);
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((x) => String(x || '').trim()).filter(Boolean);
    } catch {}
    return trimmed
      .replace(/^\{|\}$/g, '')
      .split(',')
      .map((x) => x.replace(/^["'\s]+|["'\s]+$/g, '').trim())
      .filter(Boolean);
  }
  return [];
}

export function resolveExpertSpecialities(
  expert: any,
  fallback: string[] = ['Visa Consultation & Filing', 'Immigration Advisory']
): string[] {
  const rawTags = [
    ...parseListField(expert?.tags),
    ...parseListField(expert?.specializations),
    ...parseListField(expert?.expertise_tags),
  ];

  const filtered = rawTags
    .map((item) => formatSpecialityLabel(item))
    .filter(Boolean);

  const candidates = [...filtered];

  if (candidates.length === 0) {
    const fromCategory = parseListField(expert?.service_category || expert?.serviceCategory)
      .map((item) => formatSpecialityLabel(item))
      .filter(Boolean);
    candidates.push(...fromCategory);
  }

  if (candidates.length === 0) {
    candidates.push(...fallback);
  }

  const seen = new Set<string>();
  const result: string[] = [];
  for (const label of candidates) {
    const key = label.toLowerCase();
    if (label && !seen.has(key)) {
      seen.add(key);
      result.push(label);
    }
  }
  return result;
}
