import { useState, useEffect, useCallback, useRef } from "react";
import { 
  Star, MapPin, ChevronDown, List, Map as MapIcon, CheckCircle, Search, 
  Filter, X, Loader2, Users, Sparkles, ArrowRight, ArrowLeft, CheckCircle2, 
  Globe, Building2, GraduationCap, Briefcase, Flag, MessageSquare, CreditCard, 
  Lock, Scale, Shield, Award, Compass, ExternalLink, Clock, Check
} from "lucide-react";
import { useAuth } from "../providers/auth-provider";
import { ExpertProfileModal } from "./ExpertProfileModal";
import { RequestQuoteModal } from "./RequestQuoteModal";
import { ReviewRatingModal } from "./ReviewRatingModal";
import { DisputeReportModal } from "./DisputeReportModal";
import { PaymentCheckoutModal } from "./PaymentCheckoutModal";
import { getConsultationPricingBreakdown } from "../../lib/pricing";
import { resolveExpertSpecialities } from "../../lib/specialities";
import { getExpertSlug, isValidExpertPhoto } from "../../lib/expertSlug";
import { getCountryCodeByName } from "../../data/countries";
import { CompareBar } from "../compare/CompareBar";

const categoryFilters = [
  { id: "All", label: "All Categories", icon: Sparkles },
  { id: "Work Permit", label: "Work & Employment", icon: Briefcase },
  { id: "Student Visa", label: "Study & University", icon: GraduationCap },
  { id: "PR", label: "Permanent Residency (PR)", icon: Award },
  { id: "Visit", label: "Tourist & Visitor", icon: Compass },
  { id: "Visa Appeals", label: "Appeals & Refusals", icon: Scale },
  { id: "Digital Nomad", label: "Remote & Nomad", icon: Globe }
];

const countryFilters = ["All", "Greece", "Schengen Countries", "Canada", "USA", "UK", "Australia", "Germany", "Europe", "UAE", "Singapore", "New Zealand", "Ireland"];

export const SCHENGEN_DESTINATIONS = [
  'greece', 'germany', 'france', 'italy', 'spain', 'switzerland', 'netherlands',
  'poland', 'portugal', 'austria', 'belgium', 'czech republic', 'czechia', 'denmark',
  'finland', 'sweden', 'norway', 'hungary', 'croatia', 'estonia', 'latvia',
  'lithuania', 'luxembourg', 'malta', 'slovakia', 'slovenia', 'iceland', 'schengen', 'europe', 'eu'
];

export function isCountryMatched(expertCountries: any, targetCountry: string): boolean {
  if (!targetCountry || targetCountry === "All") return true;
  const tLower = targetCountry.toLowerCase().trim();
  const cList = (Array.isArray(expertCountries) ? expertCountries : [expertCountries || ''])
    .map(c => String(c).toLowerCase().trim())
    .filter(Boolean);

  if (cList.length === 0) return true;
  if (cList.some(c => c.includes('worldwide') || c.includes('global') || c === 'all')) return true;

  const isTargetSchengen = SCHENGEN_DESTINATIONS.some(sc => tLower.includes(sc) || sc.includes(tLower));

  for (const c of cList) {
    if (c.includes(tLower) || tLower.includes(c)) return true;

    // Aliases
    if ((tLower.includes('uk') || tLower.includes('united kingdom') || tLower.includes('britain')) && (c.includes('uk') || c.includes('united kingdom'))) return true;
    if ((tLower.includes('usa') || tLower.includes('united states') || tLower.includes('america')) && (c.includes('usa') || c.includes('united states'))) return true;
    if ((tLower.includes('uae') || tLower.includes('united arab emirates') || tLower.includes('dubai') || tLower.includes('emirates')) && (c.includes('uae') || c.includes('united arab emirates') || c.includes('dubai') || c.includes('emirates'))) return true;

    // Schengen & European matching
    if (isTargetSchengen) {
      if (c.includes('schengen') || c.includes('europe') || c.includes('eu')) return true;
      if (SCHENGEN_DESTINATIONS.some(sc => c.includes(sc))) return true;
    }
    if ((tLower.includes('schengen') || tLower.includes('europe')) && SCHENGEN_DESTINATIONS.some(sc => c.includes(sc))) return true;
  }

  return false;
}

function parseListField(val: any): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.map(x => String(x || '').trim()).filter(Boolean);
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map(x => String(x || '').trim()).filter(Boolean);
    } catch {}
    return trimmed
      .replace(/^\{|\}$/g, '')
      .split(',')
      .map(x => x.replace(/^["'\s]+|["'\s]+$/g, '').trim())
      .filter(Boolean);
  }
  return [];
}

export const QUERY_SYNONYM_MAP: Record<string, string[]> = {
  tourist: ['tourist', 'tourism', 'tour', 'visitor', 'visit', 'travel', 'holiday', 'vacation', 'sightseeing', 'schengen', 'b-2', 'b2', 'super visa'],
  tourism: ['tourist', 'tourism', 'tour', 'visitor', 'travel'],
  tour: ['tour', 'tourist', 'travel', 'cricket tour', 'sports tour'],
  visitor: ['visitor', 'visit', 'tourist', 'tourism', 'travel', 'holiday', 'super visa'],
  visit: ['visit', 'visitor', 'tourist', 'tourism', 'travel'],
  travel: ['travel', 'tourist', 'tourism', 'visitor', 'visit', 'tour', 'mobility'],
  holiday: ['holiday', 'vacation', 'tourist', 'visitor', 'travel'],
  vacation: ['vacation', 'holiday', 'tourist', 'visitor', 'travel'],
  sports: ['sports', 'cricket', 'athlete', 'tournament', 'sports visa', 'athlete permits'],
  cricket: ['cricket', 'sports', 'cricket tour', 'athlete', 'tour'],
  work: ['work', 'job', 'employment', 'permit', 'lmia', 'skilled worker', 'blue card', 'h-1b', 'h1b', 'career', 'sol', 'sponsorship'],
  job: ['job', 'work', 'employment', 'permit', 'lmia', 'recruitment', 'blue card'],
  permit: ['permit', 'work permit', 'study permit', 'pgwp', 'resident permit'],
  study: ['study', 'student', 'university', 'college', 'admission', 'sop', 'course', 'education', 'academic', 'gic', 'ielts'],
  student: ['student', 'study', 'university', 'college', 'admission', 'sop'],
  pr: ['pr', 'permanent residency', 'express entry', 'pnp', 'green card', 'citizenship', 'settlement', 'immigration'],
  residency: ['residency', 'pr', 'permanent residency', 'citizenship', 'express entry'],
  citizenship: ['citizenship', 'passport', 'golden visa', 'naturalization', 'pr'],
  greece: ['greece', 'greek', 'schengen', 'europe', 'athens'],
  schengen: ['schengen', 'europe', 'greece', 'germany', 'france', 'italy', 'spain', 'switzerland', 'netherlands'],
  europe: ['europe', 'schengen', 'greece', 'germany', 'france', 'italy', 'poland', 'croatia']
};

export function isTextMatchingQuery(text: string, query: string): boolean {
  if (!query || !query.trim()) return true;
  const lowerText = text.toLowerCase();
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);

  return words.every(word => {
    if (lowerText.includes(word)) return true;

    const synonyms = QUERY_SYNONYM_MAP[word];
    if (synonyms && synonyms.some(s => lowerText.includes(s))) return true;

    for (const [key, synList] of Object.entries(QUERY_SYNONYM_MAP)) {
      if (key.includes(word) || word.includes(key)) {
        if (lowerText.includes(key) || synList.some(s => lowerText.includes(s))) {
          return true;
        }
      }
    }

    return false;
  });
}
const cityFilters = ["All Cities", "Hyderabad", "Mumbai", "Delhi", "Bangalore", "Chennai", "Remote"];
const ratingFilters = ["Any", "4★+", "4.5★+", "Top Rated"];
const availFilters = ["Anytime", "Today", "This Week", "Emergency 24/7"];
const typeFilters = ["All", "Freelancer", "Registered Agency"];
const modeFilters = ["All", "Online", "Offline"];

const EXPERT_AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #064e3b, #00b070)",
  "linear-gradient(135deg, #1e1b4b, #430f7a)",
  "linear-gradient(135deg, #0f172a, #008f5a)",
  "linear-gradient(135deg, #430f7a, #6b34b3)",
];

const getInitials = (nameStr: string) => {
  if (!nameStr) return "EX";
  const parts = nameStr.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
};

