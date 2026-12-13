import React, { useState, useMemo, useEffect } from "react";
import {
  ShieldCheck, MapPin, Clock, Search, CheckCircle2, Globe,
  ArrowRight, ArrowLeft, Calculator, FileCheck2, Sparkles,
  Award, Landmark, Briefcase, Users, SlidersHorizontal
} from "lucide-react";

export interface PRPathway {
  id: string;
  title: string;
  country: string;
  countryCode: string;
  category: "Skilled Migration" | "Golden Visa & Investor" | "Work-to-PR" | "Family & Settlement";
  processingTime: string;
  requirement: string;
  govFee: string;
  familyIncluded: string;
  residencyDuration: string;
  image: string;
  highlights: string[];
  documents: string[];
  milestones: { step: number; title: string; timing: string; escrowNote: string }[];
  description: string;
}

const PR_PATHWAYS: PRPathway[] = [
  {
    id: "canada-express-entry",
    title: "Canada Express Entry (FSW & CEC PR)",
    country: "Canada",
    countryCode: "ca",
    category: "Skilled Migration",
    processingTime: "~6 Months",
    requirement: "CRS 480+ · IELTS / CELPIP CLB 7+",
    govFee: "CAD $1,525",
    familyIncluded: "Spouse & Children",
    residencyDuration: "Permanent (Citizenship in 3 yrs)",
    image: "/images/univ_toronto_night.png",
    highlights: ["No mandatory job offer for FSW", "Provincial Nominee (+600 CRS)", "Universal healthcare & education", "Direct citizenship pathway"],
    documents: ["Valid Passport (6+ months)", "WES / ECA Education Evaluation", "IELTS / CELPIP Language Scorecard", "Employment Reference Letters", "Proof of Settlement Funds", "Police Clearance & Medical Exam"],
    milestones: [
      { step: 1, title: "ECA & CRS Profile Submission", timing: "Weeks 1–4", escrowNote: "Milestone 1 Protected" },
      { step: 2, title: "ITA Draw & Document Filing", timing: "Weeks 5–12", escrowNote: "Milestone 2 Protected" },
      { step: 3, title: "COPR & PR Card Approval", timing: "Months 4–6", escrowNote: "Final Release on Approval" }
    ],
    description: "Canada's flagship points-based Permanent Residency system for skilled professionals under Federal Skilled Worker (FSW), Canadian Experience Class (CEC), and Provincial Nominee Programs (PNP)."
  },
  {
    id: "australia-skilled-189-190",
    title: "Australia Skilled PR (Subclass 189 / 190 / 491)",
    country: "Australia",
    countryCode: "au",
    category: "Skilled Migration",
    processingTime: "7–11 Months",
    requirement: "65+ SkillSelect Points · Age < 45",
    govFee: "AUD $4,770",
    familyIncluded: "Spouse & Dependents",
    residencyDuration: "Permanent Residence",
    image: "/images/univ_melb_night.png",
    highlights: ["Occupation lists (ACS / Engineers Australia)", "State Nomination (+5 or +15 pts)", "Medicare public health access", "Citizenship after 4 years"],
    documents: ["Skills Assessment Outcome Letter", "IELTS / PTE Academic Score Report", "Expression of Interest (EOI SkillSelect)", "Payslips & Tax Records", "Police Clearances & Health Exam"],
    milestones: [
      { step: 1, title: "Positive Skills Assessment", timing: "Weeks 1–8", escrowNote: "Milestone 1 Protected" },
      { step: 2, title: "EOI & State Nomination", timing: "Months 2–5", escrowNote: "Milestone 2 Protected" },
      { step: 3, title: "Department of Home Affairs Grant", timing: "Months 6–11", escrowNote: "Final Release on Grant" }
    ],
    description: "Permanent and state-nominated residency pathways for skilled engineers, IT specialists, healthcare workers, and tradespeople under Australia's General Skilled Migration (GSM) framework."
  },
  {
    id: "germany-settlement-blue-card",
    title: "Germany Settlement Permit (Niederlassungserlaubnis)",
    country: "Germany",
    countryCode: "de",
    category: "Work-to-PR",
    processingTime: "21–27 Months",
    requirement: "EU Blue Card / B1 German · Job",
    govFee: "EUR €113",
    familyIncluded: "Spouse & Minor Children",
    residencyDuration: "Unlimited Settlement",
    image: "/images/gatebridge_munich_luxury.jpg",
    highlights: ["21 months PR with B1 German", "27 months PR with A1 German", "No quota / lottery system", "Full Schengen mobility & family rights"],
    documents: ["Valid Employment Contract / EU Blue Card", "Anabin Degree Recognition", "German Language Certificate (A1 / B1)", "Pension Contribution Record", "Lease & Health Insurance Proof"],
    milestones: [
      { step: 1, title: "Opportunity Card / Blue Card Entry", timing: "Weeks 1–6", escrowNote: "Milestone 1 Protected" },
      { step: 2, title: "Pension & Language Qualification", timing: "Months 12–21", escrowNote: "Milestone 2 Protected" },
      { step: 3, title: "Ausländerbehörde PR Filing", timing: "Month 21–27", escrowNote: "Final Release on Approval" }
    ],
    description: "Fastest European Union permanent settlement route for degree holders and tech/engineering specialists working on an EU Blue Card or German Skilled Worker residence permit."
  },
  {
    id: "uk-ilr-skilled-route",
    title: "UK Indefinite Leave to Remain (ILR)",
    country: "UK",
    countryCode: "gb",
    category: "Work-to-PR",
    processingTime: "8 Weeks – 6 Months",
    requirement: "5 Yrs Skilled / 3 Yrs Global Talent",
    govFee: "GBP £2,885",
    familyIncluded: "Eligible Dependents",
    residencyDuration: "Permanent (Citizenship in 1 yr)",
    image: "/images/univ_ucl_night.png",
    highlights: ["Free from immigration time restrictions", "Access to NHS & public benefits", "British citizenship eligible after 12 months", "Priority super-fast processing option"],
    documents: ["5 Years Continuous Residence Log", "Sponsor Employment Confirmation", "Life in the UK Test Pass Certificate", "English B1 / Degree Proof", "BRP / eVisa & Absence Summary"],
    milestones: [
      { step: 1, title: "Residency & Absence Audit", timing: "Weeks 1–2", escrowNote: "Milestone 1 Protected" },
      { step: 2, title: "Life in UK & Employer Dossier", timing: "Weeks 3–4", escrowNote: "Milestone 2 Protected" },
      { step: 3, title: "UKVI Decision & eVisa Settlement", timing: "Weeks 5–12", escrowNote: "Final Release on Approval" }
    ],
    description: "Permanent UK settlement status (Indefinite Leave to Remain) for Skilled Worker, Global Talent, and Health & Care visa holders completing continuous lawful residence."
  },
  {
    id: "uae-golden-visa",
    title: "UAE 10-Year Golden Visa Residency",
    country: "UAE",
    countryCode: "ae",
    category: "Golden Visa & Investor",
    processingTime: "2–4 Weeks",
    requirement: "AED 2M+ Property or Specialist Salary",
    govFee: "AED ~4,800",
    familyIncluded: "Spouse, Children & Parents",
    residencyDuration: "10 Years Renewable",
    image: "/images/offers/dubai_special.jpg",
    highlights: ["Zero personal income tax", "100% business ownership", "Stay outside UAE >6 months freely", "Sponsor family & domestic staff"],
    documents: ["Title Deed / AED 2M Deposit or Salary Cert", "Attested University Degree (MoFA)", "Emirates ID & Passport Copy", "UAE Medical Fitness Report", "Health Insurance Policy"],
    milestones: [
      { step: 1, title: "Pre-Approval & Asset / Salary Vetting", timing: "Days 1–5", escrowNote: "Milestone 1 Protected" },
      { step: 2, title: "Medical Exam & Emirates ID Biometrics", timing: "Days 6–12", escrowNote: "Milestone 2 Protected" },
      { step: 3, title: "10-Year Residency Issuance", timing: "Weeks 2–4", escrowNote: "Final Release on Issuance" }
    ],
    description: "Long-term 10-year self-sponsored UAE residency for investors, real estate owners, startup founders, doctors, engineers, and senior executives."
  },
  {
    id: "portugal-residency-d7-golden",
    title: "Portugal D7 & Golden Residency Visa",
    country: "Portugal",
    countryCode: "pt",
    category: "Golden Visa & Investor",
    processingTime: "4–8 Months",
    requirement: "Passive Income (D7) or Qualifying Fund",
    govFee: "EUR €532+",
    familyIncluded: "Spouse & Dependent Children",
    residencyDuration: "5-Year Path to EU Citizenship",
    image: "/images/hero_luxury_relocation.jpg",
    highlights: ["Full 29-country Schengen travel access", "Portuguese passport eligible in 5 years", "Low physical stay options on Golden route", "Dual citizenship permitted"],
    documents: ["Portuguese NIF Tax Number & Bank Account", "Proof of Income or Qualifying Investment", "Accommodation / Lease Deed in Portugal", "Apostilled Criminal Record Certificate", "Schengen Travel & Health Insurance"],
    milestones: [
      { step: 1, title: "NIF Setup, Bank Account & Housing", timing: "Weeks 1–4", escrowNote: "Milestone 1 Protected" },
      { step: 2, title: "Consulate D7 / ARI Submission", timing: "Months 2–4", escrowNote: "Milestone 2 Protected" },
      { step: 3, title: "AIMA Biometrics & Residence Card", timing: "Months 5–8", escrowNote: "Final Release on Card" }
    ],
    description: "One of Europe's clearest pathways to permanent EU residency and citizenship via stable passive income (D7), remote work (D8), or regulated investment funds."
  },
  {
    id: "greece-golden-visa",
    title: "Greece Golden Visa (Schengen Residency)",
    country: "Greece",
    countryCode: "gr",
    category: "Golden Visa & Investor",
    processingTime: "2–4 Months",
    requirement: "EUR €250k+ Qualifying Real Estate",
    govFee: "EUR €2,000",
    familyIncluded: "Spouse, Children & Parents",
    residencyDuration: "5-Year Renewable PR",
    image: "/images/greece.jpg",
    highlights: ["No minimum stay requirement in Greece", "Instant Schengen Zone visa-free travel", "Includes 3 generations of family", "Rental yield opportunities"],
    documents: ["Notarized Property Purchase Contract", "Greek AFM Tax Number", "Title Registry Certificate", "Biometric Passport Photos & Insurance", "Power of Attorney (if remote filing)"],
    milestones: [
      { step: 1, title: "Legal Due Diligence & AFM Setup", timing: "Weeks 1–3", escrowNote: "Milestone 1 Protected" },
      { step: 2, title: "Deed Registration & File Submission", timing: "Weeks 4–8", escrowNote: "Milestone 2 Protected" },
      { step: 3, title: "Biometrics & 5-Year Residence Cards", timing: "Months 2–4", escrowNote: "Final Release on Cards" }
    ],
    description: "Fast Schengen permanent residency card for investors and families acquiring qualifying property assets in Greece, with zero mandatory annual stay."
  },
  {
    id: "new-zealand-smc",
    title: "New Zealand Skilled Migrant Resident Visa",
    country: "New Zealand",
    countryCode: "nz",
    category: "Family & Settlement",
    processingTime: "4–6 Months",
    requirement: "6 Points + Accredited NZ Job Offer",
    govFee: "NZD $6,450",
    familyIncluded: "Partner & Dependent Children",
    residencyDuration: "Permanent Residence",
    image: "/images/hero_landmarks_skyline.jpg",
    highlights: ["Simplified 6-point assessment system", "Pathway to Permanent Resident Visa (PRV)", "World-class education for dependents", "Partner open work rights included"],
    documents: ["Accredited Employer Job Offer", "NZQA Qualification / Registration Assessment", "IELTS 6.5 Overall (or PTE Equivalent)", "Police Clearances & Immigration Medicals", "Relationship Evidence (if with Partner)"],
    milestones: [
      { step: 1, title: "6-Point Claim & NZQA Verification", timing: "Weeks 1–4", escrowNote: "Milestone 1 Protected" },
      { step: 2, title: "SMC Resident Application Filing", timing: "Months 2–3", escrowNote: "Milestone 2 Protected" },
      { step: 3, title: "Immigration NZ Resident Approval", timing: "Months 4–6", escrowNote: "Final Release on Grant" }
    ],
    description: "Simplified 6-point skilled resident pathway granting indefinite stay in New Zealand with full work, study, and healthcare privileges for the entire family."
  }
];

