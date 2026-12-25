import React, { useState, useEffect, useMemo } from 'react';
import {
  Star, MapPin, CheckCircle, ShieldCheck, Clock, Award,
  Building2, Users, Globe, Phone, Mail, ChevronRight, ChevronLeft,
  ChevronDown, ExternalLink, MessageSquare, ArrowRight,
  Share2, Bookmark, Check, Calendar, Headphones,
  Sparkles, FileText, AlertCircle, MessageCircle,
  Zap, Briefcase, Crown, Quote, BadgeCheck, Images, ThumbsUp
} from 'lucide-react';
import { RequestQuoteModal } from './RequestQuoteModal';
import { ReviewRatingModal } from './ReviewRatingModal';
import { DisputeReportModal } from './DisputeReportModal';
import { PaymentCheckoutModal } from './PaymentCheckoutModal';
import { getCountryCodeByName } from '../../data/countries';
import { computeRecommendationPercent, getNumericExpertId } from '../../lib/recommendations';
import { getConsultationPricingBreakdown } from '../../lib/pricing';
import { resolveExpertSpecialities } from '../../lib/specialities';
import { isValidExpertPhoto } from '../../lib/expertSlug';

export interface ExpertProfileDetailProps {
  expert: {
    id: string | number;
    name: string;
    businessName?: string;
    fullName?: string;
    role: string;
    city: string;
    state?: string;
    country?: string;
    address?: string;
    bio?: string;
    aboutMe?: string;
    tags?: string[];
    countries?: string[];
    rating?: number;
    reviews?: number;
    recommendCount?: number;
    recommendationPercent?: number;
    reviewsList?: any[];
    clientsCount?: number;
    classifieds?: any[];
    services?: any[];
    galleryImages?: Array<{ url: string; title: string }>;
    isVerified?: boolean;
    isRemote?: boolean;
    govReg?: string;
    image?: string;
    email?: string;
    phone?: string;
    experienceYears?: string | number;
    hourlyRate?: number | string;
    consultationFee?: number | string;
    consultationCurrency?: string;
    budgetRanges?: string[];
    isPremium?: boolean;
    serviceCategory?: string;
    languages?: string[];
  };
  initialReviews?: any[];
  relatedExperts?: any[];
  isModal?: boolean;
  onClose?: () => void;
}

function resolveCountryFlagCode(name: string): string {
  const lower = (name || '').trim().toLowerCase();
  if (!lower) return '';
  if (lower === 'uae' || lower === 'united arab emirates') return 'ae';
  if (lower === 'uk' || lower === 'united kingdom') return 'gb';
  if (lower === 'usa' || lower === 'united states') return 'us';
  const code = getCountryCodeByName(name);
  return code && code !== 'un' ? code : '';
}

