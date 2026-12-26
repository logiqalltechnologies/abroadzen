export interface PartnerInstitution {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  representation: string;
  courses: string;
  fees: string;
  intakes: string;
  requirements: string;
  featuredOrder: number;
  logo: string;
  heroImg: string;
}

export const PARTNER_INSTITUTIONS: PartnerInstitution[] = [
  {
    id: "uclan-cyprus",
    name: "University of Central Lancashire (UCLan Cyprus)",
    country: "Cyprus",
    countryCode: "cy",
    representation: "Exclusive; 2 years",
    courses: "Foundation English + degrees",
    fees: "Foundation €5,500. Bachelor 1st year €6,500; from 2nd year up to €4,000 after scholarship (selected programmes). Master’s €7,500 total (12-month Business, Hospitality & Tourism). Initial deposit €3,000. €650 paid on arrival. Application fee €50 (waived). Some courses cost more.",
    intakes: "January, June, September. No application deadlines stated.",
    requirements: "10+2 or graduate; min 50% in 10th, 12th, Bachelor’s. IELTS: Foundation 4–4.5 (PTE 43–57); BBA/BHM 5.5; other Bachelor’s 6 (PTE 58); MBA/MA Hospitality 6; other Master’s 6.5 (PTE 59). Passport valid 2+ years. Offer in 2–3 days; visa 90 working days from window opening.",
    featuredOrder: 1,
    logo: "/images/uclan_cyprus_luxury.jpg",
    heroImg: "/images/uclan_cyprus_luxury.jpg",
  },
  {
    id: "alexander-college",
    name: "Alexander College",
    country: "Cyprus",
    countryCode: "cy",
    representation: "Non-exclusive; 2 years",
    courses: "Details on request",
    fees: "Details on request",
    intakes: "Details on request",
    requirements: "Details on request",
    featuredOrder: 2,
    logo: "/images/alexander_college_luxury.jpg",
    heroImg: "/images/alexander_college_luxury.jpg",
  },
  {
    id: "cda-college",
    name: "CDA College",
    country: "Cyprus",
    countryCode: "cy",
    representation: "Non-exclusive; 2 years",
    courses: "Details on request",
    fees: "Details on request",
    intakes: "Details on request",
    requirements: "Details on request",
    featuredOrder: 3,
    logo: "/images/cda_college_luxury.jpg",
    heroImg: "/images/cda_college_luxury.jpg",
  },
  {
    id: "bpg-college",
    name: "Business & Professional Growth Ltd (BPG College)",
    country: "Mauritius",
    countryCode: "mu",
    representation: "Agreement covers all courses; 1 year",
    courses: "Business Management Diploma (ABE Level 4 & 5); short courses",
    fees: "Diploma $4,200 tuition, payable after visa approval",
    intakes: "No BPG-specific dates. Brochure lists Feb, May, Jul, Aug, Sep, Nov as Mauritius intakes generally.",
    requirements: "10th, 10+2 or graduate; IELTS not required. Offer needs academic documents and passport. Visa: photos, medical report and fitness certificate, police clearance, 6-month bank statement (min closing INR 4,00,000).",
    featuredOrder: 4,
    logo: "/images/bpg_college_luxury.jpg",
    heroImg: "/images/bpg_college_luxury.jpg",
  },
  {
    id: "griboyedov-moscow",
    name: "A.S. Griboyedov Moscow University",
    country: "Russia",
    countryCode: "ru",
    representation: "Exclusive; 2 years",
    courses: "Foundation programme",
    fees: "Foundation $4,000",
    intakes: "Details on request",
    requirements: "Details on request",
    featuredOrder: 5,
    logo: "/images/griboyedov_moscow_luxury.jpg",
    heroImg: "/images/griboyedov_moscow_luxury.jpg",
  },
  {
    id: "gatebridge-college",
    name: "Gatebridge College",
    country: "Germany",
    countryCode: "de",
    representation: "Non-exclusive; 2 years",
    courses: "German Pathway Program",
    fees: "€12,000",
    intakes: "Details on request",
    requirements: "Details on request",
    featuredOrder: 6,
    logo: "/images/gatebridge_college_luxury.jpg",
    heroImg: "/images/gatebridge_college_luxury.jpg",
  },
];