const CATEGORIES = ["All Pathways", "Skilled Migration", "Work-to-PR", "Golden Visa & Investor", "Family & Settlement"];
const COUNTRIES = ["All Countries", "Canada", "Australia", "Germany", "UK", "UAE", "Portugal", "Greece", "New Zealand"];

export function PRResidencyPortal() {
  const [selectedCategory, setSelectedCategory] = useState("All Pathways");
  const [selectedCountry, setSelectedCountry] = useState("All Countries");
  const [searchQuery, setSearchQuery] = useState("");
  const [activePathway, setActivePathway] = useState<PRPathway | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const c = sp.get("country") || sp.get("destination");
    const cat = sp.get("category");
    if (c) {
      const match = COUNTRIES.find((item) => item.toLowerCase() === c.toLowerCase());
      if (match) setSelectedCountry(match);
    }
    if (cat) {
      const matchCat = CATEGORIES.find((item) => item.toLowerCase().includes(cat.toLowerCase()));
      if (matchCat) setSelectedCategory(matchCat);
    }
  }, []);

  const filteredPathways = useMemo(() => {
    return PR_PATHWAYS.filter((p) => {
      const matchCat = selectedCategory === "All Pathways" || p.category === selectedCategory;
      const matchCountry = selectedCountry === "All Countries" || p.country.toLowerCase() === selectedCountry.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.requirement.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchCat && matchCountry && matchSearch;
    });
  }, [selectedCategory, selectedCountry, searchQuery]);

  if (activePathway) {
    return (
      <div className="bg-[#fdfcff] min-h-screen py-8 px-4 sm:px-6 font-sans text-[#1b1233]">
        <div className="max-w-4xl mx-auto">
          <button
            type="button"
            onClick={() => {
              setActivePathway(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#430f7a] bg-white hover:bg-[#f7f2fe] px-4 py-2 rounded-full border border-[#dccaf7] shadow-2xs mb-6 cursor-pointer transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#00b070]" />
            <span>Back to all PR &amp; Residency pathways</span>
          </button>

          <div className="bg-white border border-[#430f7a]/15 rounded-[28px] shadow-[0_24px_60px_-18px_rgba(67,15,122,0.16)] overflow-hidden">
            <div className="relative h-56 sm:h-72 bg-[#1b1233]">
              <img
                src={activePathway.image}
                alt={activePathway.title}
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1b1233]/90 via-[#1b1233]/35 to-transparent" />
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 bg-[#00b070] text-white text-[11px] font-extrabold px-3 py-1 rounded-full shadow">
                  <ShieldCheck className="w-3.5 h-3.5" /> Official PR Pathway
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/95 text-[#1b1233] text-[11px] font-extrabold px-3 py-1 rounded-full shadow">
                  {activePathway.category}
                </span>
              </div>
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-xs font-bold mb-2">
                  <img
                    src={`https://flagcdn.com/w40/${activePathway.countryCode}.png`}
                    alt={activePathway.country}
                    className="w-4 h-3 object-cover rounded-[2px]"
                  />
                  <span>{activePathway.country}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                  {activePathway.title}
                </h1>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Processing Time", value: activePathway.processingTime },
                  { label: "Gov Filing Fee", value: activePathway.govFee },
                  { label: "Family Coverage", value: activePathway.familyIncluded },
                  { label: "Status Granted", value: activePathway.residencyDuration }
                ].map((m) => (
                  <div key={m.label} className="bg-[#faf8ff] border border-[#eee3fc] rounded-2xl p-3.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#675f80]">{m.label}</div>
                    <div className="text-xs sm:text-sm font-extrabold text-[#1b1233] mt-1">{m.value}</div>
                  </div>
                ))}
              </div>

              <div className="bg-[#faf8ff] border border-[#eee3fc] rounded-2xl p-5">
                <h2 className="text-sm font-extrabold text-[#430f7a] mb-2">Program Overview &amp; Key Eligibility</h2>
                <p className="text-sm text-[#4b4268] font-medium leading-relaxed mb-4">
                  {activePathway.description}
                </p>
                <div className="inline-flex items-center gap-2 bg-white border border-[#dccaf7] rounded-xl px-3.5 py-2 text-xs font-bold text-[#1b1233]">
                  <Award className="w-4 h-4 text-[#581db5]" />
                  <span>Core Requirement: {activePathway.requirement}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white border border-[#eee3fc] rounded-2xl p-5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#430f7a] mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#581db5]" /> Key Residency Benefits
                  </h3>
                  <ul className="space-y-2.5">
                    {activePathway.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs font-semibold text-[#1b1233]">
                        <CheckCircle2 className="w-4 h-4 text-[#00b070] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white border border-[#eee3fc] rounded-2xl p-5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#430f7a] mb-3 flex items-center gap-1.5">
                    <FileCheck2 className="w-4 h-4 text-[#581db5]" /> Required Documents Checklist
                  </h3>
                  <ul className="space-y-2">
                    {activePathway.documents.map((doc) => (
                      <li key={doc} className="flex items-start gap-2 text-xs font-semibold text-[#4b4268]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#581db5] mt-1.5 shrink-0" />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-[#faf8ff] border border-[#eee3fc] rounded-2xl p-5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#430f7a] mb-3 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#581db5]" /> AbroadZen Milestone Escrow Stages
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {activePathway.milestones.map((ms) => (
                    <div key={ms.step} className="bg-white border border-[#eee3fc] rounded-xl p-3.5">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="w-6 h-6 rounded-full bg-[#430f7a] text-white text-xs font-extrabold flex items-center justify-center">
                          {ms.step}
                        </span>
                        <span className="text-[10px] font-bold text-[#008f5a] bg-[#e2f7ee] px-2 py-0.5 rounded-full">
                          {ms.timing}
                        </span>
                      </div>
                      <p className="text-xs font-extrabold text-[#1b1233]">{ms.title}</p>
                      <p className="text-[11px] font-semibold text-[#675f80] mt-0.5">{ms.escrowNote}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-[#f1eef9]">
                <a
                  href={`/find-experts?category=PR&country=${encodeURIComponent(activePathway.country)}`}
                  className="flex-1 py-3.5 px-6 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:brightness-105 text-white font-bold text-sm rounded-full shadow-[0_8px_22px_-6px_rgba(67,15,122,0.45)] flex items-center justify-center gap-2 transition"
                >
                  <span>Consult {activePathway.country} PR Experts</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="/tools?tool=points"
                  className="py-3.5 px-6 bg-[#1b1233] hover:bg-slate-900 text-white font-bold text-sm rounded-full flex items-center justify-center gap-2 transition"
                >
                  <Calculator className="w-4 h-4" />
                  <span>Calculate Points / CRS</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#fdfcff] min-h-screen font-sans text-[#1b1233]">
      {/* Hero Banner matching Jobs / Tours layout */}
      <div className="max-w-7xl mx-auto px-4 pt-6 pb-8">
        <div className="relative w-full rounded-[34px] overflow-hidden flex flex-col items-center justify-center text-center px-6 py-16 md:py-20 min-h-[420px] shadow-2xl border border-[#430f7a]/15 bg-[#1b1233]">
          <div className="absolute inset-0 z-0">
            <img
              src="/images/hero_luxury_relocation.jpg"
              alt="Permanent Residency & Global Settlement"
              className="w-full h-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1b1233] via-[#1b1233]/75 to-[#430f7a]/45" />
          </div>

          <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-xs font-bold text-white/95 mb-5 backdrop-blur-sm">
              <span className="w-2 h-2 bg-[#00b070] rounded-full animate-pulse" />
              Milestone Escrow Protected · Verified MARA / RCIC / OISC Experts
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
              Permanent Residency &amp; Settlement Pathways.
            </h1>

            <p className="text-sm sm:text-base text-slate-200 max-w-2xl mb-8 font-medium leading-relaxed">
              Compare official skilled PR programs, Golden Visas, EU Blue Card routes, and direct settlement pathways across 60+ destinations.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="/find-experts?category=PR"
                className="px-6 py-3 rounded-full bg-gradient-to-r from-[#6b34b3] to-[#430f7a] hover:brightness-110 text-white font-bold text-sm shadow-lg flex items-center gap-2 transition"
              >
                <span>Find PR Consultants</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/tools?tool=points"
                className="px-6 py-3 rounded-full bg-white text-[#1b1233] hover:bg-[#f7f2fe] font-bold text-sm shadow-lg flex items-center gap-2 transition"
              >
                <Calculator className="w-4 h-4 text-[#581db5]" />
                <span>Check PR Points / CRS</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="max-w-7xl mx-auto px-4 pb-6">
        <div className="bg-white border border-[#430f7a]/12 rounded-[26px] p-4 sm:p-5 shadow-[0_12px_36px_-14px_rgba(67,15,122,0.12)] space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#675f80] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search PR programs (e.g. Express Entry, Golden Visa, EU Blue Card, 189)..."
                className="w-full h-11 pl-11 pr-4 rounded-2xl bg-[#faf8ff] border border-[#e3d9f5] text-sm font-semibold text-[#1b1233] outline-none focus:border-[#581db5] focus:bg-white transition"
              />
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                aria-label="Filter by country"
                className="h-11 px-4 rounded-2xl bg-[#faf8ff] border border-[#e3d9f5] text-sm font-bold text-[#1b1233] outline-none focus:border-[#581db5] cursor-pointer"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              {(selectedCategory !== "All Pathways" || selectedCountry !== "All Countries" || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("All Pathways");
                    setSelectedCountry("All Countries");
                    setSearchQuery("");
                  }}
                  className="h-11 px-4 rounded-2xl bg-[#f7f2fe] text-[#430f7a] font-bold text-xs hover:bg-[#eee3fc] cursor-pointer transition"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#430f7a] text-white shadow-sm"
                    : "bg-[#faf8ff] border border-[#eee3fc] text-[#4b4268] hover:border-[#dccaf7] hover:text-[#430f7a]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pathways Cards Grid */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-5 px-1">
          <p className="text-sm font-extrabold text-[#1b1233]">
            Showing <span className="text-[#581db5]">{filteredPathways.length}</span> Permanent Residency &amp; Settlement Programs
          </p>
          <a href="/compare-consultants" className="text-xs font-bold text-[#581db5] hover:underline flex items-center gap-1">
            <span>Compare PR Consultants</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {filteredPathways.length === 0 ? (
          <div className="bg-white border border-[#eee3fc] rounded-[28px] p-12 text-center shadow-sm">
            <Globe className="w-10 h-10 text-[#6b34b3] mx-auto mb-3 opacity-80" />
            <h3 className="text-lg font-extrabold text-[#1b1233] mb-1">No matching PR pathways found</h3>
            <p className="text-xs font-semibold text-[#675f80] mb-5">Try clearing filters or browsing all destinations.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All Pathways");
                setSelectedCountry("All Countries");
                setSearchQuery("");
              }}
              className="px-5 py-2.5 rounded-full bg-[#1b1233] text-white text-xs font-bold cursor-pointer"
            >
              Show All Pathways
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPathways.map((p) => (
              <article
                key={p.id}
                onClick={() => setActivePathway(p)}
                className="group bg-white border border-[#430f7a]/12 hover:border-[#581db5]/40 rounded-[26px] overflow-hidden shadow-[0_12px_32px_-16px_rgba(67,15,122,0.14)] hover:shadow-[0_22px_48px_-16px_rgba(67,15,122,0.24)] transition-all duration-200 flex flex-col cursor-pointer"
              >
                <div className="relative h-48 bg-[#1b1233] overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-95"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1b1233]/85 via-transparent to-black/20" />
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1.5 bg-white/95 text-[#1b1233] text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow">
                      <img
                        src={`https://flagcdn.com/w40/${p.countryCode}.png`}
                        alt={p.country}
                        className="w-4 h-2.5 object-cover rounded-[2px]"
                      />
                      <span>{p.country}</span>
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
                    <span className="text-[11px] font-bold bg-[#1b1233]/80 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/15">
                      {p.category}
                    </span>
                    <span className="text-[11px] font-extrabold text-[#e2f7ee] bg-[#008f5a]/90 px-2.5 py-1 rounded-full">
                      {p.processingTime}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <h2 className="text-lg font-extrabold text-[#1b1233] leading-snug group-hover:text-[#430f7a] transition">
                      {p.title}
                    </h2>
                    <p className="text-xs font-semibold text-[#581db5] bg-[#f7f2fe] px-3 py-1.5 rounded-xl border border-[#eee3fc] inline-block">
                      {p.requirement}
                    </p>
                    <p className="text-xs text-[#4b4268] font-medium leading-relaxed line-clamp-2">
                      {p.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#f1eef9] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#675f80] block">Gov Filing Fee</span>
                      <span className="text-sm font-extrabold text-[#1b1233]">{p.govFee}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1b1233] group-hover:bg-[#430f7a] text-white text-xs font-bold transition">
                      <span>View Pathway</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