export function ExpertProfileDetail({
  expert,
  initialReviews = [],
  relatedExperts = [],
  isModal = false,
  onClose
}: ExpertProfileDetailProps) {
  if (!expert) return null;

  const [activeTab, setActiveTab] = useState<'overview' | 'about' | 'services' | 'countries' | 'reviews' | 'gallery' | 'contact'>('overview');
  const [selectedReviewFilter, setSelectedReviewFilter] = useState<string>('All reviews');
  const [isBioExpanded, setIsBioExpanded] = useState(false);
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [reviewSlideIdx, setReviewSlideIdx] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  const [reviewsList, setReviewsList] = useState<any[]>(() => {
    if (initialReviews && initialReviews.length > 0) return initialReviews;
    if (expert.reviewsList && expert.reviewsList.length > 0) return expert.reviewsList;
    return [];
  });

  const numericExpertId = useMemo(() => getNumericExpertId(expert.id), [expert.id]);

  const [recommendCount, setRecommendCount] = useState<number>(() => Number(expert.recommendCount) || 0);
  const [recommendationPercent, setRecommendationPercent] = useState<number>(() => {
    if (typeof expert.recommendationPercent === 'number') return expert.recommendationPercent;
    return computeRecommendationPercent(Number(expert.recommendCount) || 0, 0);
  });
  const [hasRecommended, setHasRecommended] = useState(false);
  const [recommendLoading, setRecommendLoading] = useState(false);

  const getTravellerIdentityPayload = () => {
    if (typeof window === 'undefined') return { visitorId: '', travellerEmail: '' };
    let travellerEmail = '';
    try {
      const seekerRaw = localStorage.getItem('seekerUser') || localStorage.getItem('userProfile') || localStorage.getItem('user');
      if (seekerRaw) {
        const parsed = JSON.parse(seekerRaw);
        if (parsed?.email) travellerEmail = String(parsed.email).trim().toLowerCase();
      }
    } catch {}
    let visitorId = localStorage.getItem('az_visitor_id') || '';
    if (!visitorId) {
      visitorId = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('az_visitor_id', visitorId);
    }
    return { visitorId, travellerEmail };
  };

  useEffect(() => {
    if (!numericExpertId) return;
    const { visitorId, travellerEmail } = getTravellerIdentityPayload();
    const qs = new URLSearchParams({ expertId: String(numericExpertId) });
    if (visitorId) qs.set('visitorId', visitorId);
    if (travellerEmail) qs.set('email', travellerEmail);

    fetch(`/api/experts/recommend?${qs.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.status === 'success') {
          setRecommendCount(Number(data.recommendCount) || 0);
          setRecommendationPercent(Number(data.recommendationPercent) || 0);
          setHasRecommended(Boolean(data.hasRecommended));
        }
      })
      .catch(() => {});
  }, [numericExpertId]);

  const handleToggleRecommend = async () => {
    if (!numericExpertId || recommendLoading) return;
    setRecommendLoading(true);
    try {
      const { visitorId, travellerEmail } = getTravellerIdentityPayload();
      const res = await fetch('/api/experts/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expertId: numericExpertId,
          visitorId,
          travellerEmail
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.status === 'success') {
        setRecommendCount(Number(data.recommendCount) || 0);
        setRecommendationPercent(Number(data.recommendationPercent) || 0);
        setHasRecommended(Boolean(data.hasRecommended));
      }
    } finally {
      setRecommendLoading(false);
    }
  };

  useEffect(() => {
    if (numericExpertId > 0 && (!reviewsList || reviewsList.length === 0)) {
      fetch(`/api/reviews?expertId=${numericExpertId}`)
        .then(res => res.json())
        .then(data => {
          if (data.success && Array.isArray(data.reviews)) {
            const formatted = data.reviews.map((r: any) => ({
              id: r.id,
              author: r.seeker_name || 'Verified Client',
              date: r.created_at ? new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently',
              rating: Number(r.rating) || 5,
              type: r.tags || 'Visa Consultation',
              verified: Boolean(r.is_verified_transaction),
              comment: r.feedback || ''
            }));
            setReviewsList(formatted);
          }
        })
        .catch(() => {});
    }
  }, [numericExpertId]);

  const displayName = expert.businessName || expert.name || expert.fullName || 'Verified Service Provider';
  const displayRole = expert.role || 'Immigration & Visa Consultancy';
  const locationParts = [expert.city, expert.state, expert.country].map(s => (s || '').trim()).filter(Boolean);
  const displayLocation = locationParts.length > 0
    ? Array.from(new Set(locationParts)).slice(0, 2).join(', ')
    : 'Remote / Worldwide';

  const reviewCount = reviewsList.length;
  const computedAvgRating = reviewCount > 0
    ? (reviewsList.reduce((acc, curr) => acc + (Number(curr.rating) || 5), 0) / reviewCount)
    : (expert.rating && expert.reviews ? Number(expert.rating) : 0);
  const ratingVal = reviewCount > 0 || computedAvgRating > 0 ? computedAvgRating.toFixed(1) : 'New';

  const realClientsCount = typeof expert.clientsCount === 'number' ? expert.clientsCount : 0;
  const experienceText = expert.experienceYears ? String(expert.experienceYears).trim() : 'Registered';

  const expertTags = useMemo(() => resolveExpertSpecialities(expert), [expert]);

  const expertCountries = (expert.countries && expert.countries.length > 0 && expert.countries[0] !== 'Worldwide')
    ? expert.countries
    : (expert.country ? [expert.country] : []);

  const expertLanguages = (expert.languages && expert.languages.length > 0)
    ? expert.languages
    : ['English'];

  const bioText = (expert.bio || expert.aboutMe || '').trim() ||
    `${displayName} is a registered service provider on AbroadZen offering transparent visa assistance, documentation support, and milestone-protected consultations.`;

  const isRealDbExpert = String(expert?.id || '').startsWith('db_');

  // Services / Work Permit Offers from real DB + registered provider data
  const registeredServices = useMemo(() => {
    if (Array.isArray(expert.services) && expert.services.length > 0) {
      return expert.services;
    }
    if (!isRealDbExpert) {
      const hourlyRateNum = typeof expert.hourlyRate === 'number' ? expert.hourlyRate : parseInt(String(expert.hourlyRate || '49'), 10) || 49;
      const currencySymbol = expert.country === 'India' ? '₹' : '$';
      const baseRate = hourlyRateNum * (expert.country === 'India' ? 80 : 1);
      return [
        {
          id: 'pkg-eval',
          title: 'Initial Case Evaluation & Eligibility',
          desc: 'Review of passport, travel history, qualifications, and eligible visa pathways.',
          price: `${currencySymbol}${baseRate.toLocaleString()}`,
          tag: 'Consultation',
          image: '/images/passport/passport_preview_card.png',
        },
        {
          id: 'pkg-audit',
          title: 'Document Audit & Application Filing',
          desc: 'Complete document checklist verification, cover letter drafting, and portal readiness.',
          price: `${currencySymbol}${Number((baseRate * 2.5).toFixed(expert.country === 'India' ? 0 : 2)).toLocaleString('en-US', { minimumFractionDigits: expert.country === 'India' ? 0 : 2, maximumFractionDigits: expert.country === 'India' ? 0 : 2 })}`,
          tag: 'Documentation',
          image: '/images/law_office.png',
        },
      ];
    }
    return [];
  }, [expert.services, expert.hourlyRate, expert.country, isRealDbExpert]);

  // Real Classifieds belonging STRICTLY to this expert
  const [displayedClassifieds, setDisplayedClassifieds] = useState<any[]>(() => {
    if (Array.isArray(expert.classifieds) && expert.classifieds.length > 0) {
      return expert.classifieds;
    }
    return [];
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const base = Array.isArray(expert.classifieds) ? expert.classifieds : [];
    const expEmail = (expert.email || '').trim().toLowerCase();
    if (!expEmail) {
      setDisplayedClassifieds(base);
      return;
    }

    try {
      const stored = localStorage.getItem('active_classified_ads');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const matched = parsed.filter((ad: any) => {
            const em = (ad?.expert_email || '').trim().toLowerCase();
            return em && em === expEmail;
          });
          if (matched.length > 0) {
            const mapped = matched.map((ad: any) => ({
              id: String(ad.id),
              title: ad.title,
              sub: ad.description || '',
              badge: ad.type === 'premium' ? '⚡ PREMIUM VERIFIED' : (ad.category || 'CLASSIFIED'),
              badgeColor: ad.type === 'premium' ? 'bg-[#581db5] text-white' : 'bg-[#430f7a] text-white',
              price: ad.price || 'FREE',
              priceSub: ad.country || 'Verified Listing',
              tag1: ad.category || 'Classified',
              tag2: ad.country || 'Global',
              tag3: ad.type === 'premium' ? 'Featured' : 'Direct',
              image: ad.cover_photo || (ad.images && ad.images[0]) || '',
              href: `/classifieds/${ad.id}`,
              whatsapp: ad.contactPhone || ad.contact_phone || '',
              isDirectByExpert: true,
              popular: ad.type === 'premium'
            }));
            const seen = new Set(base.map((b: any) => String(b.id)));
            const localOnly = mapped.filter((m: any) => !seen.has(String(m.id)));
            setDisplayedClassifieds([...localOnly, ...base]);
            return;
          }
        }
      }
    } catch {}
    setDisplayedClassifieds(base);
  }, [expert.classifieds, expert.email]);

  const combinedOfferings = useMemo(() => {
    const cls = displayedClassifieds.map((c: any) => ({
      id: `ad-${c.id}`,
      title: c.title,
      desc: c.sub || c.description || '',
      price: c.price || 'FREE',
      tag: c.tag2 || c.tag1 || 'Classified',
      image: c.image || '',
      href: c.href || `/classifieds/${c.id}`,
      isClassified: true,
    }));
    const srv = registeredServices.map((s: any, idx: number) => ({
      id: s.id || `srv-${idx}`,
      title: s.title,
      desc: s.desc || '',
      price: s.price || 'Contact Provider',
      tag: s.tag || 'Service',
      image: s.image || '',
      href: s.href || '',
      isClassified: false,
    }));
    return [...cls, ...srv];
  }, [displayedClassifieds, registeredServices]);

  const galleryImages = expert.galleryImages || [];

  const ratingBreakdown = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviewsList.forEach(r => {
      const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
      counts[star] = (counts[star] || 0) + 1;
    });
    return [5, 4, 3, 2, 1].map(star => {
      const c = counts[star] || 0;
      return {
        star: `${star} star`,
        count: c,
        pct: reviewCount > 0 ? Math.round((c / reviewCount) * 100) : 0
      };
    });
  }, [reviewsList, reviewCount]);

  const reviewFilterOptions = useMemo(() => {
    const opts = new Set<string>(['All reviews']);
    reviewsList.forEach(r => {
      if (r.type && r.type.trim()) opts.add(r.type.trim());
    });
    return Array.from(opts);
  }, [reviewsList]);

  const filteredReviews = useMemo(() => {
    if (selectedReviewFilter === 'All reviews') return reviewsList;
    return reviewsList.filter(r => (r.type || '').toLowerCase().includes(selectedReviewFilter.toLowerCase()));
  }, [reviewsList, selectedReviewFilter]);

  const faqs = [
    {
      category: 'DOCUMENTATION AUDIT',
      badge: 'Checklist',
      q: 'What documents should I prepare before my consultation?',
      a: `Please keep your valid passport copy, updated CV/resume, academic transcripts, language scores (if applicable), and any prior visa correspondence ready so ${displayName} can assess your eligibility accurately.`
    },
    {
      category: 'ESCROW PROTECTION',
      badge: '100% Protected',
      q: 'How does AbroadZen Milestone Escrow protect my payments?',
      a: 'Agreed visa filing and documentation milestones can be protected in escrow until deliverable completion is confirmed. One-off consultations are booked on a Pay & Use basis.'
    },
    {
      category: 'CONSULTATION FORMAT',
      badge: 'Remote & Office',
      q: 'Can I consult remotely from another city or country?',
      a: `Yes, you can send a direct message or request an online video consultation with ${displayName} directly from this profile.`
    }
  ];

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const scrollToSection = (tabKey: 'overview' | 'about' | 'services' | 'countries' | 'reviews' | 'gallery' | 'contact') => {
    setActiveTab(tabKey);
    const el = document.getElementById(`section-${tabKey}`);
    if (el) {
      const modalContainer = el.closest('.overflow-y-auto') as HTMLElement | null;
      if (modalContainer) {
        const containerRect = modalContainer.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const relativeTop = elRect.top - containerRect.top + modalContainer.scrollTop;
        modalContainer.scrollTo({ top: Math.max(0, relativeTop - 85), behavior: 'smooth' });
      } else {
        const y = el.getBoundingClientRect().top + window.pageYOffset - 90;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }
  };

  const visibleCountries = showAllCountries ? expertCountries : expertCountries.slice(0, 6);
  const currentReviewSlide = reviewsList.length > 0 ? reviewsList[reviewSlideIdx % reviewsList.length] : null;
  const shouldTruncateBio = bioText.length > 220;
  const shownBio = !isBioExpanded && shouldTruncateBio ? `${bioText.slice(0, 220).trim()}...` : bioText;

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w: string) => w.charAt(0).toUpperCase())
    .join('') || 'AZ';

  return (
    <div className={`w-full overflow-x-hidden bg-transparent text-[#1b1233] font-sans ${isModal ? 'p-0' : 'min-h-screen py-3 sm:py-6'}`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">

        {/* TOP BREADCRUMBS (Minimal & Clean) */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#675f80] font-medium">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            <a href="/" className="hover:text-[#430f7a] transition-colors">Home</a>
            <span className="text-slate-300">›</span>
            <a href="/find-experts" className="hover:text-[#430f7a] transition-colors">Find Experts</a>
            <span className="text-slate-300">›</span>
            <span className="text-[#1b1233] font-bold truncate max-w-[160px] sm:max-w-none">{displayName}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSaved(!isSaved)}
              className={`px-3 py-1.5 rounded-full border transition-all flex items-center gap-1.5 text-[11px] font-bold cursor-pointer ${
                isSaved ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-white border-[#dccaf7]/80 text-[#430f7a] hover:bg-[#f7f2fe]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            {isModal && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-2.5 py-1.5 rounded-full border border-[#dccaf7]/80 bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-all cursor-pointer font-bold text-xs"
                title="Close"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* HERO BANNER CARD (Scenic Skyline + Overlapping Circular Avatar + Inline Metrics) */}
        <section id="section-overview" className="scroll-mt-24 relative rounded-[20px] sm:rounded-[28px] border border-[#dccaf7]/90 shadow-[0_18px_46px_-18px_rgba(67,15,122,0.18)] overflow-hidden bg-[#f6f8ff]">
          {/* Scenic Skyline Image Layer on Right + Crisp Frosted Fade on Left */}
          <img
            src="/images/hero_landmarks_skyline.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-right opacity-85 pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#f7f8ff] via-[#f4f6fe]/94 sm:via-[#f4f6fe]/88 to-[#f4f6fe]/20 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-white/85 via-transparent to-white/25 pointer-events-none" />

          {/* Top-Right Status Pill */}
          <div className="relative z-10 flex justify-end px-4 pt-3 sm:px-7 sm:pt-5">
            <span className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md border border-amber-200/90 text-[#1b1233] text-[10.5px] sm:text-[11px] font-extrabold px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full shadow-sm">
              <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              <span>{expert.isVerified ? 'Verified Service Provider' : 'Registered Service Provider'}</span>
            </span>
          </div>

          {/* Main Hero Content */}
          <div className="relative z-10 px-4 pb-5 pt-2 sm:px-8 sm:pb-8 flex flex-col md:flex-row items-start md:items-center gap-4 sm:gap-6">
            {/* Overlapping Large Circular Brand Logo */}
            <div className="relative shrink-0">
              <div className="w-20 h-20 sm:w-32 sm:h-32 rounded-full bg-white p-1 sm:p-1.5 border-4 border-white shadow-[0_14px_34px_-10px_rgba(67,15,122,0.28)] overflow-hidden flex items-center justify-center">
                {isValidExpertPhoto(expert.image) ? (
                  <img
                    src={expert.image}
                    alt={displayName}
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => {
                      const imgEl = e.currentTarget as HTMLImageElement;
                      imgEl.style.display = 'none';
                      imgEl.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                <div className={`w-full h-full rounded-full bg-gradient-to-br from-[#064e3b] to-[#00b070] text-white flex flex-col items-center justify-center font-black ${isValidExpertPhoto(expert.image) ? 'hidden' : ''}`}>
                  <span className="text-2xl sm:text-3xl tracking-tight leading-none">{initials}</span>
                </div>
              </div>
              {expert.isVerified && (
                <span
                  className="absolute bottom-0.5 right-0.5 sm:bottom-1.5 sm:right-1.5 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#2563eb] text-white flex items-center justify-center ring-2 sm:ring-4 ring-white shadow-md"
                  title="Verified Provider"
                >
                  <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                </span>
              )}
            </div>

            {/* Center/Left Provider Identity & Metrics */}
            <div className="flex-1 min-w-0 max-w-3xl space-y-2.5 w-full">
              <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-3xl lg:text-[34px] font-extrabold text-[#1b1233] tracking-[-0.025em] leading-tight break-words">
                  {displayName}
                </h1>
                {expert.isVerified && (
                  <BadgeCheck className="w-6 h-6 text-[#2563eb] fill-[#2563eb]/10 shrink-0" />
                )}
                {expert.govReg && (
                  <span className="text-[10.5px] font-extrabold text-[#430f7a] bg-white/90 border border-[#dccaf7] px-2.5 py-0.5 rounded-full">
                    Reg #{expert.govReg}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 border border-[#dccaf7] text-xs font-extrabold text-[#430f7a] shadow-2xs">
                  <Briefcase className="w-3.5 h-3.5 text-[#581db5] shrink-0" />
                  <span>{displayRole}</span>
                </span>
              </div>

              {/* Star Rating & Traveller Recommend Button Row */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                {reviewCount > 0 ? (
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= Math.round(Number(ratingVal) || 5)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-black text-[#1b1233]">
                      {ratingVal}
                    </span>
                    <span className="text-xs font-semibold text-[#675f80]">
                      ({reviewCount} {reviewCount === 1 ? 'Review' : 'Reviews'})
                    </span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                    <span>{expert.isVerified ? 'New • Verified License' : 'New • Active Listing'}</span>
                  </div>
                )}

                {numericExpertId > 0 && (
                  <button
                    type="button"
                    onClick={handleToggleRecommend}
                    disabled={recommendLoading}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                      hasRecommended
                        ? 'bg-[#00a896] text-white border-[#00a896] shadow-sm'
                        : 'bg-white/95 text-[#1b1233] border-[#dccaf7] hover:border-[#00a896] hover:text-[#008f80] shadow-2xs'
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${hasRecommended ? 'fill-white' : ''}`} />
                    <span>{hasRecommended ? 'Recommended' : 'Recommend'}</span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      hasRecommended ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {recommendationPercent}%
                    </span>
                  </button>
                )}
              </div>

              {/* 5-Metric Inline Row */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 pt-2 max-w-4xl">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200/90 text-emerald-600 flex items-center justify-center shrink-0">
                    <ThumbsUp className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-[#1b1233] leading-tight">
                      {recommendationPercent}%
                    </div>
                    <div className="text-[11px] font-medium text-[#675f80] truncate">
                      Recommended ({recommendCount})
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-[#1b1233] leading-tight">
                      {realClientsCount > 0 ? `${realClientsCount}+` : 'Active'}
                    </div>
                    <div className="text-[11px] font-medium text-[#675f80] truncate">
                      {realClientsCount > 0 ? 'Bookings' : 'On AbroadZen'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200/80 text-[#2563eb] flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-[#1b1233] leading-tight">
                      {expertCountries.length > 0 ? `${expertCountries.length}` : 'Global'}
                    </div>
                    <div className="text-[11px] font-medium text-[#675f80] truncate">Countries</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#f7f2fe] border border-[#dccaf7] text-[#581db5] flex items-center justify-center shrink-0">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-[#1b1233] leading-tight">
                      {experienceText}
                    </div>
                    <div className="text-[11px] font-medium text-[#675f80] truncate">Experience</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 col-span-2 sm:col-span-1">
                  <div className="w-8 h-8 rounded-xl bg-[#e2f7ee] border border-[#00b070]/30 text-[#008f5a] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-[#1b1233] leading-snug">
                      {displayLocation}
                    </div>
                    <div className="text-[11px] font-medium text-[#675f80] truncate">Location</div>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] font-medium text-[#4b4268] leading-relaxed line-clamp-2 max-w-2xl pt-1">
                {bioText}
              </p>
            </div>
          </div>
        </section>

        {/* HORIZONTAL PILL NAVIGATION BAR + SHARE PROFILE */}
        <div className="sticky top-2 sm:top-3 z-30 bg-white/95 backdrop-blur-xl rounded-[14px] sm:rounded-[20px] border border-[#dccaf7]/80 px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-[0_12px_34px_-14px_rgba(67,15,122,0.16)] flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview' as const, label: 'Overview', icon: Sparkles },
              { id: 'about' as const, label: 'About', icon: Building2 },
              { id: 'services' as const, label: 'Services', icon: Briefcase },
              { id: 'countries' as const, label: 'Countries', icon: Globe },
              { id: 'reviews' as const, label: `Reviews (${reviewCount})`, icon: Star },
              { id: 'gallery' as const, label: 'Gallery', icon: Images },
              { id: 'contact' as const, label: 'Contact', icon: Mail },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => scrollToSection(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] text-white shadow-[0_6px_16px_-4px_rgba(88,29,181,0.45)]'
                      : 'text-[#4b4268] hover:text-[#430f7a] hover:bg-[#f7f2fe]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="relative inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:brightness-110 text-white text-xs font-bold shadow-sm transition-all shrink-0 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{copied ? 'Link Copied!' : 'Share Profile'}</span>
            <span className="sm:hidden">{copied ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        {/* MAIN 2-COLUMN BODY GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* LEFT MAIN COLUMN (8 COLS) */}
          <div className="lg:col-span-8 space-y-6">

            {/* 1. ABOUT PROVIDER CARD */}
            <section id="section-about" className="scroll-mt-24 bg-white rounded-[24px] border border-[#dccaf7]/80 p-6 sm:p-7 shadow-[0_14px_38px_-18px_rgba(67,15,122,0.12)]">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#1b1233] tracking-tight">
                      About {displayName}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4b4268] leading-relaxed mt-2.5 whitespace-pre-line font-medium">
                      {shownBio}
                    </p>
                  </div>

                  <div className="space-y-2 pt-1">
                    {[
                      'Transparent Milestone Process',
                      'Direct Consultation & Eligibility Support',
                      'Escrow-Protected Service Delivery',
                      expert.govReg ? `Registered Credential (${expert.govReg})` : 'Verified Platform Member'
                    ].map((point, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold text-[#1b1233]">
                        <span className="w-5 h-5 rounded-full bg-[#e2f7ee] text-[#008f5a] flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>

                  {shouldTruncateBio && (
                    <button
                      type="button"
                      onClick={() => setIsBioExpanded(prev => !prev)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#dccaf7] hover:border-[#581db5] bg-white hover:bg-[#f7f2fe] text-[#430f7a] text-xs font-bold transition-all cursor-pointer"
                    >
                      <span>{isBioExpanded ? 'Show Less' : 'Read More'}</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isBioExpanded ? 'rotate-180' : ''}`} />
                    </button>
                  )}
                </div>

                {/* Highlighted AbroadZen Trust / 100% Milestone Escrow Panel */}
                <div className="md:col-span-5">
                  <div className="rounded-[20px] bg-gradient-to-br from-[#064e3b] via-[#047857] to-[#430f7a] text-white border-2 border-[#34d399]/60 p-5 space-y-3.5 shadow-[0_18px_38px_-14px_rgba(4,120,87,0.45)]">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#d1fae5] bg-white/15 px-2.5 py-1 rounded-full border border-white/25 backdrop-blur-xs">
                        AbroadZen Trust
                      </span>
                      <div className="w-8 h-8 rounded-full bg-white/15 border border-white/25 flex items-center justify-center">
                        <ShieldCheck className="w-4.5 h-4.5 text-[#6ee7b7]" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white tracking-tight">100% Milestone Escrow</h3>
                      <p className="text-[11px] text-emerald-50/95 font-medium mt-1 leading-relaxed">
                        Agreed service milestones are safeguarded in escrow and released only on completed stages. Individual consultations are Pay &amp; Use.
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-white/20 flex items-center justify-between text-[11px] font-bold text-emerald-50">
                      <span>Languages</span>
                      <span className="text-white truncate max-w-[160px]">{expertLanguages.join(', ')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. AREAS OF EXPERTISE & COUNTRIES WE SERVE (2-Column Split Cards) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Areas of Expertise */}
              <section className="bg-white rounded-[24px] border border-[#dccaf7]/80 p-6 shadow-[0_14px_38px_-18px_rgba(67,15,122,0.12)] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
                    <h3 className="text-base font-extrabold text-[#1b1233] tracking-tight">Areas of Expertise</h3>
                  </div>
                  <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#430f7a] bg-[#f7f2fe] border border-[#dccaf7]/80 px-2.5 py-0.5 rounded-full">
                    Specialities
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {expertTags.map((tag: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-3.5 py-1.5 rounded-full bg-[#f7f2fe] border border-[#dccaf7]/80 text-[#430f7a] text-xs font-bold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </section>

              {/* Countries We Serve */}
              <section id="section-countries" className="scroll-mt-24 bg-white rounded-[24px] border border-[#dccaf7]/80 p-6 shadow-[0_14px_38px_-18px_rgba(67,15,122,0.12)] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#2563eb] shrink-0" />
                    <h3 className="text-base font-extrabold text-[#1b1233] tracking-tight">Countries We Serve</h3>
                  </div>
                  {expertCountries.length > 0 && (
                    <span className="text-[11px] font-extrabold text-[#430f7a] bg-[#f7f2fe] border border-[#dccaf7] px-2.5 py-0.5 rounded-full">
                      {expertCountries.length}
                    </span>
                  )}
                </div>

                {expertCountries.length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {visibleCountries.map((cName: string, idx: number) => {
                        const code = resolveCountryFlagCode(cName);
                        return (
                          <div
                            key={idx}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#dccaf7]/70 bg-[#faf8fd] text-xs font-bold text-[#1b1233]"
                          >
                            {code ? (
                              <img
                                src={`https://flagcdn.com/w40/${code}.png`}
                                alt={cName}
                                className="w-4 h-3 object-cover rounded-[2px] border border-slate-200 shrink-0"
                                loading="lazy"
                              />
                            ) : (
                              <Globe className="w-3.5 h-3.5 text-[#581db5] shrink-0" />
                            )}
                            <span>{cName}</span>
                          </div>
                        );
                      })}
                    </div>

                    {expertCountries.length > 6 && (
                      <div className="pt-1 text-center">
                        <button
                          type="button"
                          onClick={() => setShowAllCountries(prev => !prev)}
                          className="text-xs font-bold text-[#581db5] hover:text-[#430f7a] hover:underline cursor-pointer"
                        >
                          {showAllCountries ? 'Show fewer countries' : `View All Countries (${expertCountries.length}) →`}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-[#675f80] font-medium bg-[#faf8fd] p-3.5 rounded-2xl border border-[#dccaf7]/50">
                    Serving global destinations upon consultation. Contact directly for your target country.
                  </p>
                )}
              </section>
            </div>

            {/* 3. OUR SERVICES & PUBLISHED OFFERS CARD */}
            <section id="section-services" className="scroll-mt-24 bg-white rounded-[24px] border border-[#dccaf7]/80 p-6 sm:p-7 shadow-[0_14px_38px_-18px_rgba(67,15,122,0.12)] space-y-5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#f7f2fe] border border-[#dccaf7] text-[#430f7a] flex items-center justify-center">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#1b1233] tracking-tight">Our Services &amp; Offers</h2>
                    <p className="text-xs text-[#675f80] font-medium">Real active classifieds, work permit offers &amp; advisory packages published by {displayName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setQuoteModalOpen(true)}
                  className="text-xs font-bold text-[#581db5] hover:text-[#430f7a] hover:underline cursor-pointer shrink-0"
                >
                  Request Custom Service →
                </button>
              </div>

              {combinedOfferings.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {combinedOfferings.map((item) => (
                    <div
                      key={item.id}
                      className="group rounded-2xl border border-[#dccaf7]/80 bg-[#faf8fd] hover:bg-white hover:border-[#581db5]/60 hover:shadow-[0_14px_32px_-14px_rgba(67,15,122,0.2)] transition-all overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-32 w-full bg-gradient-to-br from-[#430f7a] via-[#581db5] to-[#00a878] overflow-hidden">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              loading="lazy"
                              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-white/80">
                              <Globe className="w-8 h-8" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#1b1233]/70 via-transparent to-transparent pointer-events-none" />
                          <span className="absolute top-2.5 left-2.5 bg-white/95 text-[#430f7a] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs truncate max-w-[160px]">
                            {item.tag}
                          </span>
                        </div>
                        <div className="p-4 space-y-1.5">
                          <h4 className="text-sm font-extrabold text-[#1b1233] line-clamp-2 group-hover:text-[#581db5] transition-colors">
                            {item.title}
                          </h4>
                          {item.desc && (
                            <p className="text-xs text-[#675f80] line-clamp-2 font-medium leading-relaxed">
                              {item.desc}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-2 border-t border-[#f1eef9] flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-[#008f5a] truncate">{item.price}</span>
                        {item.href ? (
                          <a
                            href={item.href}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#430f7a] hover:underline shrink-0"
                          >
                            <span>View Details</span>
                            <ArrowRight className="w-3 h-3" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPaymentModalOpen(true)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#430f7a] hover:underline shrink-0 cursor-pointer"
                          >
                            <span>Book Now</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center rounded-2xl border border-dashed border-[#dccaf7] bg-[#faf8fd] space-y-3">
                  <Briefcase className="w-8 h-8 text-[#9a6bdc] mx-auto" />
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1b1233]">Custom Visa &amp; Consultation Services</h3>
                    <p className="text-xs text-[#675f80] font-medium max-w-md mx-auto mt-1">
                      This provider hasn&apos;t listed fixed packages yet. Send a message with your destination &amp; visa goals for a tailored quote.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuoteModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Request Quote from {displayName}</span>
                  </button>
                </div>
              )}
            </section>

            {/* 4. REVIEWS & RATINGS BREAKDOWN */}
            <section id="section-reviews" className="scroll-mt-24 bg-white rounded-[24px] border border-[#dccaf7]/80 p-6 sm:p-7 shadow-[0_14px_38px_-18px_rgba(67,15,122,0.12)] space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#1b1233] tracking-tight">Reviews &amp; Ratings</h2>
                  <p className="text-xs text-[#675f80] font-medium mt-0.5">Verified client feedback from AbroadZen bookings.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1b1233] hover:bg-[#430f7a] text-white text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto"
                >
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>Write a Review</span>
                </button>
              </div>

              <div className="bg-[#faf8fd] rounded-2xl p-5 border border-[#dccaf7]/60 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-4 text-center sm:text-left sm:border-r sm:border-[#dccaf7]/60 sm:pr-5">
                  <div className="text-4xl font-black text-[#1b1233] tracking-tight">
                    {reviewCount > 0 ? ratingVal : 'New'}
                  </div>
                  <div className="flex items-center justify-center sm:justify-start text-amber-400 gap-1 my-1.5">
                    {[1, 2, 3, 4, 5].map(i => (
                      <Star key={i} className={`w-4 h-4 ${reviewCount > 0 && i <= Math.round(Number(ratingVal) || 5) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                    ))}
                  </div>
                  <p className="text-xs font-semibold text-[#675f80]">
                    {reviewCount > 0 ? `Based on ${reviewCount} verified ${reviewCount === 1 ? 'review' : 'reviews'}` : 'No client reviews yet'}
                  </p>
                </div>

                <div className="sm:col-span-8 space-y-2">
                  {ratingBreakdown.map(item => (
                    <div key={item.star} className="flex items-center gap-3 text-xs">
                      <span className="w-12 text-[#675f80] font-semibold shrink-0">{item.star}</span>
                      <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full transition-all duration-500" style={{ width: `${item.pct}%` }} />
                      </div>
                      <span className="w-8 text-right font-bold text-[#1b1233]">{item.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {reviewCount > 0 && reviewFilterOptions.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {reviewFilterOptions.map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSelectedReviewFilter(f)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        selectedReviewFilter === f
                          ? 'bg-[#430f7a] text-white'
                          : 'bg-[#f7f2fe] text-[#430f7a] hover:bg-[#eee3fc]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}

              {reviewCount > 0 ? (
                <div className="space-y-3">
                  {filteredReviews.map(rev => (
                    <div key={rev.id} className="border border-[#dccaf7]/70 rounded-2xl p-4 bg-white space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-[#1b1233]">{rev.author}</span>
                          {rev.verified && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#008f5a] bg-[#e2f7ee] px-2 py-0.5 rounded-full">
                              <CheckCircle className="w-2.5 h-2.5" /> Verified
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#675f80] font-medium">{rev.date}</span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-400">
                        {[...Array(Math.min(5, Math.max(1, rev.rating || 5)))].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                      <p className="text-xs text-[#4b4268] leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border border-dashed border-[#dccaf7] rounded-2xl p-8 text-center space-y-3 bg-[#faf8fd]">
                  <MessageCircle className="w-7 h-7 text-amber-500 mx-auto" />
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1b1233]">No client reviews yet</h3>
                    <p className="text-xs text-[#675f80] max-w-sm mx-auto mt-1">
                      Have you consulted with {displayName}? Share honest feedback to help future travellers.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(true)}
                    className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-sm cursor-pointer"
                  >
                    <Star className="w-3.5 h-3.5 fill-white" />
                    <span>Be the first to review</span>
                  </button>
                </div>
              )}
            </section>

            {/* 5. GALLERY & OFFICIAL CREDENTIALS */}
            <section id="section-gallery" className="scroll-mt-24 bg-white rounded-[24px] border border-[#dccaf7]/80 p-6 sm:p-7 shadow-[0_14px_38px_-18px_rgba(67,15,122,0.12)] space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-[#f1eef9] pb-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#1b1233] tracking-tight">Gallery &amp; Official Credentials</h2>
                  <p className="text-xs text-[#675f80] mt-0.5">Verified credentials &amp; Escrow backing on AbroadZen.</p>
                </div>
              </div>

              {galleryImages.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                  {galleryImages.map((img, idx) => (
                    <div key={idx} className="group relative rounded-2xl overflow-hidden aspect-4/3 bg-slate-900 border border-[#dccaf7]/70">
                      <img src={img.url} alt={img.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <div className="rounded-2xl border border-[#dccaf7]/70 p-4 bg-[#faf8fd] flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#430f7a] text-white flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-extrabold uppercase text-[#675f80] block">Registration</span>
                      <span className="text-xs font-extrabold text-[#1b1233] truncate block">
                        {expert.govReg ? `Reg: ${expert.govReg}` : 'Registered Provider'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#dccaf7]/70 p-4 bg-[#faf8fd] flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#008f5a] text-white flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-extrabold uppercase text-[#675f80] block">Payment Security</span>
                      <span className="text-xs font-extrabold text-[#1b1233] truncate block">Milestone Escrow</span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#dccaf7]/70 p-4 bg-[#faf8fd] flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#581db5] text-white flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-extrabold uppercase text-[#675f80] block">Office Location</span>
                      <span className="text-xs font-extrabold text-[#1b1233] truncate block">{displayLocation}</span>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* 6. FAQS */}
            <section id="section-faqs" className="scroll-mt-24 bg-white rounded-[24px] border border-[#dccaf7]/80 p-6 sm:p-7 shadow-[0_14px_38px_-18px_rgba(67,15,122,0.12)] space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#1b1233] tracking-tight">Frequently Asked Questions</h2>
              <div className="space-y-2.5">
                {faqs.map((faq, idx) => {
                  const isOpen = expandedFaq === idx;
                  return (
                    <div key={idx} className="border border-[#dccaf7]/70 rounded-2xl overflow-hidden bg-[#faf8fd]/60">
                      <button
                        type="button"
                        onClick={() => setExpandedFaq(isOpen ? null : idx)}
                        className="w-full text-left p-4 flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <span className="text-xs sm:text-sm font-extrabold text-[#1b1233]">{faq.q}</span>
                        <ChevronDown className={`w-4 h-4 text-[#430f7a] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 text-xs text-[#4b4268] leading-relaxed border-t border-[#f1eef9] pt-2.5 bg-white">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* RIGHT STICKY SIDEBAR (4 COLS — 4 Stacked Cards Matching Mockup) */}
          <aside id="section-contact" className="lg:col-span-4 space-y-5 lg:sticky lg:top-20 scroll-mt-24">

            {/* 1. QUICK CONTACT CARD */}
            <div className="bg-white rounded-[24px] border border-[#dccaf7]/80 p-6 shadow-[0_14px_38px_-18px_rgba(67,15,122,0.14)] space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#f7f2fe] border border-[#dccaf7] text-[#430f7a] flex items-center justify-center shrink-0">
                  <Headphones className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#1b1233] leading-tight">Quick Contact</h3>
                  <p className="text-xs text-[#675f80] font-medium mt-0.5">Get expert advice for your immigration needs</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setQuoteModalOpen(true)}
                  className="w-full bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:brightness-110 text-white font-bold text-xs py-3 px-3 rounded-xl shadow-[0_6px_16px_-4px_rgba(88,29,181,0.45)] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>Send Message</span>
                </button>

                {expert.phone ? (
                  <a
                    href={`tel:${expert.phone.replace(/\s+/g, '')}`}
                    className="w-full bg-white hover:bg-[#f7f2fe] border border-[#dccaf7] text-[#1b1233] font-bold text-xs py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-center"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#430f7a] shrink-0" />
                    <span>Call Now</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPaymentModalOpen(true)}
                    className="w-full bg-white hover:bg-[#f7f2fe] border border-[#dccaf7] text-[#1b1233] font-bold text-xs py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#430f7a] shrink-0" />
                    <span>Book Session</span>
                  </button>
                )}
              </div>

              <div className="pt-3 border-t border-[#f1eef9] space-y-2 text-xs">
                <div className="flex items-center justify-between text-[#675f80]">
                  <span className="font-medium">Location</span>
                  <span className="font-bold text-[#1b1233] truncate max-w-[170px]">{displayLocation}</span>
                </div>
                <div className="flex items-center justify-between text-[#675f80]">
                  <span className="font-medium">Consultation Fee</span>
                  <span className="font-extrabold text-[#430f7a]">
                    {getConsultationPricingBreakdown({
                      consultationFee: expert.consultationFee ?? expert.hourlyRate ?? 0,
                      consultationCurrency: expert.consultationCurrency || 'EUR',
                      expert
                    }).totalSummaryLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#675f80]">
                  <span className="font-medium">Consultation</span>
                  <span className="font-bold text-[#1b1233]">Video &amp; In-Person</span>
                </div>
              </div>
            </div>

            {/* 2. VERIFIED SERVICE PROVIDER BADGE CARD */}
            <div className="bg-white rounded-[24px] border border-[#dccaf7]/80 p-5 shadow-[0_14px_38px_-18px_rgba(67,15,122,0.12)] flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#e2f7ee] border border-[#00b070]/25 text-[#008f5a] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-extrabold text-[#1b1233]">
                  {expert.isVerified ? 'Verified Service Provider' : 'Registered Provider'}
                </h4>
                <p className="text-xs text-[#675f80] font-medium mt-0.5">
                  {expert.isVerified ? 'Background verified by AbroadZen' : 'Active directory listing on AbroadZen'}
                </p>
              </div>
            </div>

            {/* 3. PROVIDER STATS CARD (100% Real Data Only) */}
            <div className="bg-white rounded-[24px] border border-[#dccaf7]/80 p-5 shadow-[0_14px_38px_-18px_rgba(67,15,122,0.12)] space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-[#1b1233]">Provider Stats</h4>
                <button
                  type="button"
                  onClick={() => scrollToSection('services')}
                  className="text-xs font-bold text-[#581db5] hover:underline cursor-pointer"
                >
                  View Services →
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center divide-x divide-[#f1eef9]">
                <div>
                  <div className="text-base font-black text-[#1b1233] tabular-nums">{realClientsCount}</div>
                  <div className="text-[10px] font-bold text-[#675f80] mt-0.5">Bookings</div>
                </div>
                <div className="pl-1">
                  <div className="text-base font-black text-[#1b1233] tabular-nums">{ratingVal}</div>
                  <div className="text-[10px] font-bold text-[#675f80] mt-0.5">Rating</div>
                </div>
                <div className="pl-1">
                  <div className="text-base font-black text-[#1b1233] tabular-nums">{expertCountries.length}</div>
                  <div className="text-[10px] font-bold text-[#675f80] mt-0.5">Countries</div>
                </div>
                <div className="pl-1">
                  <div className="text-base font-black text-[#1b1233] tabular-nums">{combinedOfferings.length}</div>
                  <div className="text-[10px] font-bold text-[#675f80] mt-0.5">Offers</div>
                </div>
              </div>
            </div>

            {/* 4. CLIENT REVIEWS CAROUSEL CARD (Real Reviews or Authentic Empty State) */}
            <div className="bg-white rounded-[24px] border border-[#dccaf7]/80 p-5 shadow-[0_14px_38px_-18px_rgba(67,15,122,0.12)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Quote className="w-4 h-4 text-[#2563eb]" />
                  <h4 className="text-sm font-extrabold text-[#1b1233]">Client Reviews</h4>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection('reviews')}
                  className="text-xs font-bold text-[#581db5] hover:underline cursor-pointer"
                >
                  View All Reviews →
                </button>
              </div>

              {currentReviewSlide ? (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-[#faf8fd] border border-[#dccaf7]/60 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#1b1233] truncate">{currentReviewSlide.author}</span>
                      <span className="text-[10px] font-semibold text-[#675f80] shrink-0">{currentReviewSlide.date}</span>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(Math.min(5, Math.max(1, currentReviewSlide.rating || 5)))].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs text-[#4b4268] italic leading-relaxed line-clamp-4">
                      &ldquo;{currentReviewSlide.comment}&rdquo;
                    </p>
                  </div>

                  {reviewsList.length > 1 && (
                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => setReviewSlideIdx(prev => (prev - 1 + reviewsList.length) % reviewsList.length)}
                        className="p-1.5 rounded-full border border-[#dccaf7] text-[#430f7a] hover:bg-[#f7f2fe] cursor-pointer"
                        aria-label="Previous Review"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <div className="flex items-center gap-1.5">
                        {reviewsList.slice(0, 5).map((_, idx) => (
                          <span
                            key={idx}
                            className={`h-1.5 rounded-full transition-all ${
                              idx === (reviewSlideIdx % reviewsList.length) ? 'w-4 bg-[#581db5]' : 'w-1.5 bg-[#dccaf7]'
                            }`}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setReviewSlideIdx(prev => (prev + 1) % reviewsList.length)}
                        className="p-1.5 rounded-full border border-[#dccaf7] text-[#430f7a] hover:bg-[#f7f2fe] cursor-pointer"
                        aria-label="Next Review"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-[#faf8fd] border border-dashed border-[#dccaf7] text-center space-y-2.5">
                  <p className="text-xs font-bold text-[#1b1233]">No client reviews yet</p>
                  <p className="text-[11px] text-[#675f80]">Reviews appear here once clients complete bookings.</p>
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#581db5] hover:underline cursor-pointer"
                  >
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>Write the first review</span>
                  </button>
                </div>
              )}
            </div>

          </aside>
        </div>
      </div>

      {/* MODALS */}
      <RequestQuoteModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        targetExpertId={typeof expert.id === 'number' ? expert.id : parseInt(String(expert.id).replace(/\D/g, '')) || 0}
        targetExpertName={displayName}
        targetExpertEmail={expert.email || ''}
        defaultCountry={expertCountries[0] || 'Canada'}
        consultationFee={expert.consultationFee ?? expert.hourlyRate ?? 0}
        consultationCurrency={expert.consultationCurrency || 'EUR'}
        budgetRanges={Array.isArray(expert.budgetRanges) ? expert.budgetRanges : []}
        isPremiumConsultant={Boolean(expert.isPremium)}
      />

      <ReviewRatingModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        expertId={typeof expert.id === 'number' ? expert.id : parseInt(String(expert.id).replace(/\D/g, '')) || 0}
        expertName={displayName}
        onSuccess={() => {
          if (numericExpertId > 0) {
            fetch(`/api/reviews?expertId=${numericExpertId}`)
              .then(res => res.json())
              .then(data => {
                if (data.success && Array.isArray(data.reviews)) {
                  const formatted = data.reviews.map((r: any) => ({
                    id: r.id,
                    author: r.seeker_name || 'Verified Client',
                    date: r.created_at ? new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently',
                    rating: Number(r.rating) || 5,
                    type: r.tags || 'Visa Consultation',
                    verified: Boolean(r.is_verified_transaction),
                    comment: r.feedback || ''
                  }));
                  setReviewsList(formatted);
                }
              })
              .catch(() => {});
          }
        }}
      />

      <DisputeReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        targetType="provider"
        targetId={String(expert.id)}
        targetName={displayName}
      />

      <PaymentCheckoutModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        expertId={typeof expert.id === 'number' ? expert.id : parseInt(String(expert.id).replace(/\D/g, '')) || 0}
        expertName={displayName}
        expertEmail={expert.email || ''}
        hourlyRate={Number(expert.consultationFee ?? expert.hourlyRate) || 0}
        consultationFee={expert.consultationFee ?? expert.hourlyRate ?? 0}
        consultationCurrency={expert.consultationCurrency || 'EUR'}
        isPremiumConsultant={Boolean(expert.isPremium)}
        visaCategory={displayRole}
      />
    </div>
  );
}