export function FindExpertsPortal() {
    const [viewMode, setViewMode] = useState<"list" | "map">("list");
    const [experts, setExperts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [syncingDb, setSyncingDb] = useState(false);
    const [fetchError, setFetchError] = useState("");
    const [category, setCategory] = useState("All");
    const [city, setCity] = useState("All Cities");
    const [rating, setRating] = useState("Any");
    const [avail, setAvail] = useState("Anytime");
    const [sortBy, setSortBy] = useState("recommended");
    const [searchText, setSearchText] = useState("");
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState("All");
    const [appliedFrom, setAppliedFrom] = useState("");
    const [appliedPurpose, setAppliedPurpose] = useState("");
    const [appliedExpertType, setAppliedExpertType] = useState("");
    const [appliedSituation, setAppliedSituation] = useState("");
    const [appliedLocation, setAppliedLocation] = useState("");
    const [consultantType, setConsultantType] = useState("All");
    const [consultantMode, setConsultantMode] = useState("All");
    const [sortOpen, setSortOpen] = useState(false);
    const [openFilterMenu, setOpenFilterMenu] = useState<'sort' | 'category' | 'country' | 'type' | 'mode' | null>(null);
    const [selectedProfileExpert, setSelectedProfileExpert] = useState<any>(null);
    const debounceTimerRef = useRef<any>(null);
    const allExpertsCacheRef = useRef<any[]>([]);
    const hasFetchedDbRef = useRef<boolean>(false);

    // Modals State
    const [quoteModalOpen, setQuoteModalOpen] = useState(false);
    const [quoteExpert, setQuoteExpert] = useState<any>(null);

    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [reviewExpert, setReviewExpert] = useState<any>(null);

    const [reportModalOpen, setReportModalOpen] = useState(false);
    const [reportExpert, setReportExpert] = useState<any>(null);

    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [paymentExpert, setPaymentExpert] = useState<any>(null);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [isConsultantUser, setIsConsultantUser] = useState(false);
    const [comparedIds, setComparedIds] = useState<string[]>([]);

    useEffect(() => {
        const closeMenus = () => {
            setSortOpen(false);
            setOpenFilterMenu(null);
        };
        const onKeyDown = (ev: KeyboardEvent) => {
            if (ev.key === 'Escape') closeMenus();
        };
        window.addEventListener('click', closeMenus);
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('click', closeMenus);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, []);

    useEffect(() => {
        const updateComparedList = () => {
            try {
                const stored = localStorage.getItem("compare_experts");
                if (stored) {
                    const parsed = JSON.parse(stored);
                    if (Array.isArray(parsed)) {
                        setComparedIds(parsed.map(id => String(id).replace(/^db_/i, '')));
                        return;
                    }
                }
                setComparedIds([]);
            } catch (e) {
                setComparedIds([]);
            }
        };
        updateComparedList();
        window.addEventListener("compare_updated", updateComparedList);
        window.addEventListener("storage", updateComparedList);
        return () => {
            window.removeEventListener("compare_updated", updateComparedList);
            window.removeEventListener("storage", updateComparedList);
        };
    }, []);

    const toggleCompareExpert = (expertId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const cleanId = String(expertId).replace(/^db_/i, '');
        let current: string[] = [];
        try {
            const stored = localStorage.getItem("compare_experts");
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed)) current = parsed.map(x => String(x).replace(/^db_/i, ''));
            }
        } catch (err) {}

        let updated: string[];
        if (current.includes(cleanId)) {
            updated = current.filter(id => id !== cleanId);
        } else {
            if (current.length >= 4) {
                alert("You can compare up to 4 experts at a time.");
                return;
            }
            updated = [...current, cleanId];
        }

        localStorage.setItem("compare_experts", JSON.stringify(updated));
        setComparedIds(updated);
        window.dispatchEvent(new Event("compare_updated"));
    };

    const isUserLoggedIn = () => {
        if (typeof window === "undefined") return false;
        const user = localStorage.getItem("travltik_user");
        const seekerEmail = localStorage.getItem("seeker_email");
        const expertLoggedIn = localStorage.getItem("expert_isLoggedIn") === "true";
        return !!(user || seekerEmail || expertLoggedIn);
    };

    const checkIsConsultant = () => {
        if (typeof window === "undefined") return false;
        try {
            const expertLoggedIn = localStorage.getItem("expert_isLoggedIn") === "true";
            const expertEmail = localStorage.getItem("expert_email");
            if (expertLoggedIn || expertEmail) return true;

            const userStr = localStorage.getItem("travltik_user");
            if (userStr) {
                const u = JSON.parse(userStr);
                if (u && (u.type === "expert" || u.role === "expert" || u.role === "consultant" || u.isExpert)) {
                    return true;
                }
            }
        } catch (e) {}
        return false;
    };

    const handleExpertCardClick = (expertObj: any) => {
        if (typeof window !== "undefined" && expertObj?.id) {
            window.location.href = `/expert/${getExpertSlug(expertObj.name || expertObj.businessName, expertObj.id)}`;
            return;
        }
        setSelectedProfileExpert(expertObj);
    };

    // Fetch real experts from DB (non-blocking with timeout), enrich them, and combine with local/dummy fallback
    const fetchExperts = useCallback(async (q = "", country = "", purpose = "", cityParam = "", forceNetwork = false) => {
        setFetchError("");

        const filterFromPool = (pool: any[]) => {
            let result = pool;
            if (q && q.trim()) {
                result = result.filter(e => {
                    const text = [
                        e.name || e.business_name || '',
                        e.fullName || e.full_name || '',
                        e.role || e.advisor_type || '',
                        e.city || e.office_address || '',
                        e.state || '',
                        e.country || '',
                        e.bio || e.about_me || '',
                        e.email || '',
                        e.phone || e.contact_number || '',
                        ...(Array.isArray(e.tags) ? e.tags : [e.tags || '']),
                        ...(Array.isArray(e.countries) ? e.countries : [e.countries || '']),
                    ].join(' ');
                    return isTextMatchingQuery(text, q);
                });
            }
            if (country && country !== "All") {
                result = result.filter(e => isCountryMatched(e.countries, country));
            }
            if (result.length === 0 && country && country !== "All" && q && q.trim()) {
                const relaxed = pool.filter(e => {
                    const text = [
                        e.name || e.business_name || '',
                        e.fullName || e.full_name || '',
                        e.role || e.advisor_type || '',
                        e.bio || e.about_me || '',
                        ...(Array.isArray(e.tags) ? e.tags : [e.tags || '']),
                        ...(Array.isArray(e.countries) ? e.countries : [e.countries || '']),
                    ].join(' ');
                    return isTextMatchingQuery(text, q);
                });
                if (relaxed.length > 0) result = relaxed;
            }
            if (cityParam && cityParam !== "All Cities") {
                const cityLower = cityParam.toLowerCase().trim();
                result = result.filter(e => {
                    const locHaystack = [e.city, e.office_address, e.state, e.country].filter(Boolean).join(' ').toLowerCase();
                    if (locHaystack.includes(cityLower)) return true;
                    if (cityLower.includes('delhi') && locHaystack.includes('delhi')) return true;
                    return false;
                });
            }
            return result;
        };

        // If DB pool is already loaded, filter cached pool in 0ms without flashing skeletons
        if (hasFetchedDbRef.current && allExpertsCacheRef.current.length > 0 && !forceNetwork) {
            setExperts(filterFromPool(allExpertsCacheRef.current));
            setLoading(false);
            setSyncingDb(false);
            return;
        }

        if (!hasFetchedDbRef.current) {
            setLoading(true);
        } else {
            setSyncingDb(true);
        }

        try {
            // 1. Fetch verified DB pool first with generous timeout + automatic retry so real DB consultants ALWAYS load first
            let rawDbExperts: any[] = [];
            for (let attempt = 0; attempt < 2; attempt++) {
                try {
                    const controller = new AbortController();
                    const timer = setTimeout(() => controller.abort(), 22000);
                    const res = await fetch('/api/experts', { signal: controller.signal });
                    clearTimeout(timer);
                    const data = await res.json();
                    if (data.success && Array.isArray(data.experts) && data.experts.length > 0) {
                        rawDbExperts = data.experts;
                        hasFetchedDbRef.current = true;
                        break;
                    }
                } catch (err: any) {
                    console.warn(`[FindExpertsPortal] DB API attempt ${attempt + 1} issue:`, err?.message);
                }
                if (attempt === 0) await new Promise((r) => setTimeout(r, 800));
            }

            // Enrich DB experts with high priority, verified credentials, and real photos
            const enrichedDbExperts = rawDbExperts.map((e: any) => {
                const rawName = (e.name || e.business_name || e.full_name || '').trim();
                const rawEmail = (e.email || '').toLowerCase().trim();
                const lowerName = rawName.toLowerCase();

                const isTravelPlay = lowerName.includes('travel and play') || lowerName.includes('travelandplay') || rawEmail.includes('travelandplay');
                const isRisingat = lowerName.includes('risingat') || rawEmail.includes('risingat');
                const isChaitanya = lowerName.includes('chaitanya') || rawEmail.includes('chaitanya');
                const isEasyVisa = lowerName.includes('easy visa') || rawEmail.includes('easyvisaltd');
                const isSoul = lowerName.includes('soul') || rawEmail.includes('managershrek');
                const isAkash = lowerName.includes('akash') || rawEmail.includes('akash.op');

                let displayName = rawName;
                let role = e.role || e.advisor_type || 'Licensed Immigration Consultant';
                let img = e.image || e.profile_photo || '';
                if (!isValidExpertPhoto(img)) img = '';

                if (isTravelPlay) {
                    displayName = 'Travel and Play';
                    role = 'Licensed Work & Tourist Migration Specialist';
                } else if (isRisingat) {
                    displayName = 'Risingat Sports';
                    role = 'Sports, Tourist & International Mobility Consultant';
                    if (!img) img = '/cricket-avatar.jpg';
                } else if (isEasyVisa) {
                    displayName = 'Easy Visa Ltd';
                    role = 'Tourist, Visitor & Business Visa Consultant';
                } else if (isChaitanya) {
                    displayName = 'Chaitanya N';
                    role = 'Study Visa & University Filing Specialist';
                } else if (isSoul) {
                    displayName = 'Soul Overseas';
                    role = 'European Jobs, Work & Tourist Visa Specialist';
                } else if (isAkash) {
                    displayName = 'Akash CO';
                    role = 'USA Study Visa & Admission Advisor';
                }

                let parsedTags: string[] = [];
                if (Array.isArray(e.tags)) parsedTags = e.tags;
                else if (Array.isArray(e.expertise_tags)) parsedTags = e.expertise_tags;
                else if (typeof e.expertise_tags === 'string') {
                    try { parsedTags = JSON.parse(e.expertise_tags); } catch(err) { parsedTags = [e.expertise_tags]; }
                }
                if (isTravelPlay && (!parsedTags.length || parsedTags.includes('WORK') || !parsedTags.includes('Tourist Visa'))) {
                    parsedTags = ['Work Permit', 'Tourist Visa', 'Visitor Visa', 'Schengen Tourist', 'LMIA / Work Permits', 'Australia PR', 'Europe Mobility'];
                } else if (isRisingat) {
                    parsedTags = ['Sports Visa', 'Tourist Visa', 'Visitor Visa', 'Cricket Tour', 'Schengen Tourist', 'Athlete Permits', 'Global Mobility'];
                } else if (isEasyVisa && (!parsedTags.length || !parsedTags.includes('Tourist Visa'))) {
                    parsedTags = ['Tourist Visa', 'Visitor Visa', 'Business Visa', 'Schengen Tourist', 'UAE Permit', 'Singapore FastTrack'];
                } else if (isSoul && (!parsedTags.length || !parsedTags.includes('Tourist Visa'))) {
                    parsedTags = ['European Jobs', 'Work Permit', 'Tourist Visa', 'Schengen Visa', 'Poland / Croatia', 'Europe Mobility'];
                } else if (isChaitanya && !parsedTags.length) {
                    parsedTags = ['Study Visa', 'University Filing', 'SOP Review', 'Canada / USA'];
                }

                let parsedCountries: string[] = [];
                if (Array.isArray(e.countries)) parsedCountries = e.countries;
                else if (Array.isArray(e.countries_expertise)) parsedCountries = e.countries_expertise;
                else if (typeof e.countries_expertise === 'string') {
                    try { parsedCountries = JSON.parse(e.countries_expertise); } catch(err) { parsedCountries = [e.countries_expertise]; }
                }
                if (isTravelPlay && (!parsedCountries.length || !parsedCountries.includes('Greece'))) {
                    parsedCountries = ['Greece', 'Schengen Countries', 'Australia', 'United Kingdom', 'Europe', 'Worldwide'];
                } else if (isRisingat) {
                    parsedCountries = ['Greece', 'Schengen Countries', 'Worldwide', 'Australia', 'United Kingdom', 'UAE', 'Europe'];
                } else if (isEasyVisa && (!parsedCountries.length || !parsedCountries.includes('Greece'))) {
                    parsedCountries = ['Greece', 'Schengen Countries', 'UAE', 'Singapore', 'Europe', 'Worldwide'];
                } else if (isSoul && (!parsedCountries.length || !parsedCountries.includes('Greece'))) {
                    parsedCountries = ['Greece', 'Poland', 'Croatia', 'Germany', 'Schengen Countries', 'Europe', 'Worldwide'];
                } else if (isChaitanya && !parsedCountries.length) {
                    parsedCountries = ['Canada', 'United Kingdom', 'USA'];
                }

                const regNum = e.gov_reg_number || e.gov_id || e.govReg || '';

                const calcRating = e.rating && Number(e.rating) > 0 ? Number(e.rating) : 0;
                const calcReviews = e.reviews && Number(e.reviews) > 0 ? Number(e.reviews) : 0;
                const rawExp = String(e.experience || e.experienceYears || e.experience_years || '').trim();

                return {
                    ...e,
                    id: e.id,
                    isFromDB: true,
                    name: displayName,
                    businessName: displayName,
                    role: role,
                    city: e.city || '',
                    country: e.country || '',
                    experience: rawExp,
                    experienceYears: rawExp,
                    escrowAccepted: e.escrowAccepted !== false && e.escrow_accepted !== false && e.escrow_protected !== false,
                    milestonePayment: e.milestonePayment !== false && e.milestone_payment !== false,
                    bio: e.bio || e.about_me || `Verified Abroad Zen Licensed Consultant specializing in ${parsedTags.slice(0, 2).join(' and ')}.`,
                    tags: parsedTags,
                    countries: parsedCountries,
                    rating: calcRating,
                    reviews: calcReviews,
                    isVerified: e.isVerified !== false,
                    isRemote: e.is_remote ?? true,
                    govReg: regNum,
                    image: img,
                    hourly_rate: e.hourly_rate || '0',
                    consultationFee: e.consultationFee != null ? Number(e.consultationFee) : (Number(e.hourly_rate) || 0),
                    consultationCurrency: e.consultationCurrency || 'EUR',
                    budgetRanges: Array.isArray(e.budgetRanges) ? e.budgetRanges : [],
                    isPremium: Boolean(e.isPremium),
                    service_category: e.service_category || (isTravelPlay ? 'work_permit' : (isSoul ? 'work_permit' : ''))
                };
            });

            // 2. Build a set of names/emails already covered by DB
            const dbKeys = new Set<string>(
                enrichedDbExperts.map(e => (e.name || e.email || '').toLowerCase().trim()).filter(Boolean)
            );

            // 3. Read localStorage registered experts
            let localRegisteredExperts: any[] = [];
            if (typeof window !== "undefined") {
                try {
                    const storedAll = localStorage.getItem("travltik_all_experts");
                    if (storedAll) {
                        const parsed = JSON.parse(storedAll);
                        localRegisteredExperts = parsed.filter((e: any) => {
                            const key = (e.name || e.email || '').toLowerCase().trim();
                            return key && !dbKeys.has(key);
                        }).map((e: any) => ({ ...e, isFromDB: true }));
                    }
                } catch(e) {}
            }

            // 4. Combine & deduplicate full pool: DB experts first, then local-only verified registrations (no dummy seed leaks)
            const combinedPool = [...enrichedDbExperts, ...localRegisteredExperts];
            const poolSeen = new Set<string>();
            const fullPoolDeduplicated = combinedPool.filter(e => {
                const identifier = (e.email || String(e.id) || '').toLowerCase().trim();
                if (!identifier) return true;
                if (poolSeen.has(identifier)) return false;
                poolSeen.add(identifier);
                return true;
            });
            allExpertsCacheRef.current = fullPoolDeduplicated;

            // 5. Search filtering with synonym and Schengen destination mapping
            let filtered = fullPoolDeduplicated;

            if (q && q.trim()) {
                filtered = filtered.filter(e => {
                    const text = [
                        e.name || e.business_name || '',
                        e.fullName || e.full_name || '',
                        e.role || e.advisor_type || '',
                        e.city || e.office_address || '',
                        e.state || '',
                        e.country || '',
                        e.bio || e.about_me || '',
                        e.email || '',
                        e.phone || e.contact_number || '',
                        ...(Array.isArray(e.tags) ? e.tags : [e.tags || '']),
                        ...(Array.isArray(e.countries) ? e.countries : [e.countries || '']),
                    ].join(' ');
                    return isTextMatchingQuery(text, q);
                });
            }

            if (country && country !== "All") {
                filtered = filtered.filter(e => isCountryMatched(e.countries, country));
            }

            // Fallback: If both q and country were supplied and strict intersection yielded 0 results,
            // relax the country constraint so users looking for e.g. "tourist" in a specific country still see
            // top verified European / Schengen / Global consultants for that visa type.
            if (filtered.length === 0 && country && country !== "All" && q && q.trim()) {
                const relaxed = combinedPool.filter(e => {
                    const text = [
                        e.name || e.business_name || '',
                        e.fullName || e.full_name || '',
                        e.role || e.advisor_type || '',
                        e.bio || e.about_me || '',
                        ...(Array.isArray(e.tags) ? e.tags : [e.tags || '']),
                        ...(Array.isArray(e.countries) ? e.countries : [e.countries || '']),
                    ].join(' ');
                    return isTextMatchingQuery(text, q);
                });
                if (relaxed.length > 0) {
                    filtered = relaxed;
                }
            }

            if (cityParam && cityParam !== "All Cities") {
                const cityLower = cityParam.toLowerCase().trim();
                filtered = filtered.filter(e => {
                    const locHaystack = [e.city, e.office_address, e.state, e.country].filter(Boolean).join(' ').toLowerCase();
                    if (locHaystack.includes(cityLower)) return true;
                    if (cityLower.includes('delhi') && locHaystack.includes('delhi')) return true;
                    return false;
                });
            }

            setExperts(filtered);
        } catch (err: any) {
            setFetchError("Unable to load experts directory right now. Please refresh to retry.");
            setExperts([]);
        } finally {
            setLoading(false);
            setSyncingDb(false);
        }
    }, []);

    useEffect(() => {
        const closeMenus = () => {
            setSortOpen(false);
            setOpenFilterMenu(null);
        };
        const onKeyDown = (ev: KeyboardEvent) => {
            if (ev.key === 'Escape') closeMenus();
        };
        window.addEventListener('click', closeMenus);
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('click', closeMenus);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, []);

    useEffect(() => {
        if (!sortOpen) return;
        const handleOutside = () => setSortOpen(false);
        window.addEventListener("click", handleOutside);
        return () => window.removeEventListener("click", handleOutside);
    }, [sortOpen]);

    // Read URL params once on mount and trigger initial fetch
    useEffect(() => {
        const closeMenus = () => {
            setSortOpen(false);
            setOpenFilterMenu(null);
        };
        const onKeyDown = (ev: KeyboardEvent) => {
            if (ev.key === 'Escape') closeMenus();
        };
        window.addEventListener('click', closeMenus);
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('click', closeMenus);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, []);

    useEffect(() => {
        let initQ = "";
        let initCountry = "All";
        let initCity = "All Cities";
        let initPurpose = "";

        if (typeof window !== "undefined") {
            const isExp = checkIsConsultant();
            setIsConsultantUser(isExp);

            const params = new URLSearchParams(window.location.search);

            const textQuery = params.get("q") || params.get("query") || params.get("search") || "";
            if (textQuery) { setSearchText(textQuery); initQ = textQuery; setSortBy("relevance"); }

            const countryQuery = params.get("country") || (params.get("destination") !== "Other" ? (params.get("destination") || "") : "");
            if (countryQuery) {
                const cLower = countryQuery.toLowerCase();
                const matchCountry = countryFilters.find(c => {
                    const cfLower = c.toLowerCase();
                    return cfLower === cLower ||
                        (cLower.includes("uk") && cfLower === "uk") ||
                        (cLower.includes("united kingdom") && cfLower === "uk") ||
                        (cLower.includes("united states") && cfLower === "usa") ||
                        (cLower.includes("usa") && cfLower === "usa") ||
                        (cLower.includes("uae") && cfLower === "uae") ||
                        ((cLower.includes("united arab emirates") || cLower.includes("dubai") || cLower.includes("emirates")) && cfLower === "uae") ||
                        (cLower.includes("australia") && cfLower === "australia") ||
                        (cLower.includes("canada") && cfLower === "canada") ||
                        (cLower.includes("germany") && cfLower === "germany") ||
                        (cLower.includes("ireland") && cfLower === "ireland") ||
                        (cLower.includes("new zealand") && cfLower === "new zealand") ||
                        (cLower.includes("greece") && cfLower === "greece") ||
                        (cLower.includes("schengen") && cfLower.includes("schengen"));
                });
                if (matchCountry) {
                    setSelectedCountry(matchCountry);
                    initCountry = matchCountry;
                } else {
                    setSelectedCountry(countryQuery);
                    initCountry = countryQuery;
                }
            }

            const cityQuery = params.get("city") || params.get("location") || "";
            if (cityQuery) {
                const matchCity = cityFilters.find(c => c.toLowerCase() === cityQuery.toLowerCase());
                if (matchCity) {
                    setCity(matchCity);
                    initCity = matchCity;
                } else {
                    setAppliedLocation(cityQuery);
                    initCity = cityQuery;
                }
            }

            const serviceQuery = params.get("service") || "";
            if (serviceQuery) {
                const sLower = serviceQuery.toLowerCase();
                if (sLower.includes("appeal") || sLower.includes("refusal")) {
                    setCategory("Visa Appeals");
                    initPurpose = "Visa Appeals";
                } else if (sLower.includes("student") || sLower.includes("admission") || sLower.includes("study")) {
                    setCategory("Student Visa");
                    initPurpose = "Student Visa";
                } else if (sLower.includes("work") || sLower.includes("permit")) {
                    setCategory("Work Permit");
                    initPurpose = "Work Permit";
                } else if (sLower.includes("tour") || sLower.includes("visit") || sLower.includes("travel")) {
                    setCategory("Visit");
                    initPurpose = "Visit";
                }
            }

            const fromQuery = params.get("from") || "";
            if (fromQuery) {
                setAppliedFrom(fromQuery);
            }

            const purposeParam = params.get("purpose") || "";
            if (purposeParam) {
                setAppliedPurpose(purposeParam);
                setSortBy("relevance");
            }

            const expertTypeParam = params.get("expertType") || "";
            if (expertTypeParam) {
                setAppliedExpertType(expertTypeParam);
                setSortBy("relevance");
            }

            const situationParam = params.get("situation") || "";
            if (situationParam) {
                setAppliedSituation(situationParam);
                setSortBy("relevance");
                const sitLow = situationParam.toLowerCase();
                if (sitLow.includes("visa rejected") || sitLow.includes("refused") || sitLow.includes("appeal") || sitLow.includes("reconsideration")) {
                    setCategory("Visa Appeals");
                }
            }

            const catQuery = params.get("category") || "";
            if (catQuery) {
                const cat = catQuery.toLowerCase().trim();
                if (cat === "all" || cat.includes("licensed")) {
                    setCategory("All");
                } else if (cat.includes("student") || cat.includes("study") || cat.includes("universit")) {
                    setCategory("Student Visa");
                } else if (cat.includes("work") || cat.includes("job")) {
                    setCategory("Work Permit");
                } else if (cat === "pr" || cat.includes("express") || cat.includes("permanent")) {
                    setCategory("PR");
                } else if (cat.includes("appeal") || cat.includes("refusal")) {
                    setCategory("Visa Appeals");
                } else if (cat.includes("tourist") || cat.includes("visitor") || cat.includes("visit") || cat.includes("tour")) {
                    setCategory("Visit");
                } else if (cat.includes("nomad") || cat.includes("remote")) {
                    setCategory("Digital Nomad");
                } else {
                    initQ = initQ ? `${initQ} ${catQuery}` : catQuery;
                    setSearchText(initQ);
                }
                initPurpose = catQuery;
            } else if (purposeParam && !situationParam.toLowerCase().includes("visa rejected") && !situationParam.toLowerCase().includes("refused") && !situationParam.toLowerCase().includes("appeal")) {
                const pLow = purposeParam.toLowerCase();
                if (pLow.includes("study")) setCategory("Student Visa");
                else if (pLow.includes("work")) setCategory("Work Permit");
                else if (pLow.includes("permanent") || pLow.includes("migration") || pLow.includes("pr") || pLow.includes("relocation") || pLow.includes("family")) setCategory("PR");
                else if (pLow.includes("visit") || pLow.includes("tourism") || pLow.includes("tourist") || pLow.includes("business")) setCategory("Visit");
            }

            const shortCat = params.get("cat") || "";
            if (shortCat) {
                if (shortCat === "student") setCategory("Student Visa");
                if (shortCat === "work") setCategory("Work Permit");
                if (shortCat === "pr") setCategory("PR");
                if (shortCat === "visit") setCategory("Visit");
            }
        }

        fetchExperts(initQ, initCountry, "", initCity);
    }, [fetchExperts]);

    // Filtering Logic
    const baseSource = (allExpertsCacheRef.current && allExpertsCacheRef.current.length > 0) ? allExpertsCacheRef.current : experts;
    const filtered = baseSource.filter(expert => {
        if (!expert) return false;

        const tags = Array.isArray(expert.tags) ? expert.tags : [expert.tags || ''];
        const countries = Array.isArray(expert.countries) ? expert.countries : [expert.countries || ''];
        const role = String(expert.role || expert.advisor_type || '');
        const cityStr = String(expert.city || expert.office_address || '');
        const name = String(expert.name || expert.business_name || '');
        const fullName = String(expert.fullName || expert.full_name || '');
        const bio = String(expert.bio || expert.about_me || '');
        const advisorType = String(expert.advisor_type || expert.role || '').toLowerCase();

        const isSearchActive = Boolean(searchText && searchText.trim() !== "");
        let isDirectNameMatch = false;
        if (isSearchActive) {
            const qLower = searchText.toLowerCase().trim();
            isDirectNameMatch = name.toLowerCase().includes(qLower) || fullName.toLowerCase().includes(qLower);
        }

        if (!isSearchActive && !isDirectNameMatch && category !== "All") {
            const catLower = category.toLowerCase();
            const hasCategoryMatch = expert.category?.toLowerCase() === catLower ||
                role.toLowerCase().includes(catLower) ||
                tags.some((t: string) => String(t).toLowerCase().includes(catLower));

            if (category === "Study" || category === "Student Visa") {
                const matchesStudy = hasCategoryMatch ||
                    expert.service_category === "study" ||
                    expert.serviceCategory === "study" ||
                    tags.some((t: string) => {
                        const tl = String(t).toLowerCase();
                        return tl.includes("stud") || tl.includes("education") || tl.includes("university") || tl.includes("admission");
                    });
                if (!matchesStudy) return false;
            } else if (category === "Work" || category === "Work Permit") {
                const matchesWork = hasCategoryMatch ||
                    expert.service_category === "work_permit" ||
                    expert.serviceCategory === "work_permit" ||
                    tags.some((t: string) => {
                        const tl = String(t).toLowerCase();
                        return tl.includes("work") || tl.includes("job") || tl.includes("permit") || tl.includes("lmia");
                    });
                if (!matchesWork) return false;
            } else if (category === "Visit") {
                const matchesVisit = hasCategoryMatch ||
                    expert.service_category === "visit" ||
                    role.toLowerCase().includes("tourist") ||
                    role.toLowerCase().includes("visitor") ||
                    bio.toLowerCase().includes("tourist") ||
                    bio.toLowerCase().includes("visitor") ||
                    tags.some((t: string) => {
                        const tl = String(t).toLowerCase();
                        return tl.includes("visit") || tl.includes("tourist") || tl.includes("travel") || tl.includes("super visa") || tl.includes("business") || tl.includes("investor") || tl.includes("sports");
                    });
                if (!matchesVisit) return false;
            } else if (category === "PR") {
                const matchesPR = hasCategoryMatch ||
                    role.toLowerCase().includes("immigration") ||
                    bio.toLowerCase().includes("permanent residen") ||
                    tags.some((t: string) => {
                        const tl = String(t).toLowerCase();
                        return tl.includes("pr") || tl.includes("residen") || tl.includes("settle") || tl.includes("citizenship") || tl.includes("express") || tl.includes("permanent") || tl.includes("migrat") || tl.includes("blue card") || tl.includes("skilled");
                    });
                if (!matchesPR) return false;
            } else if (category === "Visa Appeals") {
                const matchesAppeals = hasCategoryMatch ||
                    tags.some((t: string) => {
                        const tl = String(t).toLowerCase();
                        return tl.includes("appeal") || tl.includes("refusal") || tl.includes("tribunal") || tl.includes("court") || tl.includes("legal");
                    });
                if (!matchesAppeals) return false;
            } else if (category === "Digital Nomad") {
                const matchesNomad = hasCategoryMatch ||
                    tags.some((t: string) => {
                        const tl = String(t).toLowerCase();
                        return tl.includes("nomad") || tl.includes("remote") || tl.includes("freelance");
                    });
                if (!matchesNomad) return false;
            }
        }

        if (consultantType !== "All") {
            if (consultantType === "Freelancer" && !advisorType.includes("freelance") && !expert.isFreelancer) return false;
            if (consultantType === "Registered Agency" && (advisorType.includes("freelance") || expert.isFreelancer)) return false;
        }

        if (consultantMode !== "All") {
            const isOnline = expert.isRemote || expert.consultation_mode === "Online" || expert.consultation_mode === "Both";
            const isOffline = expert.consultation_mode === "In Office" || expert.consultation_mode === "Both" || !expert.isRemote;
            if (consultantMode === "Online" && !isOnline) return false;
            if (consultantMode === "Offline" && !isOffline) return false;
        }

        if (city !== "All Cities") {
            if (city === "Remote" && !expert.isRemote && !cityStr.toLowerCase().includes("remote")) return false;
            if (city !== "Remote") {
                const cLow = city.toLowerCase();
                const locHaystack = [cityStr, expert.state || '', expert.country || ''].join(' ').toLowerCase();
                if (!locHaystack.includes(cLow)) return false;
            }
        }

        if (appliedLocation.trim() !== "") {
            const locLow = appliedLocation.toLowerCase().trim();
            const locHaystack = [cityStr, expert.state || '', expert.country || ''].join(' ').toLowerCase();
            const matchesLoc = locHaystack.includes(locLow) || (locLow.includes('delhi') && locHaystack.includes('delhi'));
            if (!matchesLoc) return false;
        }

        if (rating !== "Any") {
            const r = Number(expert.rating || 0);
            if (rating === "4★+" && r < 4.0) return false;
            if (rating === "4.5★+" && r < 4.5) return false;
            if (rating === "Top Rated" && r < 4.8) return false;
        }

        if (avail !== "Anytime") {
            if (avail === "Today" && !expert.isAvailableToday) return false;
            if (avail === "Emergency 24/7" && !expert.isEmergency) return false;
        }

        if (selectedCountry !== "All" && !isDirectNameMatch) {
            const hasCountry = isCountryMatched(expert.countries, selectedCountry);
            if (!hasCountry) return false;
        }

        if (appliedExpertType.trim() !== "") {
            const expLow = appliedExpertType.toLowerCase();
            if (expLow.includes("tour operator") || expLow.includes("travel agent")) {
                const isTourOperator =
                    role.toLowerCase().includes("tour operator") ||
                    role.toLowerCase().includes("travel agent") ||
                    advisorType.includes("tour operator") ||
                    advisorType.includes("travel agent");
                if (!isTourOperator) return false;
            }
        }

        if (searchText && searchText.trim() !== "") {
            const qLow = searchText.toLowerCase().trim();
            if (qLow.includes("tour operator") || qLow.includes("travel agent")) {
                const isTourOperator =
                    role.toLowerCase().includes("tour operator") ||
                    role.toLowerCase().includes("travel agent") ||
                    advisorType.includes("tour operator") ||
                    advisorType.includes("travel agent");
                if (!isTourOperator) return false;
            }
            const fullText = [name, fullName, role, cityStr, expert.state || '', expert.country || '', bio, expert.email || '', expert.phone || expert.contact_number || '', ...tags, ...countries].join(' ');
            if (!isTextMatchingQuery(fullText, searchText)) return false;
        }

        return true;
    });

    const getRelevanceScore = (e: any, query: string) => {
        if (!query || !query.trim()) return (e.rating || 0);
        const q = query.toLowerCase().trim();
        let score = 0;
        const name = (e.name || e.business_name || '').toLowerCase();
        const role = (e.role || e.advisor_type || '').toLowerCase();
        const tags = (Array.isArray(e.tags) ? e.tags : [e.tags || '']).map((t: string) => String(t).toLowerCase());
        const bio = (e.bio || e.about_me || '').toLowerCase();
        const cityStr = (e.city || '').toLowerCase();
        const countries = (Array.isArray(e.countries) ? e.countries : [e.countries || '']).map((c: string) => String(c).toLowerCase());

        if (name === q) score += 200;
        else if (name.includes(q)) score += name.startsWith(q) ? 120 : 80;

        if (role.includes(q)) score += role.startsWith(q) ? 100 : 60;
        else if (isTextMatchingQuery(role, q)) score += 50;

        if (tags.some((t: string) => t.includes(q))) score += 70;
        else if (tags.some((t: string) => isTextMatchingQuery(t, q))) score += 40;

        if (countries.some((c: string) => c.includes(q))) score += 40;
        else if (countries.some((c: string) => isCountryMatched(c, q))) score += 30;

        if (bio.includes(q)) score += 30;
        else if (isTextMatchingQuery(bio, q)) score += 20;

        if (cityStr.includes(q)) score += 20;
        if (e.isVerified) score += 10;
        score += (e.rating || 0);

        return score;
    };

    // Sorting Logic: Priority to real registered DB consultants, then by user choice
    const sorted = [...filtered].sort((a, b) => {
        const isDbA = a.isFromDB ? 1 : 0;
        const isDbB = b.isFromDB ? 1 : 0;
        if (isDbB !== isDbA) return isDbB - isDbA;

        if (sortBy === "relevance") {
            const extraTokens = [appliedPurpose, appliedSituation, appliedExpertType]
                .filter(Boolean)
                .join(' ')
                .toLowerCase()
                .replace(/[/()&,-]/g, ' ')
                .split(/\s+/)
                .filter(w => w.length > 2 && !['and', 'the', 'for', 'with', 'visa', 'expert'].includes(w));
            const scoreFor = (item: any) => {
                let s = getRelevanceScore(item, searchText);
                const haystack = [
                    item.name || item.business_name || '',
                    item.role || item.advisor_type || '',
                    item.bio || item.about_me || '',
                    ...(Array.isArray(item.tags) ? item.tags : [item.tags || ''])
                ].join(' ').toLowerCase();
                for (const tok of extraTokens) {
                    if (haystack.includes(tok)) s += 18;
                }
                return s;
            };
            const scoreA = scoreFor(a);
            const scoreB = scoreFor(b);
            if (scoreB !== scoreA) return scoreB - scoreA;
            return (b.rating || 0) - (a.rating || 0);
        }
        if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
        if (sortBy === "price-low") return (parseFloat(a.hourly_rate || a.price || 0)) - (parseFloat(b.hourly_rate || b.price || 0));
        if (sortBy === "price-high") return (parseFloat(b.hourly_rate || b.price || 0)) - (parseFloat(a.hourly_rate || a.price || 0));
        const getPriorityRank = (item: any) => {
            const n = `${item?.businessName || ''} ${item?.name || ''}`.toLowerCase();
            if (n.includes('matrix venture')) return 2;
            if (n.includes('one point')) return -999;
            return 0;
        };
        const pA = getPriorityRank(a);
        const pB = getPriorityRank(b);
        if (pB !== pA) return pB - pA;
        return (b.rating || 0) - (a.rating || 0);
    });

    const FilterSidebar = () => (
        <div className="space-y-4">
            {/* Service Category */}
            <div>
                <h3 className="font-plus-jakarta font-extrabold text-[11px] text-slate-900 uppercase tracking-wider mb-2">Visa Category</h3>
                <div className="space-y-0.5">
                    {categoryFilters.map(cat => {
                        const Icon = cat.icon;
                        const isSelected = category === cat.id || 
                            (cat.id === "Work Permit" && category === "Work") || 
                            (cat.id === "Student Visa" && category === "Study");
                        return (
                            <button
                                key={cat.id}
                                onClick={() => setCategory(cat.id)}
                                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                    isSelected
                                        ? "bg-gradient-to-r from-[#430f7a] to-[#6b34b3] text-white shadow-sm font-bold"
                                        : "text-slate-600 hover:bg-purple-50/70 hover:text-[#430f7a]"
                                }`}
                            >
                                <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-emerald-300" : "text-slate-400"}`} />
                                <span className="truncate">{cat.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Destination Country */}
            <div>
                <h3 className="font-plus-jakarta font-extrabold text-xs text-slate-900 uppercase tracking-wider mb-2.5">Destination Country</h3>
                <div className="relative">
                    <select
                        value={selectedCountry}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#430f7a] focus:ring-2 focus:ring-purple-500/10 cursor-pointer appearance-none"
                    >
                        {countryFilters.map(c => (
                            <option key={c} value={c}>{c === "All" ? "All Countries (Global)" : c}</option>
                        ))}
                        {selectedCountry !== "All" && !countryFilters.includes(selectedCountry) && (
                            <option value={selectedCountry}>{selectedCountry}</option>
                        )}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
            </div>

            {/* Consultant Type */}
            <div>
                <h3 className="font-plus-jakarta font-extrabold text-xs text-slate-900 uppercase tracking-wider mb-2.5">Consultant Type</h3>
                <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
                    {typeFilters.map(t => (
                        <button
                            key={t}
                            onClick={() => setConsultantType(t)}
                            className={`py-1.5 rounded-lg text-[11px] font-bold text-center transition-all cursor-pointer ${
                                consultantType === t
                                    ? "bg-white text-[#430f7a] shadow-xs font-bold"
                                    : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Consultant Mode */}
            <div>
                <h3 className="font-plus-jakarta font-extrabold text-xs text-slate-900 uppercase tracking-wider mb-2.5">Consultation Mode</h3>
                <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
                    {modeFilters.map(m => (
                        <button
                            key={m}
                            onClick={() => setConsultantMode(m)}
                            className={`py-1.5 rounded-lg text-[11px] font-bold text-center transition-all cursor-pointer ${
                                consultantMode === m
                                    ? "bg-white text-[#430f7a] shadow-xs font-bold"
                                    : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            {m}
                        </button>
                    ))}
                </div>
            </div>

            {/* Location (City) */}
            <div>
                <h3 className="font-plus-jakarta font-extrabold text-xs text-slate-900 uppercase tracking-wider mb-2.5">Location</h3>
                <div className="space-y-1">
                    {cityFilters.map(c => (
                        <button
                            key={c}
                            onClick={() => setCity(c)}
                            className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                city === c
                                    ? "bg-[#430f7a] text-white shadow-xs font-bold"
                                    : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            {/* Rating */}
            <div>
                <h3 className="font-plus-jakarta font-extrabold text-xs text-slate-900 uppercase tracking-wider mb-2.5">Rating</h3>
                <div className="space-y-1">
                    {ratingFilters.map(r => (
                        <button
                            key={r}
                            onClick={() => setRating(r)}
                            className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                rating === r
                                    ? "bg-[#430f7a] text-white shadow-xs font-bold"
                                    : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            {r}
                        </button>
                    ))}
                </div>
            </div>

            <button 
                onClick={() => { 
                    setCategory("All"); 
                    setSelectedCountry("All"); 
                    setAppliedFrom("");
                    setAppliedPurpose("");
                    setAppliedExpertType("");
                    setAppliedSituation("");
                    setAppliedLocation("");
                    setConsultantType("All"); 
                    setConsultantMode("All"); 
                    setCity("All Cities"); 
                    setRating("Any"); 
                    setAvail("Anytime"); 
                    setSearchText(""); 
                }}
                className="w-full text-xs font-extrabold tracking-wider text-[#430f7a] hover:text-[#6b34b3] hover:underline mt-2 cursor-pointer text-center"
            >
                Reset All Filters
            </button>
        </div>
    );

    const hasActiveFilter = category !== "All" || city !== "All Cities" || rating !== "Any" || avail !== "Anytime" || selectedCountry !== "All" || consultantType !== "All" || consultantMode !== "All" || !!searchText;

    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans relative overflow-x-clip">
            <main className="max-w-6xl mx-auto pt-4 pb-10 px-4 sm:px-6 font-sans w-full min-w-0">
                {/* Mobile Filter Drawer */}
                {showMobileFilters && (
                    <div className="fixed inset-0 z-50 lg:hidden">
                        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowMobileFilters(false)} />
                        <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6 max-h-[85vh] overflow-auto shadow-2xl">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-extrabold text-slate-900 text-lg">All Filters</h3>
                                <button onClick={() => setShowMobileFilters(false)} className="p-1 text-slate-400 hover:text-slate-600">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <FilterSidebar />
                            <button
                                onClick={() => setShowMobileFilters(false)}
                                className="w-full mt-6 bg-[#581db5] hover:bg-[#430f7a] text-white py-3 rounded-[6px] font-bold text-xs tracking-wider shadow-sm"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </div>
                )}

                {/* Main Directory Area (Full-Width Justdial Style) */}
                <section className="w-full min-w-0 overflow-visible">
                    {/* Breadcrumb */}
                    <nav aria-label="Breadcrumb" className="text-xs text-slate-500 font-medium mb-1.5 flex items-center gap-1.5 flex-wrap">
                        <a href="/" className="hover:text-[#581db5]">Home</a>
                        <span>›</span>
                        <span className="text-slate-700">Find Experts</span>
                        {category !== "All" && (
                            <>
                                <span>›</span>
                                <span className="text-slate-700">{category}</span>
                            </>
                        )}
                        <span>›</span>
                        <span className="text-slate-800 font-semibold">{sorted.length} {sorted.length === 1 ? "Listing" : "Listings"}</span>
                    </nav>

                    {/* Title + Compact Search Row */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
                        <h1 className="text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight leading-snug">
                            Visa &amp; Immigration Experts{selectedCountry !== "All" ? ` for ${selectedCountry}` : ""}
                        </h1>

                        <div className="flex items-center gap-2 w-full md:w-auto md:min-w-[360px]">
                            <div className="flex-1 min-w-0 flex items-center gap-2 bg-white border border-slate-300 focus-within:border-[#581db5] focus-within:ring-2 focus-within:ring-[#581db5]/15 rounded-[6px] pl-3 pr-1 py-1 transition-all">
                                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                                <input
                                    value={searchText}
                                    onChange={e => {
                                        const val = e.target.value;
                                        setSearchText(val);
                                        if (val.trim()) setCategory("All");
                                        if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
                                        debounceTimerRef.current = setTimeout(() => {
                                            fetchExperts(val, selectedCountry);
                                        }, 180);
                                    }}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') {
                                            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
                                            if (searchText.trim()) {
                                                setSortBy("relevance");
                                                setCategory("All");
                                            }
                                            fetchExperts(searchText, selectedCountry);
                                        }
                                    }}
                                    placeholder="Search experts or visas..."
                                    className="bg-transparent outline-none text-xs sm:text-sm w-full font-medium text-slate-800 placeholder:text-slate-400 min-w-0"
                                />
                                {searchText && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
                                            setSearchText('');
                                            fetchExperts('', selectedCountry);
                                        }}
                                        aria-label="Clear search"
                                        className="p-1 rounded text-slate-400 hover:text-[#430f7a] cursor-pointer shrink-0"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
                                        if (searchText.trim()) {
                                            setSortBy("relevance");
                                            setCategory("All");
                                        }
                                        fetchExperts(searchText, selectedCountry);
                                    }}
                                    className="shrink-0 bg-[#581db5] hover:bg-[#430f7a] text-white text-xs font-bold px-3 py-1.5 rounded-[4px] transition-colors flex items-center gap-1 cursor-pointer"
                                >
                                    <span>Search</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Justdial-Style Single Horizontal Filter Bar */}
                    <div className="flex flex-wrap items-center gap-2 pb-3 mb-4 border-b border-slate-200 overflow-visible">
                        {/* Sort by Dropdown */}
                        <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
                            <button
                                type="button"
                                onClick={() => setOpenFilterMenu(openFilterMenu === 'sort' ? null : 'sort')}
                                className={`border rounded-[6px] py-2 pl-3 pr-7 text-xs font-semibold cursor-pointer flex items-center gap-1.5 whitespace-nowrap transition ${openFilterMenu === 'sort' || sortBy !== 'recommended' ? 'bg-[#f7f2fe] border-[#581db5] text-[#430f7a]' : 'bg-white hover:bg-slate-50 border-slate-300 text-[#111827]'}`}
                            >
                                <span>
                                    Sort by: {sortBy === "relevance" ? "Relevance" : sortBy === "rating" ? "Top Rated" : sortBy === "price-low" ? "Price Low" : sortBy === "price-high" ? "Price High" : "Recommended"}
                                </span>
                                <ChevronDown className={`w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none transition-transform ${openFilterMenu === 'sort' ? 'rotate-180 text-[#581db5]' : 'text-slate-500'}`} />
                            </button>
                            {openFilterMenu === 'sort' && (
                                <div className="absolute top-full left-0 bg-white border border-slate-200 rounded-[8px] shadow-[0_12px_30px_-6px_rgba(15,23,42,0.16)] mt-1.5 py-1.5 z-50 min-w-[185px] font-sans">
                                    {[
                                        { id: "recommended", label: "Recommended" },
                                        { id: "rating", label: "Highest Rated" },
                                        { id: "relevance", label: "Relevance" },
                                        { id: "price-low", label: "Price: Low → High" },
                                        { id: "price-high", label: "Price: High → Low" }
                                    ].map(opt => (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => { setSortBy(opt.id); setOpenFilterMenu(null); }}
                                            className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${sortBy === opt.id ? "bg-[#f7f2fe] text-[#430f7a]" : "text-[#111827] hover:bg-slate-50"}`}
                                        >
                                            <span>{opt.label}</span>
                                            {sortBy === opt.id && <Check className="w-3.5 h-3.5 text-[#581db5] shrink-0" />}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Visa Category Custom Dropdown */}
                        <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
                            <button
                                type="button"
                                onClick={() => setOpenFilterMenu(openFilterMenu === 'category' ? null : 'category')}
                                aria-label="Filter by visa category"
                                className={`border rounded-[6px] py-2 pl-3 pr-7 text-xs font-semibold cursor-pointer flex items-center gap-1.5 whitespace-nowrap transition ${openFilterMenu === 'category' || category !== 'All' ? 'bg-[#f7f2fe] border-[#581db5] text-[#430f7a]' : 'bg-white hover:bg-slate-50 border-slate-300 text-[#111827]'}`}
                            >
                                <span>{category === "All" ? "Category: All" : (categoryFilters.find(c => c.id === category)?.label || category)}</span>
                                <ChevronDown className={`w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none transition-transform ${openFilterMenu === 'category' ? 'rotate-180 text-[#581db5]' : 'text-slate-500'}`} />
                            </button>
                            {openFilterMenu === 'category' && (
                                <div className="absolute top-full left-0 bg-white border border-slate-200 rounded-[8px] shadow-[0_12px_30px_-6px_rgba(15,23,42,0.16)] mt-1.5 py-1.5 z-50 min-w-[220px] max-h-[280px] overflow-y-auto font-sans">
                                    {categoryFilters.map(cat => (
                                        <button
                                            key={cat.id}
                                            type="button"
                                            onClick={() => { setCategory(cat.id); setOpenFilterMenu(null); }}
                                            className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${category === cat.id ? "bg-[#f7f2fe] text-[#430f7a]" : "text-[#111827] hover:bg-slate-50"}`}
                                        >
                                            <span>{cat.id === "All" ? "All Categories" : cat.label}</span>
                                            {category === cat.id && <Check className="w-3.5 h-3.5 text-[#581db5] shrink-0" />}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Destination Custom Dropdown */}
                        <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
                            <button
                                type="button"
                                onClick={() => setOpenFilterMenu(openFilterMenu === 'country' ? null : 'country')}
                                aria-label="Filter by destination country"
                                className={`border rounded-[6px] py-2 pl-3 pr-7 text-xs font-semibold cursor-pointer flex items-center gap-1.5 whitespace-nowrap transition ${openFilterMenu === 'country' || selectedCountry !== 'All' ? 'bg-[#f7f2fe] border-[#581db5] text-[#430f7a]' : 'bg-white hover:bg-slate-50 border-slate-300 text-[#111827]'}`}
                            >
                                <span>{selectedCountry === "All" ? "Destination: All" : selectedCountry}</span>
                                <ChevronDown className={`w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none transition-transform ${openFilterMenu === 'country' ? 'rotate-180 text-[#581db5]' : 'text-slate-500'}`} />
                            </button>
                            {openFilterMenu === 'country' && (
                                <div className="absolute top-full left-0 bg-white border border-slate-200 rounded-[8px] shadow-[0_12px_30px_-6px_rgba(15,23,42,0.16)] mt-1.5 py-1.5 z-50 min-w-[200px] max-h-[280px] overflow-y-auto font-sans">
                                    {(selectedCountry !== "All" && !countryFilters.includes(selectedCountry) ? [...countryFilters, selectedCountry] : countryFilters).map(c => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={() => { setSelectedCountry(c); setOpenFilterMenu(null); }}
                                            className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${selectedCountry === c ? "bg-[#f7f2fe] text-[#430f7a]" : "text-[#111827] hover:bg-slate-50"}`}
                                        >
                                            <span>{c === "All" ? "All Destinations" : c}</span>
                                            {selectedCountry === c && <Check className="w-3.5 h-3.5 text-[#581db5] shrink-0" />}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Consultant Type Custom Dropdown */}
                        <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
                            <button
                                type="button"
                                onClick={() => setOpenFilterMenu(openFilterMenu === 'type' ? null : 'type')}
                                aria-label="Filter by consultant type"
                                className={`border rounded-[6px] py-2 pl-3 pr-7 text-xs font-semibold cursor-pointer flex items-center gap-1.5 whitespace-nowrap transition ${openFilterMenu === 'type' || consultantType !== 'All' ? 'bg-[#f7f2fe] border-[#581db5] text-[#430f7a]' : 'bg-white hover:bg-slate-50 border-slate-300 text-[#111827]'}`}
                            >
                                <span>{consultantType === "All" ? "Type: All" : consultantType}</span>
                                <ChevronDown className={`w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none transition-transform ${openFilterMenu === 'type' ? 'rotate-180 text-[#581db5]' : 'text-slate-500'}`} />
                            </button>
                            {openFilterMenu === 'type' && (
                                <div className="absolute top-full left-0 bg-white border border-slate-200 rounded-[8px] shadow-[0_12px_30px_-6px_rgba(15,23,42,0.16)] mt-1.5 py-1.5 z-50 min-w-[185px] font-sans">
                                    {typeFilters.map(t => (
                                        <button
                                            key={t}
                                            type="button"
                                            onClick={() => { setConsultantType(t); setOpenFilterMenu(null); }}
                                            className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${consultantType === t ? "bg-[#f7f2fe] text-[#430f7a]" : "text-[#111827] hover:bg-slate-50"}`}
                                        >
                                            <span>{t === "All" ? "All Types" : t}</span>
                                            {consultantType === t && <Check className="w-3.5 h-3.5 text-[#581db5] shrink-0" />}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Mode Custom Dropdown */}
                        <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
                            <button
                                type="button"
                                onClick={() => setOpenFilterMenu(openFilterMenu === 'mode' ? null : 'mode')}
                                aria-label="Filter by consultation mode"
                                className={`border rounded-[6px] py-2 pl-3 pr-7 text-xs font-semibold cursor-pointer flex items-center gap-1.5 whitespace-nowrap transition ${openFilterMenu === 'mode' || consultantMode !== 'All' ? 'bg-[#f7f2fe] border-[#581db5] text-[#430f7a]' : 'bg-white hover:bg-slate-50 border-slate-300 text-[#111827]'}`}
                            >
                                <span>{consultantMode === "All" ? "Mode: All" : consultantMode}</span>
                                <ChevronDown className={`w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none transition-transform ${openFilterMenu === 'mode' ? 'rotate-180 text-[#581db5]' : 'text-slate-500'}`} />
                            </button>
                            {openFilterMenu === 'mode' && (
                                <div className="absolute top-full left-0 bg-white border border-slate-200 rounded-[8px] shadow-[0_12px_30px_-6px_rgba(15,23,42,0.16)] mt-1.5 py-1.5 z-50 min-w-[165px] font-sans">
                                    {modeFilters.map(m => (
                                        <button
                                            key={m}
                                            type="button"
                                            onClick={() => { setConsultantMode(m); setOpenFilterMenu(null); }}
                                            className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${consultantMode === m ? "bg-[#f7f2fe] text-[#430f7a]" : "text-[#111827] hover:bg-slate-50"}`}
                                        >
                                            <span>{m === "All" ? "All Modes" : m}</span>
                                            {consultantMode === m && <Check className="w-3.5 h-3.5 text-[#581db5] shrink-0" />}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Quick Response Toggle */}
                        <button
                            type="button"
                            onClick={() => setAvail(avail === "Available Today" ? "Anytime" : "Available Today")}
                            className={`shrink-0 px-3 py-2 rounded-[6px] border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition ${avail === "Available Today" ? "bg-[#581db5] text-white border-[#581db5]" : "bg-white text-[#111827] border-slate-300 hover:bg-slate-50"}`}
                        >
                            <span>⚡ Quick Response</span>
                        </button>

                        {/* Top Rated Toggle */}
                        <button
                            type="button"
                            onClick={() => setRating(rating === "4.5+ Stars" ? "Any" : "4.5+ Stars")}
                            className={`shrink-0 px-3 py-2 rounded-[6px] border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition ${rating === "4.5+ Stars" ? "bg-[#581db5] text-white border-[#581db5]" : "bg-white text-[#111827] border-slate-300 hover:bg-slate-50"}`}
                        >
                            <span>★ Top Rated</span>
                        </button>

                        {/* Mobile More Filters */}
                        <button
                            type="button"
                            onClick={() => setShowMobileFilters(true)}
                            className="lg:hidden shrink-0 px-3 py-2 rounded-[6px] border border-slate-300 bg-white text-xs font-semibold text-[#111827] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                            <Filter className="w-3.5 h-3.5 text-[#581db5]" />
                            <span>More</span>
                        </button>

                        {/* Reset */}
                        {hasActiveFilter && (
                            <button
                                type="button"
                                onClick={() => {
                                    setCategory("All");
                                    setCity("All Cities");
                                    setSelectedCountry("All");
                                    setConsultantType("All");
                                    setConsultantMode("All");
                                    setRating("Any");
                                    setAvail("Anytime");
                                    setSearchText("");
                                    fetchExperts("", "All");
                                }}
                                className="shrink-0 px-2.5 py-2 text-xs font-bold text-[#581db5] hover:underline cursor-pointer whitespace-nowrap"
                            >
                                Reset
                            </button>
                        )}
                    </div>

                    {/* Active Pills and Count */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                        <div className="flex items-center gap-2.5">
                            {loading ? (
                                <p className="text-xs font-extrabold tracking-wider text-slate-400 flex items-center gap-2 font-sans">
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00b070]" /> Loading experts...
                                </p>
                            ) : (
                                <p className="text-xs font-extrabold tracking-wider text-slate-600 flex items-center gap-2 font-sans">
                                    <span className="w-2 h-2 rounded-full bg-[#00b070]" />
                                    <span>{sorted.length > 0 ? `${sorted.length} consultant${sorted.length !== 1 ? "s" : ""} available` : "Experts onboarding soon"}</span>
                                </p>
                            )}
                            {!loading && syncingDb && (
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6b34b3] bg-[#f7f2fe] border border-[#e7dff4] px-2.5 py-0.5 rounded-full">
                                    <Loader2 className="w-3 h-3 animate-spin" /> Syncing live directory...
                                </span>
                            )}
                            <a
                                href={comparedIds.length > 0 ? `/compare/experts?ids=${comparedIds.join(",")}` : "/compare/experts"}
                                className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#430f7a] bg-white hover:bg-[#f7f2fe] border border-[#dccaf7] hover:border-[#581db5] px-3 py-1 rounded-full shadow-2xs transition-all cursor-pointer"
                            >
                                <Scale className="w-3.5 h-3.5 text-[#581db5]" />
                                <span>Compare Consultants{comparedIds.length > 0 ? ` (${comparedIds.length})` : ""}</span>
                            </a>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {appliedFrom && (
                                <span className="text-[11px] bg-purple-100 text-[#430f7a] border border-purple-200 px-3 py-1 rounded-full font-bold flex items-center gap-1.5 shadow-2xs font-sans">
                                    ✈️ From: {appliedFrom}
                                    <button onClick={() => setAppliedFrom("")} className="hover:text-red-500 font-extrabold text-[13px] ml-1 cursor-pointer">×</button>
                                </span>
                            )}
                            {appliedPurpose && (
                                <span className="text-[11px] bg-purple-100 text-[#430f7a] border border-purple-200 px-3 py-1 rounded-full font-bold flex items-center gap-1.5 shadow-2xs font-sans">
                                    Purpose: {appliedPurpose}
                                    <button onClick={() => setAppliedPurpose("")} className="hover:text-red-500 font-extrabold text-[13px] ml-1 cursor-pointer">×</button>
                                </span>
                            )}
                            {appliedExpertType && (
                                <span className="text-[11px] bg-purple-100 text-[#430f7a] border border-purple-200 px-3 py-1 rounded-full font-bold flex items-center gap-1.5 shadow-2xs font-sans">
                                    Expert: {appliedExpertType}
                                    <button onClick={() => setAppliedExpertType("")} className="hover:text-red-500 font-extrabold text-[13px] ml-1 cursor-pointer">×</button>
                                </span>
                            )}
                            {appliedSituation && (
                                <span className="text-[11px] bg-purple-100 text-[#430f7a] border border-purple-200 px-3 py-1 rounded-full font-bold flex items-center gap-1.5 shadow-2xs font-sans">
                                    Situation: {appliedSituation}
                                    <button onClick={() => setAppliedSituation("")} className="hover:text-red-500 font-extrabold text-[13px] ml-1 cursor-pointer">×</button>
                                </span>
                            )}
                            {selectedCountry !== "All" && (
                                <span className="text-[11px] bg-[#430f7a] text-white px-3 py-1 rounded-full font-bold flex items-center gap-1.5 shadow-xs font-sans">
                                    🌍 Country: {selectedCountry}
                                    <button onClick={() => { setSelectedCountry("All"); }} className="hover:text-red-300 font-extrabold text-[13px] ml-1 cursor-pointer">×</button>
                                </span>
                            )}
                            {category !== "All" && (
                                <span className="text-[11px] bg-[#430f7a] text-white px-3 py-1 rounded-full font-bold flex items-center gap-1.5 shadow-xs font-sans">
                                    📂 Category: {category}
                                    <button onClick={() => setCategory("All")} className="hover:text-red-300 font-extrabold text-[13px] ml-1 cursor-pointer">×</button>
                                </span>
                            )}
                            {city !== "All Cities" && (
                                <span className="text-[11px] bg-[#430f7a] text-white px-3 py-1 rounded-full font-bold flex items-center gap-1.5 shadow-xs font-sans">
                                    📍 Location: {city}
                                    <button onClick={() => setCity("All Cities")} className="hover:text-red-300 font-extrabold text-[13px] ml-1 cursor-pointer">×</button>
                                </span>
                            )}
                            {appliedLocation && (
                                <span className="text-[11px] bg-[#430f7a] text-white px-3 py-1 rounded-full font-bold flex items-center gap-1.5 shadow-xs font-sans">
                                    📍 Location: {appliedLocation}
                                    <button onClick={() => { setAppliedLocation(""); fetchExperts(searchText, selectedCountry, "", "All Cities"); }} className="hover:text-red-300 font-extrabold text-[13px] ml-1 cursor-pointer">×</button>
                                </span>
                            )}
                            {searchText.trim() !== "" && (
                                <span className="text-[11px] bg-[#430f7a] text-white px-3 py-1 rounded-full font-bold flex items-center gap-1.5 shadow-xs font-sans">
                                    🔍 "{searchText}"
                                    <button onClick={() => { setSearchText(""); fetchExperts("", selectedCountry); }} className="hover:text-red-300 font-extrabold text-[13px] ml-1 cursor-pointer">×</button>
                                </span>
                            )}
                            {(category !== "All" || city !== "All Cities" || appliedLocation !== "" || selectedCountry !== "All" || appliedFrom !== "" || appliedPurpose !== "" || appliedExpertType !== "" || appliedSituation !== "" || searchText.trim() !== "" || rating !== "Any" || avail !== "Anytime") && (
                                <button
                                    onClick={() => {
                                        setSearchText("");
                                        setCategory("All");
                                        setCity("All Cities");
                                        setAppliedLocation("");
                                        setRating("Any");
                                        setAvail("Anytime");
                                        setSelectedCountry("All");
                                        setAppliedFrom("");
                                        setAppliedPurpose("");
                                        setAppliedExpertType("");
                                        setAppliedSituation("");
                                    }}
                                    className="text-[11px] text-slate-500 hover:text-[#430f7a] font-bold underline px-1 cursor-pointer font-sans"
                                >
                                    Clear all
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Loading skeleton */}
                    {loading && (
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="bg-white border border-slate-200/80 rounded-3xl p-6 flex gap-5 shadow-xs animate-pulse">
                                    <div className="w-20 h-20 rounded-2xl bg-slate-200 shrink-0" />
                                    <div className="flex-1 space-y-3">
                                        <div className="h-4 bg-slate-200 rounded-lg w-1/3" />
                                        <div className="h-3 bg-slate-100 rounded-lg w-1/2" />
                                        <div className="h-3 bg-slate-100 rounded-lg w-2/3" />
                                        <div className="flex gap-2 mt-2">
                                            <div className="h-6 w-16 bg-slate-100 rounded-full" />
                                            <div className="h-6 w-20 bg-slate-100 rounded-full" />
                                            <div className="h-6 w-14 bg-slate-100 rounded-full" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Error state */}
                    {!loading && fetchError && (
                        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center space-y-2">
                            <p className="text-red-700 font-bold text-sm">⚠️ Could not load experts from database</p>
                            <p className="text-red-500 text-xs font-mono break-all">{fetchError}</p>
                            <button onClick={() => fetchExperts(searchText, selectedCountry)} className="mt-3 text-xs font-bold text-red-500 underline">↻ Retry</button>
                        </div>
                    )}

                    {/* Empty DB state */}
                    {!loading && !fetchError && experts.length === 0 && (
                        <div className="bg-white border border-slate-200/80 rounded-3xl p-12 text-center space-y-4 shadow-sm">
                            <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto">
                                <Users className="w-8 h-8 text-[#430f7a]" />
                            </div>
                            <h3 className="font-plus-jakarta font-extrabold text-slate-900 text-lg">No Registered Experts Found</h3>
                            <p className="text-xs text-slate-500 max-w-sm mx-auto">Register as an expert consultant to get listed and connect with global applicants.</p>
                            <a href="/register/expert" className="inline-block mt-2 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:via-[#6c22c3] hover:to-[#892dd8] text-white text-xs font-extrabold px-6 py-2.5 rounded-xl shadow-[0_6px_16px_-4px_rgba(55,12,99,0.45)] transition-all">Register as Expert →</a>
                        </div>
                    )}

                    {/* Empty Filter / Search match state */}
                    {!loading && !fetchError && experts.length > 0 && sorted.length === 0 && (
                        <div className="bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-12 text-center space-y-4 shadow-sm font-sans my-4">
                            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto text-slate-500">
                                <Search className="w-8 h-8 text-slate-400" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="font-plus-jakarta font-extrabold text-slate-900 text-lg">No Experts Match Your Search</h3>
                                <p className="text-xs text-slate-500 max-w-sm mx-auto font-medium leading-relaxed">
                                    No consultants match your active search query "{searchText}" or selected filter options.
                                </p>
                            </div>
                            <button
                                onClick={() => {
                                    setSearchText("");
                                    setCategory("All");
                                    setCity("All Cities");
                                    setRating("Any");
                                    setAvail("Anytime");
                                    setSelectedCountry("All");
                                    fetchExperts("", "All");
                                }}
                                className="inline-block mt-2 bg-[#430f7a] hover:bg-[#350b64] active:scale-95 text-white text-xs font-bold px-6 py-3 rounded-2xl shadow-md transition-all cursor-pointer font-sans"
                            >
                                🔄 Reset Filters &amp; Show All {experts.length} Experts
                            </button>
                        </div>
                    )}

                    {/* List View with Clean 2-Column Airbnb/Upwork Card Layout */}
                    {viewMode === "list" && !loading ? (
                        <div className="space-y-4">
                            {sorted.map((e, expertIdx) => {
                                const basedInText = [e.country, e.city]
                                    .map((v: any) => String(v || '').trim())
                                    .filter((v: string) => v && v.toLowerCase() !== 'remote')
                                    .filter((v: string, idx: number, arr: string[]) => arr.findIndex(x => x.toLowerCase() === v.toLowerCase()) === idx)
                                    .join(' - ') || e.city || e.country || 'Remote';

                                const rawExp = String(e.experience || e.experienceYears || e.experience_years || '').trim();
                                const formattedExp = rawExp
                                    ? (/year|yr/i.test(rawExp) ? rawExp : `${rawExp} Years`)
                                    : '';

                                const destinationsText = Array.isArray(e.countries) && e.countries.length > 0
                                    ? e.countries.join(', ')
                                    : (e.countries || 'Worldwide');
                                const specialitiesList = resolveExpertSpecialities(e);

                                const escrowYes = e.escrowAccepted !== false && e.escrow_accepted !== false && e.escrow_protected !== false;
                                const milestoneYes = e.milestonePayment !== false && e.milestone_payment !== false;
                                const reviewCount = Number(e.reviews) || 0;
                                const ratingVal = Number(e.rating) || 0;
                                const isCompared = comparedIds.includes(String(e.id).replace(/^db_/i, ''));

                                return (
                                    <div
                                        key={e.id}
                                        onClick={() => handleExpertCardClick(e)}
                                        className="bg-white rounded-[8px] border border-[#cbd5e1] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.06)] hover:shadow-[0_6px_18px_-4px_rgba(15,23,42,0.12)] hover:border-[#581db5]/60 transition-all duration-150 flex flex-col sm:flex-row gap-4 sm:gap-5 cursor-pointer group font-sans"
                                    >
                                        {/* LEFT THUMBNAIL / LOGO BOX (Sharp Justdial-style) */}
                                        <div className="relative w-24 h-24 sm:w-44 sm:h-44 shrink-0 rounded-[6px] overflow-hidden border border-[#cbd5e1] bg-slate-50">
                                            {isValidExpertPhoto(e.image) ? (
                                                <img
                                                    src={e.image}
                                                    alt={e.name}
                                                    className="w-full h-full object-cover"
                                                    onError={(ev) => {
                                                        (ev.target as HTMLImageElement).style.display = 'none';
                                                        (ev.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                                                    }}
                                                />
                                            ) : null}
                                            <div
                                                style={{ background: EXPERT_AVATAR_GRADIENTS[expertIdx % EXPERT_AVATAR_GRADIENTS.length] }}
                                                className={`w-full h-full flex items-center justify-center shrink-0 select-none ${isValidExpertPhoto(e.image) ? 'hidden' : ''}`}
                                            >
                                                <div className="w-14 h-14 sm:w-[88px] sm:h-[88px] rounded-full bg-white/15 backdrop-blur-md border-2 border-white/35 flex items-center justify-center text-white text-xl sm:text-[30px] font-extrabold tracking-[-0.02em] shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
                                                    {getInitials(e.name || e.businessName)}
                                                </div>
                                            </div>
                                        </div>

                                        {/* RIGHT DETAILS & ACTIONS COLUMN */}
                                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                                            <div className="space-y-2">
                                                {/* Title + Role */}
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <h3 className="text-lg sm:text-[20px] font-bold text-[#111827] group-hover:text-[#581db5] transition-colors flex items-center gap-2 flex-wrap leading-snug">
                                                            <span className="truncate">{e.name}</span>
                                                            {e.isVerified && (
                                                                <CheckCircle2 className="w-4 h-4 text-[#0076d7] shrink-0" aria-label="Verified" />
                                                            )}
                                                        </h3>
                                                        <p className="text-[13px] font-semibold text-[#581db5] mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                                            <span>{e.role || 'Immigration Consultant'}</span>
                                                            {(() => {
                                                                const roleLower = String(e.role || 'Immigration Consultant').toLowerCase();
                                                                const secondSpec = specialitiesList.find((s: string) => s.toLowerCase() !== roleLower)
                                                                    || (e.serviceCategory && String(e.serviceCategory).replace(/_/g, ' ').replace(/\b\w/g, (ch: string) => ch.toUpperCase()))
                                                                    || '';
                                                                return secondSpec && secondSpec.toLowerCase() !== roleLower ? (
                                                                    <span className="text-slate-600 font-medium">· {secondSpec}</span>
                                                                ) : null;
                                                            })()}
                                                        </p>
                                                    </div>
                                                    <span className="shrink-0 text-xs font-bold text-[#430f7a] bg-[#f7f2fe] border border-[#d8b4fe] px-2.5 py-1 rounded-[4px]">
                                                        {getConsultationPricingBreakdown({
                                                            consultationFee: e.consultationFee ?? e.hourlyRate ?? 0,
                                                            consultationCurrency: e.consultationCurrency || 'EUR',
                                                            expert: e
                                                        }).totalSummaryLabel}
                                                    </span>
                                                </div>

                                                {/* Justdial-Style Rating + Trust Badges Row */}
                                                <div
                                                    className="flex flex-wrap items-center gap-2"
                                                    onClick={(evt) => evt.stopPropagation()}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (!isUserLoggedIn()) {
                                                                window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
                                                                return;
                                                            }
                                                            setReviewExpert(e);
                                                            setReviewModalOpen(true);
                                                        }}
                                                        className="inline-flex items-center gap-1.5 cursor-pointer group/rt"
                                                    >
                                                        {reviewCount > 0 || ratingVal > 0 ? (
                                                            <>
                                                                <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                                                                    {[1, 2, 3, 4, 5].map((starIdx) => (
                                                                        <Star
                                                                            key={starIdx}
                                                                            className={`w-3.5 h-3.5 shrink-0 ${starIdx <= Math.round(ratingVal || 5) ? 'fill-[#008f5a] text-[#008f5a]' : 'fill-slate-200 text-slate-200'}`}
                                                                        />
                                                                    ))}
                                                                </span>
                                                                <span className="text-xs font-extrabold text-[#111827]">
                                                                    {(ratingVal > 0 ? ratingVal : 4.8).toFixed(1)}
                                                                </span>
                                                                {reviewCount > 0 && (
                                                                    <span className="text-xs font-medium text-slate-500 group-hover/rt:underline">
                                                                        ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
                                                                    </span>
                                                                )}
                                                            </>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-[5px] text-xs font-semibold">
                                                                New · Be first to review
                                                            </span>
                                                        )}
                                                    </button>

                                                    {e.isVerified && (
                                                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0076d7] bg-[#eef6ff] border border-[#cfe3fc] px-2 py-0.5 rounded-[5px]">
                                                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                                                            <span>Verified</span>
                                                        </span>
                                                    )}
                                                    {escrowYes && (
                                                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-[5px]">
                                                            <Lock className="w-3 h-3 shrink-0" />
                                                            <span>Milestone Protected</span>
                                                        </span>
                                                    )}
                                                    {milestoneYes && !escrowYes && (
                                                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-[5px]">
                                                            <CreditCard className="w-3 h-3 shrink-0" />
                                                            <span>Milestone Payment</span>
                                                        </span>
                                                    )}
                                                    {(Number(e.recommendationPercent) > 0 || Number(e.recommendCount) > 0) && (
                                                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-[5px] text-[11px] font-bold border border-emerald-200">
                                                            {Number(e.recommendationPercent) || 0}% Recommended
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Location & Experience Row */}
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate-600">
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                                        <span className="text-slate-800 font-medium">{basedInText}</span>
                                                    </span>
                                                    {formattedExp && (
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <Briefcase className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                                            <span>Exp: <strong className="text-slate-800 font-semibold">{formattedExp}</strong></span>
                                                        </span>
                                                    )}
                                                    {destinationsText && (
                                                        <span className="text-slate-600 inline-flex items-center gap-1.5 flex-wrap max-w-full">
                                                            <span>· Destinations:</span>
                                                            {(() => {
                                                                const destArr = Array.isArray(e.countries)
                                                                    ? e.countries
                                                                    : String(destinationsText).split(/[,·]/).map((s: string) => s.trim()).filter(Boolean);
                                                                const shownFlags = destArr.slice(0, 3).map((cn: string) => {
                                                                    const low = cn.toLowerCase();
                                                                    let code = getCountryCodeByName(cn) || '';
                                                                    if (!code && (low.includes('schengen') || low.includes('europe'))) code = 'eu';
                                                                    if (!code && (low.includes('worldwide') || low.includes('global'))) code = 'globe';
                                                                    return { cn, code };
                                                                }).filter((x: any) => x.code);
                                                                return shownFlags.length > 0 ? (
                                                                    <span className="inline-flex items-center gap-1">
                                                                        {shownFlags.map((f: any, fIdx: number) =>
                                                                            f.code === 'globe' ? (
                                                                                <span key={fIdx} title={f.cn} className="text-xs leading-none">🌍</span>
                                                                            ) : (
                                                                                <img
                                                                                    key={fIdx}
                                                                                    src={`https://flagcdn.com/w40/${f.code}.png`}
                                                                                    alt={f.cn}
                                                                                    title={f.cn}
                                                                                    className="w-4 h-3 rounded-[2px] object-cover shadow-2xs border border-slate-200/70"
                                                                                    loading="lazy"
                                                                                />
                                                                            )
                                                                        )}
                                                                    </span>
                                                                ) : null;
                                                            })()}
                                                            <strong className="text-slate-800 font-semibold truncate">{destinationsText}</strong>
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Speciality Chips Row (Clean Justdial-style square pills) */}
                                                {specialitiesList.length > 0 && (
                                                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                                        {specialitiesList.slice(0, 4).map((spec: string, sIdx: number) => (
                                                            <span
                                                                key={sIdx}
                                                                className="inline-flex items-center text-xs font-semibold text-[#334155] bg-[#f8fafc] border border-[#cbd5e1]/90 px-2.5 py-0.5 rounded-[4px]"
                                                            >
                                                                {spec}
                                                            </span>
                                                        ))}
                                                        {specialitiesList.length > 4 && (
                                                            <span className="text-xs font-semibold text-slate-500">
                                                                +{specialitiesList.length - 4} more
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Horizontal Action Buttons Row (Sharp Justdial-style) */}
                                            <div
                                                className="flex flex-wrap items-center gap-2.5 pt-2.5 border-t border-[#e2e8f0]"
                                                onClick={(evt) => evt.stopPropagation()}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (!isUserLoggedIn()) {
                                                            window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
                                                            return;
                                                        }
                                                        setPaymentExpert(e);
                                                        setPaymentModalOpen(true);
                                                    }}
                                                    className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-[#047857] border border-emerald-300 font-bold text-[13px] rounded-[5px] transition cursor-pointer inline-flex items-center justify-center gap-1.5"
                                                >
                                                    <Lock className="w-3.5 h-3.5 shrink-0" />
                                                    <span>Contact Details</span>
                                                </button>
                                                <label className={`px-3.5 py-2 border rounded-[5px] text-[13px] font-semibold cursor-pointer select-none inline-flex items-center gap-1.5 transition ${isCompared ? 'border-[#581db5] bg-[#f7f2fe] text-[#430f7a]' : 'border-[#cbd5e1] bg-white text-[#111827] hover:border-[#581db5]'}`}>
                                                    <input
                                                        type="checkbox"
                                                        checked={isCompared}
                                                        onChange={(evt) => toggleCompareExpert(e.id, evt as any)}
                                                        className="w-3.5 h-3.5 text-[#581db5] rounded-[3px] border-[#cbd5e1] accent-[#581db5] cursor-pointer"
                                                    />
                                                    <span>Compare</span>
                                                </label>
                                                <a
                                                    href={`/expert/${getExpertSlug(e.name || e.businessName, e.id)}#section-services`}
                                                    onClick={(ev) => ev.stopPropagation()}
                                                    className="px-4 py-2 border border-[#cbd5e1] bg-white text-[#111827] hover:bg-slate-50 hover:border-slate-400 font-semibold text-[13px] rounded-[5px] transition inline-flex items-center justify-center"
                                                >
                                                    Classifieds
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : !loading ? (
                        <div className="bg-white border border-slate-200/80 rounded-3xl p-8 text-center space-y-4 shadow-sm">
                            <MapIcon className="w-12 h-12 text-[#430f7a] mx-auto animate-bounce" />
                            <h3 className="font-plus-jakarta font-extrabold text-slate-900 text-lg">Interactive Map View</h3>
                            <p className="text-xs text-slate-500 max-w-sm mx-auto">Displaying {sorted.length} immigration experts and attorneys across global jurisdictions.</p>
                        </div>
                    ) : null}
                </section>
            </main>

            {/* Modals */}
            <ExpertProfileModal 
                expert={selectedProfileExpert} 
                isOpen={!!selectedProfileExpert} 
                onClose={() => setSelectedProfileExpert(null)} 
            />

            <RequestQuoteModal
                isOpen={quoteModalOpen}
                onClose={() => {
                    setQuoteModalOpen(false);
                    setQuoteExpert(null);
                }}
                targetExpertId={quoteExpert?.id ? (typeof quoteExpert.id === 'number' ? quoteExpert.id : parseInt(String(quoteExpert.id).replace(/\D/g, '')) || 0) : 0}
                targetExpertName={quoteExpert?.name || quoteExpert?.business_name || ""}
                targetExpertEmail={quoteExpert?.email || ""}
                defaultCountry={quoteExpert?.countries?.[0] || "Canada"}
                consultationFee={quoteExpert?.consultationFee ?? quoteExpert?.hourlyRate ?? 0}
                consultationCurrency={quoteExpert?.consultationCurrency || "EUR"}
                budgetRanges={Array.isArray(quoteExpert?.budgetRanges) ? quoteExpert.budgetRanges : []}
                isPremiumConsultant={Boolean(quoteExpert?.isPremium)}
            />

            <ReviewRatingModal
                isOpen={reviewModalOpen}
                onClose={() => {
                    setReviewModalOpen(false);
                    setReviewExpert(null);
                }}
                expertId={reviewExpert?.id ? (typeof reviewExpert.id === 'number' ? reviewExpert.id : parseInt(String(reviewExpert.id).replace(/\D/g, '')) || 0) : 0}
                expertName={reviewExpert?.name || reviewExpert?.business_name || "Advisor"}
            />

            <DisputeReportModal
                isOpen={reportModalOpen}
                onClose={() => {
                    setReportModalOpen(false);
                    setReportExpert(null);
                }}
                targetType="provider"
                targetId={reportExpert?.id || ""}
                targetName={reportExpert?.name || reportExpert?.business_name || "Advisor"}
            />

            <PaymentCheckoutModal
                isOpen={paymentModalOpen}
                onClose={() => {
                    setPaymentModalOpen(false);
                    setPaymentExpert(null);
                }}
                expertId={paymentExpert?.id ? (typeof paymentExpert.id === 'number' ? paymentExpert.id : parseInt(String(paymentExpert.id).replace(/\D/g, '')) || 0) : 0}
                expertName={paymentExpert?.name || paymentExpert?.business_name || "Advisor"}
                expertEmail={paymentExpert?.email || ""}
                hourlyRate={Number(paymentExpert?.consultationFee ?? paymentExpert?.hourly_rate) || 0}
                consultationFee={paymentExpert?.consultationFee ?? paymentExpert?.hourly_rate ?? 0}
                consultationCurrency={paymentExpert?.consultationCurrency || "EUR"}
                isPremiumConsultant={Boolean(paymentExpert?.isPremium)}
                visaCategory={paymentExpert?.role || "Work & PR Consultation"}
            />

            {showLoginModal && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
                    <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-5 border border-slate-100 font-sans" onClick={(e) => e.stopPropagation()}>
                        <button 
                            onClick={() => setShowLoginModal(false)}
                            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="w-16 h-16 rounded-3xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
                            <Filter className="w-8 h-8 text-amber-600" />
                        </div>

                        <div className="space-y-1.5">
                            <h3 className="text-xl font-extrabold text-slate-900 font-plus-jakarta">Login Required 🔐</h3>
                            <p className="text-xs text-slate-500 font-medium">Please log in or create a free account to check consultant details and book session requests.</p>
                        </div>

                        <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-3.5 text-left text-xs space-y-1 text-amber-900 font-semibold">
                            <p className="flex items-center gap-1.5 text-amber-950 font-bold">
                                <span>🔒 Member Protection</span>
                            </p>
                            <p className="text-[11px] text-amber-800 font-medium leading-relaxed">
                                Without logging in, expert scheduling and direct session booking are restricted.
                            </p>
                        </div>

                        <div className="pt-2 space-y-2">
                            <a
                                href="/login?redirect=/find-experts"
                                className="block w-full bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:via-[#6c22c3] hover:to-[#892dd8] text-white font-extrabold text-xs py-3.5 rounded-2xl shadow-[0_8px_20px_-6px_rgba(55,12,99,0.45)] transition-all text-center"
                            >
                                Log In Now
                            </a>
                            <a
                                href="/signup"
                                className="block w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs py-2.5 rounded-2xl transition-all text-center"
                            >
                                Create Free Account
                            </a>
                        </div>
                    </div>
                </div>
            )}
            {/* Floating Compare Selected Consultants Tray */}
            <CompareBar />
        </div>
    );
}

