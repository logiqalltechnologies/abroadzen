import { useState, useEffect } from "react";
import {
  Globe, Award, Landmark, Users, Search, Sparkles, ChevronDown, ArrowRight, Calculator
} from "lucide-react";

function CustomSelect({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
}) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const close = () => setIsOpen(false);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [isOpen]);

  const activeOption = options.find((o) => o.value === value) || options[0];

  return (
    <div className="relative w-full text-left" onClick={(e) => e.stopPropagation()}>
      <label className="text-[9px] font-bold text-gray-400 tracking-widest mb-1.5 block uppercase select-none">{label}</label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#0c1a2e] outline-none text-left flex items-center justify-between shadow-xs cursor-pointer hover:border-slate-300 transition-colors h-[38px] select-none"
      >
        <span className="truncate">{activeOption ? activeOption.label : value}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-500 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>
      {isOpen && (
        <div className="absolute left-0 mt-1.5 w-full bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto z-50 font-sans py-1">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-black hover:text-white transition-colors block cursor-pointer"
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Toast({ message, visible, onClose }: { message: string; visible: boolean; onClose: () => void }) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onClose, 2600);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#0c1a2e] text-white px-6 py-3 rounded-full text-xs font-bold z-50 transition-all duration-300 shadow-2xl flex items-center gap-2 border border-purple-900/50 ${
        visible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95 pointer-events-none"
      }`}
    >
      <Sparkles className="w-4 h-4 text-[#00b070] animate-pulse" />
      {message}
    </div>
  );
}

export interface PRPathway {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  tabGroup: "skilled" | "golden" | "settlement";
  categoryLabel: string;
  badge?: string;
  badgeColor?: string;
  timelineShort: string;
  eligibilityShort: string;
  govFee: string;
  feeSortValue: number;
  timeSortMonths: number;
  popularityRank: number;
  requirementFull: string;
  residencyDuration: string;
  familyCoverage: string;
  image: string;
  description: string;
  includes: string[];
}

const prPathways: PRPathway[] = [
  {
    id: "ca-express-entry",
    name: "Canada Express Entry (FSW & CEC)",
    country: "Canada",
    countryCode: "ca",
    tabGroup: "skilled",
    categoryLabel: "Skilled Migration",
    badge: "POPULAR",
    badgeColor: "#f97316",
    timelineShort: "~6 Mos",
    eligibilityShort: "CRS 480+",
    govFee: "$1,525",
    feeSortValue: 1525,
    timeSortMonths: 6,
    popularityRank: 99,
    requirementFull: "CRS 480+ Score · IELTS / CELPIP CLB 7+",
    residencyDuration: "Permanent Residence (Citizenship in 3 yrs)",
    familyCoverage: "Spouse & Dependent Children",
    image: "/images/univ_toronto_night.png",
    description:
      "Canada's flagship points-based Permanent Residency pathway under Federal Skilled Worker (FSW), Canadian Experience Class (CEC), and Provincial Nominee Programs (+600 CRS boost).",
    includes: [
      "No mandatory job offer for FSW",
      "ECA & CRS Profile Optimization",
      "Provincial Nominee (+600 pts) Option",
      "Universal Healthcare & Free Schooling",
      "Spouse Open Work Rights",
      "Milestone Escrow Protected Filing"
    ]
  },
  {
    id: "au-gsm-189-190",
    name: "Australia Skilled PR (189 / 190 / 491)",
    country: "Australia",
    countryCode: "au",
    tabGroup: "skilled",
    categoryLabel: "Skilled Migration",
    badge: "HIGH DEMAND",
    badgeColor: "#00b070",
    timelineShort: "7–11 Mos",
    eligibilityShort: "65+ Pts",
    govFee: "AUD 4,770",
    feeSortValue: 3100,
    timeSortMonths: 9,
    popularityRank: 95,
    requirementFull: "65+ SkillSelect Points · Age under 45",
    residencyDuration: "Permanent Residence (Medicare Included)",
    familyCoverage: "Spouse & Dependents",
    image: "/images/univ_melb_night.png",
    description:
      "General Skilled Migration permanent and state-nominated pathways for IT specialists, engineers, nurses, and skilled professionals assessed via ACS, VETASSESS, and Engineers Australia.",
    includes: [
      "Skills Assessment Preparation",
      "State Nomination (+5 to +15 Pts)",
      "SkillSelect EOI Submission",
      "Medicare Public Health Access",
      "Pathway to Australian Citizenship",
      "Licensed MARA Agent Review"
    ]
  },
  {
    id: "ae-golden-visa",
    name: "UAE 10-Year Golden Residency Visa",
    country: "UAE",
    countryCode: "ae",
    tabGroup: "golden",
    categoryLabel: "Golden Visa",
    badge: "FASTEST",
    badgeColor: "#10b981",
    timelineShort: "2–4 Wks",
    eligibilityShort: "Investor/Pro",
    govFee: "AED 4,800",
    feeSortValue: 1300,
    timeSortMonths: 1,
    popularityRank: 97,
    requirementFull: "AED 2M Property / Deposit or Specialist Salary",
    residencyDuration: "10 Years Renewable Residency",
    familyCoverage: "Spouse, Children & Parents",
    image: "/images/offers/dubai_special.jpg",
    description:
      "Self-sponsored 10-year residency in Dubai and Abu Dhabi for real estate investors, startup founders, doctors, engineers, and senior executives with zero personal income tax.",
    includes: [
      "100% Business & Asset Ownership",
      "Zero Personal Income Tax",
      "Direct PR Pathway (Self-Petition)",
      "Stay Abroad >6 Months Freely",
      "Emirates ID & Medical Concierge",
      "3-Generation Family Residency"
    ]
  },
  {
    id: "de-settlement-blue-card",
    name: "Germany PR & EU Blue Card Route",
    country: "Germany",
    countryCode: "de",
    tabGroup: "settlement",
    categoryLabel: "Work-to-PR",
    badge: "NO LOTTERY",
    badgeColor: "#430f7a",
    timelineShort: "21–27 Mos",
    eligibilityShort: "Blue Card",
    govFee: "€113",
    feeSortValue: 125,
    timeSortMonths: 21,
    popularityRank: 93,
    requirementFull: "Recognized Degree + Job Offer (B1 = 21 mos PR)",
    residencyDuration: "Unlimited Settlement (Niederlassungserlaubnis)",
    familyCoverage: "Spouse Work Rights & Children",
    image: "/images/gatebridge_munich_luxury.jpg",
    description:
      "Fastest European Union permanent settlement route for tech, engineering, and healthcare degree holders working on an EU Blue Card with German B1 qualification.",
    includes: [
      "Permanent Residency in 21 Months (B1)",
      "Anabin Qualification Verification",
      "No Quota / Lottery Caps",
      "Full 29-Country Schengen Travel",
      "Spouse Immediate Work Permit",
      "Free Public University Education"
    ]
  },
  {
    id: "uk-ilr-settlement",
    name: "UK Indefinite Leave to Remain (ILR)",
    country: "UK",
    countryCode: "gb",
    tabGroup: "settlement",
    categoryLabel: "Work-to-PR",
    badge: "PRIORITY",
    badgeColor: "#6366f1",
    timelineShort: "8W–6 Mos",
    eligibilityShort: "5 Yr Route",
    govFee: "£2,885",
    feeSortValue: 3650,
    timeSortMonths: 4,
    popularityRank: 91,
    requirementFull: "5 Yrs Skilled Worker / 3 Yrs Global Talent",
    residencyDuration: "Permanent Settlement (Citizenship in 1 yr)",
    familyCoverage: "Partner & Children",
    image: "/images/univ_ucl_night.png",
    description:
      "Indefinite Leave to Remain (permanent settlement) for Skilled Worker, Global Talent, and Health & Care visa holders completing qualifying continuous residence in the UK.",
    includes: [
      "Free from Visa Expiry Restrictions",
      "Full NHS & Public Education Access",
      "Absence Log & Continuous Audit",
      "Life in the UK Test Prep Support",
      "British Citizenship in 12 Months",
      "OISC Regulated Counsel Support"
    ]
  },
  {
    id: "pt-golden-d7-residency",
    name: "Portugal D7 & Golden EU Residency",
    country: "Portugal",
    countryCode: "pt",
    tabGroup: "golden",
    categoryLabel: "Golden Visa",
    badge: "EU CITIZENSHIP",
    badgeColor: "#0284c7",
    timelineShort: "4–8 Mos",
    eligibilityShort: "D7 / Fund",
    govFee: "€532+",
    feeSortValue: 600,
    timeSortMonths: 6,
    popularityRank: 90,
    requirementFull: "Passive Income (D7) or Regulated Fund",
    residencyDuration: "5-Year Path to Portuguese EU Passport",
    familyCoverage: "Spouse & Dependent Parents",
    image: "/images/hero_luxury_relocation.jpg",
    description:
      "Clear 5-year path to European Union residency and citizenship through passive income (D7), remote work (D8), or regulated investment fund allocation with low stay obligations.",
    includes: [
      "Portuguese NIF & Bank Setup",
      "Visa-Free Schengen Zone Mobility",
      "EU Citizenship Eligible After 5 Yrs",
      "Dual Citizenship Allowed",
      "Consulate & AIMA Biometric Filing",
      "End-to-End Escrow Milestones"
    ]
  },
  {
    id: "gr-golden-visa",
    name: "Greece Schengen Golden Visa",
    country: "Greece",
    countryCode: "gr",
    tabGroup: "golden",
    categoryLabel: "Golden Visa",
    badge: "ZERO STAY",
    badgeColor: "#0d9488",
    timelineShort: "2–4 Mos",
    eligibilityShort: "€400k–€800k (€250k Conversions)",
    govFee: "€2,000",
    feeSortValue: 2200,
    timeSortMonths: 3,
    popularityRank: 88,
    requirementFull: "EUR €400,000–€800,000 Standard Real Estate (€250,000 only for commercial-to-residential conversions or listed buildings)",
    residencyDuration: "5-Year Renewable Schengen PR",
    familyCoverage: "Spouse, Children & Parents",
    image: "/images/greece.jpg",
    description:
      "Immediate 5-year renewable permanent residence cards across the Schengen Area via qualifying Greek real estate investment with zero minimum annual stay requirements.",
    includes: [
      "No Minimum Stay Requirement",
      "Immediate Schengen Visa-Free Travel",
      "Covers 3 Generations of Family",
      "Greek AFM & Legal Due Diligence",
      "Remote Power-of-Attorney Filing",
      "Rental Yield Potential"
    ]
  },
  {
    id: "nz-smc-resident",
    name: "New Zealand Skilled Migrant PR",
    country: "New Zealand",
    countryCode: "nz",
    tabGroup: "skilled",
    categoryLabel: "Skilled Migration",
    badge: "6-PT SYSTEM",
    badgeColor: "#f59e0b",
    timelineShort: "4–6 Mos",
    eligibilityShort: "6 Points",
    govFee: "NZD 6,450",
    feeSortValue: 3800,
    timeSortMonths: 5,
    popularityRank: 87,
    requirementFull: "6 Skilled Points + Accredited NZ Job Offer",
    residencyDuration: "Resident Visa (Permanent in 2 yrs)",
    familyCoverage: "Partner & Children",
    image: "/images/hero_landmarks_skyline.jpg",
    description:
      "New Zealand's simplified 6-point Skilled Migrant Category granting fast residency approval for qualified professionals with an accredited New Zealand employer offer.",
    includes: [
      "Transparent 6-Point Qualification",
      "NZQA & Occupational Registration",
      "Partner Open Work Visa Included",
      "Children Eligible for Domestic Tuition",
      "Fast 4–6 Month Priority Queue",
      "Milestone Escrow Protection"
    ]
  },
  {
    id: "ca-family-spousal",
    name: "Canada & UK Family & Spouse PR",
    country: "Canada",
    countryCode: "ca",
    tabGroup: "settlement",
    categoryLabel: "Family Settlement",
    badge: "FAMILY ROUTE",
    badgeColor: "#e11d48",
    timelineShort: "8–12 Mos",
    eligibilityShort: "Sponsor PR",
    govFee: "$1,205",
    feeSortValue: 1205,
    timeSortMonths: 10,
    popularityRank: 86,
    requirementFull: "Citizen / PR Sponsor Relationship Proof",
    residencyDuration: "Full Permanent Residence / Spouse Visa",
    familyCoverage: "Spouse, Partner & Parents",
    image: "/images/law_office.png",
    description:
      "Dedicated family reunification filings for spouses, common-law partners, dependent children, and parents seeking permanent settlement in Canada, UK, and Australia.",
    includes: [
      "Complete Relationship Dossier Vetting",
      "Financial Undertaking Calculation",
      "Spousal Open Work Permit Filing",
      "Complex Refusal & Appeal Support",
      "Biometrics & Medical Coordination",
      "Stage-Wise Escrow Payments"
    ]
  }
];

const HERO_THEMES: Record<string, {
  title: string;
  image: string;
  col1Label: string; col1Val: string;
  col2Label: string; col2Val: string;
  col3Label: string; col3Val: string;
}> = {
  all: {
    title: "Global PR. Residency Sorted.",
    image: "/images/hero_luxury_relocation.jpg",
    col1Label: "PATHWAYS", col1Val: "60+ COUNTRIES",
    col2Label: "PURPOSE", col2Val: "PERMANENT PR",
    col3Label: "EXPERTS", col3Val: "LICENSED MARA/RCIC"
  },
  skilled: {
    title: "Skilled PR. Points Optimized.",
    image: "/images/univ_toronto_night.png",
    col1Label: "SYSTEM", col1Val: "EXPRESS ENTRY/GSM",
    col2Label: "PURPOSE", col2Val: "SKILLED PR",
    col3Label: "ESCROW", col3Val: "100% PROTECTED"
  },
  golden: {
    title: "Golden Visas. Global Mobility.",
    image: "/images/offers/dubai_special.jpg",
    col1Label: "TERM", col1Val: "5–10 YRS RENEWABLE",
    col2Label: "PURPOSE", col2Val: "INVESTOR PR",
    col3Label: "FAMILY", col3Val: "INCLUDED"
  },
  settlement: {
    title: "Work-to-PR. Future Secured.",
    image: "/images/gatebridge_munich_luxury.jpg",
    col1Label: "ROUTE", col1Val: "BLUE CARD / ILR",
    col2Label: "PURPOSE", col2Val: "SETTLEMENT",
    col3Label: "COUNSEL", col3Val: "VERIFIED FIRMS"
  }
};

export function PRResidencyPortal() {
  const [activeTab, setActiveTab] = useState<"all" | "skilled" | "golden" | "settlement">("all");
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [selectedFocus, setSelectedFocus] = useState("All");
  const [sortBy, setSortBy] = useState("popular");
  const [selectedPathway, setSelectedPathway] = useState<PRPathway | null>(null);

  const [toastMsg, setToastMsg] = useState("");
  const [isToastVisible, setIsToastVisible] = useState(false);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setIsToastVisible(true);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const c = sp.get("country") || sp.get("destination");
    const t = sp.get("tab") || sp.get("category");
    if (c) {
      const matched = ["Canada", "Australia", "Germany", "UK", "UAE", "Portugal", "Greece", "New Zealand"].find(
        (x) => x.toLowerCase() === c.toLowerCase()
      );
      if (matched) setSelectedCountry(matched);
    }
    if (t) {
      const lower = t.toLowerCase();
      if (lower.includes("golden") || lower.includes("invest")) setActiveTab("golden");
      else if (lower.includes("skill")) setActiveTab("skilled");
      else if (lower.includes("settle") || lower.includes("work") || lower.includes("family")) setActiveTab("settlement");
    }
  }, []);

  const filteredPathways = prPathways.filter((p) => {
    if (activeTab !== "all" && p.tabGroup !== activeTab) return false;
    if (selectedCountry !== "All" && p.country !== selectedCountry) return false;
    if (selectedFocus !== "All") {
      if (selectedFocus === "Skilled" && p.tabGroup !== "skilled") return false;
      if (selectedFocus === "Golden" && p.tabGroup !== "golden") return false;
      if (selectedFocus === "Settlement" && p.tabGroup !== "settlement") return false;
    }
    return true;
  });

  const sortedPathways = [...filteredPathways].sort((a, b) => {
    if (sortBy === "fastest") return a.timeSortMonths - b.timeSortMonths;
    if (sortBy === "fee-low") return a.feeSortValue - b.feeSortValue;
    return b.popularityRank - a.popularityRank;
  });

  const hero = HERO_THEMES[activeTab] || HERO_THEMES.all;

  return (
    <div className="bg-white min-h-screen">
      <Toast message={toastMsg} visible={isToastVisible} onClose={() => setIsToastVisible(false)} />

      {/* Dynamic Hero Section — Identical Spacing, Height, Font & Filter Box as Tours */}
      <div className="max-w-7xl mx-auto px-4 pt-8 pb-10">
        {/* Banner Container */}
        <div
          className="relative w-full rounded-[40px] overflow-hidden flex flex-col items-center justify-center text-center px-6 py-20 min-h-[540px] md:min-h-[600px] shadow-2xl border border-white/10"
          style={{ background: "#0C1A2E" }}
        >
          {/* Background Image */}
          <div className="absolute inset-0 z-0">
            <img
              src={hero.image}
              alt={hero.title}
              className="w-full h-full object-cover brightness-[0.8] contrast-[1.05]"
            />
            <div className="absolute inset-0 bg-black/40" />
          </div>

          {/* Banner Content */}
          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
            <h1 className="font-plus-jakarta text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-tight tracking-tight mb-2 drop-shadow-md">
              {hero.title}
            </h1>

            {/* 3-Column Metadata Row */}
            <div className="grid grid-cols-3 gap-8 md:gap-16 text-center mb-10 w-full max-w-lg">
              <div>
                <span className="text-[9px] text-gray-300 font-bold uppercase tracking-wider block mb-1">{hero.col1Label}</span>
                <span className="text-[11px] text-white font-extrabold tracking-wide uppercase block">{hero.col1Val}</span>
              </div>
              <div>
                <span className="text-[9px] text-gray-300 font-bold uppercase tracking-wider block mb-1">{hero.col2Label}</span>
                <span className="text-[11px] text-white font-extrabold tracking-wide uppercase block">{hero.col2Val}</span>
              </div>
              <div>
                <span className="text-[9px] text-gray-300 font-bold uppercase tracking-wider block mb-1">{hero.col3Label}</span>
                <span className="text-[11px] text-white font-extrabold tracking-wide uppercase block">{hero.col3Val}</span>
              </div>
            </div>

            {/* White Pill CTA Button */}
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("pr-search-filter-bar");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm px-8 py-3.5 rounded-full transition-all duration-300 transform hover:scale-[1.02] shadow-xl tracking-wider active:scale-[0.98] select-none cursor-pointer"
            >
              Start PR Assessment
            </button>
          </div>
        </div>

        {/* Neat Search/Filter Bar Below Banner */}
        <div
          id="pr-search-filter-bar"
          className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-md p-4 max-w-4xl mx-auto flex flex-col md:flex-row gap-4 items-center"
        >
          <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CustomSelect
              label="Target Country"
              value={selectedCountry}
              onChange={setSelectedCountry}
              options={[
                { value: "All", label: "All Destinations" },
                { value: "Canada", label: "🇨🇦 Canada" },
                { value: "Australia", label: "🇦🇺 Australia" },
                { value: "Germany", label: "🇩🇪 Germany" },
                { value: "UK", label: "🇬🇧 United Kingdom" },
                { value: "UAE", label: "🇦🇪 UAE (Dubai)" },
                { value: "Portugal", label: "🇵🇹 Portugal" },
                { value: "Greece", label: "🇬🇷 Greece" },
                { value: "New Zealand", label: "🇳🇿 New Zealand" }
              ]}
            />
            <CustomSelect
              label="Pathway Type"
              value={selectedFocus}
              onChange={setSelectedFocus}
              options={[
                { value: "All", label: "All PR Pathways" },
                { value: "Skilled", label: "Skilled Migration (CRS / Points)" },
                { value: "Golden", label: "Golden Visa & Investor" },
                { value: "Settlement", label: "Work-to-PR & Family Settlement" }
              ]}
            />
          </div>
          <button
            type="button"
            onClick={() => triggerToast("🛂 Filtering Permanent Residency pathways...")}
            className="w-full md:w-auto bg-gradient-to-r from-[#370c63] to-[#130c3a] hover:from-[#4a1285] hover:to-[#1a104f] text-white font-extrabold px-8 py-3.5 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-[0_6px_16px_-4px_rgba(55,12,99,0.45)] active:scale-95 self-end shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" /> Search PR Programs
          </button>
        </div>
      </div>

      {/* Category Navigation Bar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-[72px] z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 flex justify-between items-center overflow-x-auto h-14 scrollbar-none">
          <div className="flex gap-2 shrink-0 py-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab("all");
                setSortBy("popular");
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-300 cursor-pointer ${
                activeTab === "all"
                  ? "bg-[#FAF5FC] text-[#430f7a] border border-[#dccaf7] shadow-xs"
                  : "text-slate-600 hover:text-[#430f7a] hover:bg-slate-50 border border-transparent"
              }`}
            >
              <Globe className="w-4 h-4 shrink-0 text-[#00b070]" />
              All PR Pathways
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("skilled");
                setSortBy("popular");
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-300 cursor-pointer ${
                activeTab === "skilled"
                  ? "bg-[#FAF5FC] text-[#430f7a] border border-[#dccaf7] shadow-xs"
                  : "text-slate-600 hover:text-[#430f7a] hover:bg-slate-50 border border-transparent"
              }`}
            >
              <Award className="w-4 h-4 shrink-0 text-amber-500" />
              Skilled Migration
              <span className="bg-[#00b070] text-white text-[9px] px-1.5 py-0.5 rounded-full font-black">POPULAR</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("golden");
                setSortBy("popular");
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-300 cursor-pointer ${
                activeTab === "golden"
                  ? "bg-[#FAF5FC] text-[#430f7a] border border-[#dccaf7] shadow-xs"
                  : "text-slate-600 hover:text-[#430f7a] hover:bg-slate-50 border border-transparent"
              }`}
            >
              <Landmark className="w-4 h-4 shrink-0 text-sky-500" />
              Golden Visas
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("settlement");
                setSortBy("popular");
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all duration-300 cursor-pointer ${
                activeTab === "settlement"
                  ? "bg-[#FAF5FC] text-[#430f7a] border border-[#dccaf7] shadow-xs"
                  : "text-slate-600 hover:text-[#430f7a] hover:bg-slate-50 border border-transparent"
              }`}
            >
              <Users className="w-4 h-4 shrink-0 text-rose-500" />
              Work-to-PR &amp; Family
            </button>
          </div>
        </div>
      </div>

      {/* Filter Category Chips Row */}
      <div className="max-w-6xl mx-auto px-4 mt-8">
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            type="button"
            onClick={() => setSelectedCountry("All")}
            className={`px-4 py-2 rounded-full text-xs transition-all duration-250 cursor-pointer ${
              selectedCountry === "All"
                ? "bg-[#430f7a] text-white font-extrabold shadow-sm border border-[#430f7a]"
                : "bg-white text-slate-700 font-bold border border-slate-200 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            All Destinations
          </button>
          {["Canada", "Australia", "Germany", "UK", "UAE", "Portugal", "Greece", "New Zealand"].map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setSelectedCountry(c)}
              className={`px-4 py-2 rounded-full text-xs transition-all duration-250 cursor-pointer ${
                selectedCountry === c
                  ? "bg-[#430f7a] text-white font-extrabold shadow-sm border border-[#430f7a]"
                  : "bg-white text-slate-700 font-bold border border-slate-200 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid — Exact 450px Dark Cinematic Cards matching ToursPortal */}
      <div className="max-w-6xl mx-auto px-4 pb-24">
        <div className="flex justify-between items-center mb-6">
          <p className="text-xs font-medium text-slate-400 tracking-widest">
            {sortedPathways.length} program{sortedPathways.length !== 1 ? "s" : ""} available
          </p>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-gray-400 tracking-widest">Sort By</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl py-1.5 pl-3 pr-8 text-xs font-bold text-navy outline-none appearance-none cursor-pointer shadow-sm"
            >
              <option value="popular">Most Popular</option>
              <option value="fastest">Fastest Timeline</option>
              <option value="fee-low">Lowest Gov Fee</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sortedPathways.map((pathway) => (
            <div
              key={pathway.id}
              onClick={() => setSelectedPathway(pathway)}
              className="group relative h-[450px] w-full rounded-[26px] overflow-hidden text-left bg-slate-900 border border-slate-200/90 hover:border-emerald-500/40 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer"
            >
              {/* Background Image Container */}
              <div className="absolute inset-0 z-0">
                <img
                  src={pathway.image}
                  alt={pathway.name}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
              </div>

              {/* Top-right badge */}
              {pathway.badge && (
                <div
                  className="absolute top-4 right-4 text-white text-[9px] font-black px-2.5 py-1 rounded-full tracking-widest shadow-md uppercase"
                  style={{ background: pathway.badgeColor || "#430f7a" }}
                >
                  {pathway.badge}
                </div>
              )}

              {/* Content Container */}
              <div className="absolute inset-0 z-10 flex flex-col justify-end p-6">
                {/* Circular Flag Container */}
                <div className="flex justify-center mb-4">
                  <div className="w-11 h-11 bg-white/10 backdrop-blur-md rounded-full border border-white/20 flex items-center justify-center overflow-hidden shadow-xl transform transition-transform duration-300 group-hover:scale-110">
                    <img
                      src={`https://flagcdn.com/w320/${pathway.countryCode.toLowerCase()}.png`}
                      alt={pathway.country}
                      className="w-full h-full object-cover scale-[1.3] transform"
                    />
                  </div>
                </div>

                {/* Pathway Title */}
                <h3 className="font-plus-jakarta text-lg sm:text-[19px] font-extrabold text-white text-center tracking-tight mb-4 leading-snug drop-shadow-md group-hover:text-emerald-300 transition-colors">
                  {pathway.name}
                </h3>

                {/* 3-Column Bottom Info Table Grid */}
                <div className="grid grid-cols-3 gap-2 text-center bg-black/40 backdrop-blur-md rounded-2xl py-2.5 px-2 border border-white/15">
                  <div>
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider block mb-0.5">TIMELINE</span>
                    <span className="text-[12px] text-white font-extrabold tracking-wide">{pathway.timelineShort}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider block mb-0.5">CRITERIA</span>
                    <span className="text-[12px] text-amber-300 font-extrabold tracking-wide truncate block">{pathway.eligibilityShort}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider block mb-0.5">GOV FEE</span>
                    <span className="text-[13px] text-emerald-400 font-black tracking-wide">{pathway.govFee}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Escrow Banner — matching ToursPortal Cruises Banner Box */}
        <div className="bg-slate-50 border border-slate-150 rounded-3xl p-5 flex gap-4 items-start shadow-sm mt-10">
          <div className="text-3xl shrink-0">🛡️</div>
          <div>
            <h4 className="font-sans font-bold text-navy text-xs sm:text-sm mb-1">100% Milestone Escrow Protection on PR Filings</h4>
            <p className="text-[11px] sm:text-xs text-gray-500 leading-relaxed font-medium">
              Permanent Residency applications involve multiple stages — credential assessment, language filing, and final PR submission. With AbroadZen Milestone Escrow, consultation payments unlock stage by stage only as agreed milestones are verified.
            </p>
          </div>
        </div>
      </div>

      {/* PR Pathway Detail Modal — Identical Box & Spacing to ToursPortal Modal */}
      {selectedPathway && (
        <div
          className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto font-sans cursor-pointer"
          onClick={() => setSelectedPathway(null)}
        >
          <div
            className="bg-white rounded-[28px] max-w-2xl w-full p-4 sm:p-6 relative shadow-[0_28px_70px_-15px_rgba(15,23,42,0.45)] border border-[rgba(67,15,122,0.14)] my-auto max-h-[92vh] overflow-y-auto flex flex-col cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedPathway(null)}
              aria-label="Close modal"
              className="absolute top-6 right-6 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#1b1233] font-bold flex items-center justify-center transition-all z-20 outline-none shadow-lg border border-black/5 cursor-pointer hover:scale-105"
            >
              ✕
            </button>

            {/* Banner Image Container */}
            <div className="relative rounded-2xl overflow-hidden mb-5 border border-[rgba(67,15,122,0.12)] shadow-md bg-[#0b041c] w-full h-[220px] sm:h-[290px] shrink-0">
              <img
                src={selectedPathway.image}
                alt={selectedPathway.name}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b041c]/80 via-[#0b041c]/15 to-transparent pointer-events-none" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
                <span className="text-[10.5px] font-black text-white bg-white/20 backdrop-blur-md border border-white/30 px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  {selectedPathway.country} · {selectedPathway.categoryLabel}
                </span>
                <span className="text-[11px] font-bold text-white/95 bg-black/45 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">
                  Timeline: {selectedPathway.timelineShort}
                </span>
              </div>
            </div>

            <div className="text-left space-y-4">
              <div>
                <h2 className="font-sans font-black text-xl sm:text-2xl text-[#1b1233] tracking-tight leading-snug">
                  {selectedPathway.name}
                </h2>
                <p className="text-xs sm:text-[13px] text-[#64748b] font-medium mt-1.5 leading-relaxed">
                  {selectedPathway.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-[#faf8fd] p-4 rounded-2xl border border-[rgba(67,15,122,0.10)]">
                <div>
                  <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Government Filing Fee</span>
                  <span className="font-sans font-black text-base sm:text-lg text-[#0c1a2e]">{selectedPathway.govFee}</span>
                  <span className="text-[10px] text-slate-400 font-bold block">{selectedPathway.familyCoverage}</span>
                </div>
                <div>
                  <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Minimum Eligibility</span>
                  <span className="font-sans font-extrabold text-sm sm:text-base text-emerald-600">{selectedPathway.eligibilityShort}</span>
                  <span className="text-[10px] text-slate-500 font-bold block">{selectedPathway.requirementFull}</span>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-extrabold text-[#0c1a2e] uppercase tracking-wider mb-2">
                  Program Highlights &amp; Filing Inclusions:
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-semibold text-slate-700">
                  {selectedPathway.includes.map((inc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold shrink-0 mt-0.5">✓</span>
                      <span className="leading-snug">{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-3 items-center justify-between">
                <div className="text-xs font-bold text-slate-600 text-center sm:text-left">
                  Status: <span className="text-black">{selectedPathway.residencyDuration}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                  <a
                    href="/tools?tool=points"
                    className="bg-[#1b1233] hover:bg-slate-900 text-white font-bold text-xs px-4 py-3 rounded-full flex items-center justify-center gap-1.5 transition"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>Points Calc</span>
                  </a>
                  <a
                    href={`/find-experts?category=PR&country=${encodeURIComponent(selectedPathway.country)}`}
                    className="bg-gradient-to-r from-[#370c63] to-[#130c3a] hover:from-[#4a1285] hover:to-[#1a104f] text-white font-extrabold text-xs px-6 py-3 rounded-full flex items-center justify-center gap-2 shadow-[0_6px_20px_rgba(55,12,99,0.45)] transition-all outline-none active:scale-95 shrink-0"
                  >
                    <span>Consult {selectedPathway.country} PR Experts</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
