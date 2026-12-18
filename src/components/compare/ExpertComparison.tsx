import React, { useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  Star,
  Clock,
  Globe,
  MapPin,
  ShieldCheck,
  X,
  ExternalLink,
  Check,
  Scale,
  Sparkles,
  Plus,
  Search,
  BadgeCheck,
  ArrowRight,
  Compass,
} from "lucide-react";

export interface ComparedExpert {
  id: string;
  name: string;
  businessName?: string;
  avatar?: string;
  role: string;
  license: string;
  licenseType: string;
  isVerified?: boolean;
  isPremium?: boolean;
  experienceYears: string;
  rating: number;
  reviewCount: number;
  hourlyRate: string;
  responseTime: string;
  successRate: string;
  specializations: string[];
  countries?: string[];
  languages: string[];
  location: string;
  escrowProtected: boolean;
  profileUrl: string;
}

export interface DirectoryExpertOption {
  id: string;
  name: string;
  role: string;
  city: string;
  image?: string;
  isVerified?: boolean;
}

interface Props {
  experts: ComparedExpert[];
  directoryExperts?: DirectoryExpertOption[];
  onRemove?: (id: string) => void;
  onAdd?: (expert: any) => void;
}

function getInitials(name: string) {
  return (
    String(name || "AZ")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join("") || "AZ"
  );
}

export function ExpertComparison({
  experts,
  directoryExperts = [],
  onRemove,
  onAdd,
}: Props) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchAddQuery, setSearchAddQuery] = useState("");

  const maxSlots = 4;
  const emptySlotsCount = Math.max(0, maxSlots - (experts?.length || 0));

  const availableToAdd = useMemo(() => {
    const q = searchAddQuery.trim().toLowerCase();
    return directoryExperts.filter(
      (de) =>
        !experts.some((exp) => exp.id.toLowerCase() === de.id.toLowerCase()) &&
        (!q ||
          de.name.toLowerCase().includes(q) ||
          de.role.toLowerCase().includes(q) ||
          de.city.toLowerCase().includes(q))
    );
  }, [directoryExperts, experts, searchAddQuery]);

  // Build real consultant comparison pairs from live database experts (zero fake profiles)
  const livePairs = useMemo(() => {
    if (directoryExperts.length < 2) return [];
    const pairs: Array<{ title: string; a: DirectoryExpertOption; b: DirectoryExpertOption }> = [];
    for (let i = 0; i + 1 < directoryExperts.length && pairs.length < 3; i += 2) {
      pairs.push({
        title: directoryExperts[i].role || "Immigration & Visa",
        a: directoryExperts[i],
        b: directoryExperts[i + 1],
      });
    }
    return pairs;
  }, [directoryExperts]);

  return (
    <div className="w-full space-y-6 sm:space-y-8 font-sans text-[#1b1233]">
      {/* Breadcrumb Navigation matching Landing/Profile */}
      <div className="flex items-center justify-between gap-3 text-xs text-[#675f80] font-medium">
        <div className="flex items-center gap-1.5 flex-wrap">
          <a href="/" className="hover:text-[#430f7a] transition-colors">
            Home
          </a>
          <span className="text-slate-300">›</span>
          <a href="/find-experts" className="hover:text-[#430f7a] transition-colors">
            Find Experts
          </a>
          <span className="text-slate-300">›</span>
          <span className="text-[#1b1233] font-bold">Compare Consultants</span>
        </div>

        <a
          href="/find-experts"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#dccaf7] hover:border-[#581db5] text-[#430f7a] font-bold text-xs shadow-2xs transition-all hover:bg-[#f7f2fe]"
        >
          <span>Browse All Experts</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* 1. Editorial Landing-Style Hero Header */}
      <section className="relative rounded-[28px] border border-[#dccaf7]/90 shadow-[0_20px_50px_-20px_rgba(67,15,122,0.18)] overflow-hidden bg-[#f6f8ff]">
        <img
          src="/images/hero_landmarks_skyline.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-75 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#f7f8ff] via-[#f4f6fe]/92 to-[#f4f6fe]/45 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-transparent to-white/30 pointer-events-none" />

        <div className="relative z-10 px-5 py-7 sm:px-10 sm:py-10 text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-[#dccaf7] text-[#430f7a] text-[11px] font-extrabold uppercase tracking-wider shadow-2xs">
            <Scale className="w-3.5 h-3.5 text-[#581db5]" />
            <span>Side-by-Side Comparison</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#1b1233] tracking-[-0.025em] leading-tight">
            Compare Immigration &amp;{" "}
            <span
              className="italic font-semibold text-[#581db5]"
              style={{ fontFamily: "'Fraunces', Georgia, serif" }}
            >
              Visa Experts
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-[#4b4268] max-w-2xl mx-auto leading-relaxed font-medium">
            Evaluate registered consultants side-by-side by regulatory credentials, areas of expertise, Pay &amp; Use consultation fees, destinations covered, and milestone escrow protection.
          </p>
        </div>
      </section>

      {/* 2. Top Consultant Slots Row */}
      <section className="bg-white/95 backdrop-blur-sm rounded-[28px] border border-[#dccaf7]/80 p-5 sm:p-6 shadow-[0_16px_40px_-18px_rgba(67,15,122,0.12)]">
        <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00b070]" />
            <h2 className="text-sm sm:text-base font-extrabold text-[#1b1233]">
              Selected Consultants ({experts.length} / {maxSlots})
            </h2>
          </div>
          {experts.length < maxSlots && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#430f7a] hover:text-[#581db5] bg-[#f7f2fe] hover:bg-[#efe6fd] border border-[#dccaf7] px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Consultant</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {experts.map((exp) => (
            <div
              key={exp.id}
              className="relative bg-gradient-to-b from-[#faf8ff] to-white border border-[#dccaf7]/90 rounded-[22px] p-5 flex flex-col items-center text-center group hover:border-[#892dd8] hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-16px_rgba(88,29,181,0.28)] transition-all"
            >
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(exp.id)}
                  className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white border border-[#dccaf7]/80 text-[#675f80] hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                  title="Remove from comparison"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <div className="w-16 h-16 rounded-full p-1 bg-white border border-[#dccaf7] shadow-[0_8px_20px_-8px_rgba(88,29,181,0.3)] mb-3 overflow-hidden flex items-center justify-center">
                {exp.avatar ? (
                  <img
                    src={exp.avatar}
                    alt={exp.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-[#430f7a] via-[#581db5] to-[#6c22c3] text-white font-extrabold text-sm flex items-center justify-center">
                    {getInitials(exp.name)}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center gap-1.5 max-w-full">
                <h3 className="font-extrabold text-[#1b1233] text-sm line-clamp-1">
                  {exp.name}
                </h3>
                {exp.isVerified && (
                  <BadgeCheck className="w-4 h-4 text-[#2563eb] fill-[#2563eb]/10 shrink-0" />
                )}
              </div>

              <p className="text-[11px] text-[#675f80] font-semibold line-clamp-1 mt-0.5">
                {exp.role}
              </p>

              <span
                className={`mt-2.5 inline-flex items-center gap-1 text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                  exp.isVerified
                    ? "bg-[#e2f7ee] text-[#008f5a] border-[#00b070]/25"
                    : "bg-[#f7f2fe] text-[#430f7a] border-[#dccaf7]"
                }`}
              >
                <ShieldCheck className="w-3 h-3" />
                <span>{exp.licenseType || "Registered Provider"}</span>
              </span>
            </div>
          ))}

          {Array.from({ length: emptySlotsCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setShowAddModal(true)}
              className="border-2 border-dashed border-[#dccaf7] hover:border-[#581db5] bg-[#faf8ff]/50 hover:bg-[#f7f2fe] rounded-[22px] p-6 flex flex-col items-center justify-center gap-2.5 text-[#675f80] hover:text-[#430f7a] transition-all cursor-pointer min-h-[164px] group"
            >
              <div className="w-11 h-11 rounded-full bg-white border border-[#dccaf7] group-hover:border-[#581db5] group-hover:bg-gradient-to-br group-hover:from-[#430f7a] group-hover:to-[#6c22c3] flex items-center justify-center text-[#581db5] group-hover:text-white transition-all shadow-2xs">
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-xs font-extrabold text-[#430f7a]">
                + Add Expert to Compare
              </span>
              <span className="text-[11px] text-[#675f80] font-medium">
                Compare up to 4 providers
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Side-by-Side Detailed Matrix */}
      {experts.length > 0 ? (
        <section className="bg-white rounded-[28px] border border-[#dccaf7]/85 shadow-[0_20px_50px_-20px_rgba(67,15,122,0.14)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[680px] table-fixed">
              <thead>
                <tr className="bg-gradient-to-r from-[#faf8ff] via-[#f7f2fe] to-[#faf8ff] border-b border-[#dccaf7]/80">
                  <th className="p-4 sm:p-5 w-48 sm:w-56 font-extrabold text-[11px] uppercase tracking-wider text-[#430f7a] border-r border-[#dccaf7]/70 text-left">
                    Comparison Criteria
                  </th>
                  {experts.map((exp, idx) => (
                    <th
                      key={exp.id}
                      className={`p-4 sm:p-5 align-top text-center ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      <div className="font-extrabold text-[#1b1233] text-sm sm:text-base line-clamp-1">
                        {exp.name}
                      </div>
                      <div className="text-[11px] text-[#675f80] font-semibold line-clamp-1 mt-0.5">
                        {exp.role}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="text-xs sm:text-sm divide-y divide-[#eee3fc]">
                {/* Verification & Registration */}
                <tr className="hover:bg-[#faf8ff]/60 transition-colors">
                  <td className="p-4 sm:p-5 font-bold text-[#1b1233] bg-[#faf8ff]/80 border-r border-[#dccaf7]/70 text-left">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#f7f2fe] border border-[#dccaf7] text-[#581db5] flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4" />
                      </div>
                      <span>Credential Status</span>
                    </div>
                  </td>
                  {experts.map((exp, idx) => (
                    <td
                      key={exp.id}
                      className={`p-4 sm:p-5 align-middle text-center ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      <div className="flex flex-col items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-extrabold rounded-full border ${
                            exp.isVerified
                              ? "bg-[#e2f7ee] text-[#008f5a] border-[#00b070]/25"
                              : "bg-[#f7f2fe] text-[#430f7a] border-[#dccaf7]"
                          }`}
                        >
                          <ShieldCheck className="w-3 h-3" />
                          {exp.licenseType || "Registered Provider"}
                        </span>
                        <span className="text-[#675f80] font-semibold text-[11px]">
                          {exp.license}
                        </span>
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Experience */}
                <tr className="hover:bg-[#faf8ff]/60 transition-colors">
                  <td className="p-4 sm:p-5 font-bold text-[#1b1233] bg-[#faf8ff]/80 border-r border-[#dccaf7]/70 text-left">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#f7f2fe] border border-[#dccaf7] text-[#581db5] flex items-center justify-center shrink-0">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <span>Experience</span>
                    </div>
                  </td>
                  {experts.map((exp, idx) => (
                    <td
                      key={exp.id}
                      className={`p-4 sm:p-5 font-extrabold text-[#1b1233] align-middle text-center ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      {exp.experienceYears || "Registered"}
                    </td>
                  ))}
                </tr>

                {/* Rating & Reviews */}
                <tr className="hover:bg-[#faf8ff]/60 transition-colors">
                  <td className="p-4 sm:p-5 font-bold text-[#1b1233] bg-[#faf8ff]/80 border-r border-[#dccaf7]/70 text-left">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                      </div>
                      <span>Rating &amp; Reviews</span>
                    </div>
                  </td>
                  {experts.map((exp, idx) => (
                    <td
                      key={exp.id}
                      className={`p-4 sm:p-5 align-middle text-center ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-amber-50/70 border border-amber-200/80">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
                        <span className="font-extrabold text-[#1b1233]">
                          {exp.reviewCount > 0 ? Number(exp.rating).toFixed(1) : "New"}
                        </span>
                        <span className="text-[#675f80] text-[11px] font-semibold">
                          ({exp.reviewCount} {exp.reviewCount === 1 ? "review" : "reviews"})
                        </span>
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Initial Consultation (Pay & Use) */}
                <tr className="hover:bg-[#faf8ff]/60 transition-colors">
                  <td className="p-4 sm:p-5 font-bold text-[#1b1233] bg-[#faf8ff]/80 border-r border-[#dccaf7]/70 text-left">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#e2f7ee] border border-[#00b070]/25 text-[#008f5a] flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="block">Consultation Fee</span>
                        <span className="text-[10px] font-semibold text-[#675f80]">Pay &amp; Use Basis</span>
                      </div>
                    </div>
                  </td>
                  {experts.map((exp, idx) => (
                    <td
                      key={exp.id}
                      className={`p-4 sm:p-5 font-extrabold text-[#008f5a] align-middle text-center ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      {exp.hourlyRate}
                    </td>
                  ))}
                </tr>

                {/* Areas of Expertise (Specialities) */}
                <tr className="hover:bg-[#faf8ff]/60 transition-colors">
                  <td className="p-4 sm:p-5 font-bold text-[#1b1233] bg-[#faf8ff]/80 border-r border-[#dccaf7]/70 text-left">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#f7f2fe] border border-[#dccaf7] text-[#581db5] flex items-center justify-center shrink-0">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <span>Areas of Expertise</span>
                    </div>
                  </td>
                  {experts.map((exp, idx) => (
                    <td
                      key={exp.id}
                      className={`p-4 sm:p-5 align-middle text-center ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      <div className="flex flex-wrap justify-center gap-1.5">
                        {exp.specializations?.map((s, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2.5 py-1 bg-[#f7f2fe] text-[#430f7a] text-[11px] font-bold rounded-full border border-[#dccaf7]/80"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Destinations Covered */}
                <tr className="hover:bg-[#faf8ff]/60 transition-colors">
                  <td className="p-4 sm:p-5 font-bold text-[#1b1233] bg-[#faf8ff]/80 border-r border-[#dccaf7]/70 text-left">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#f7f2fe] border border-[#dccaf7] text-[#581db5] flex items-center justify-center shrink-0">
                        <Compass className="w-4 h-4" />
                      </div>
                      <span>Destinations</span>
                    </div>
                  </td>
                  {experts.map((exp, idx) => (
                    <td
                      key={exp.id}
                      className={`p-4 sm:p-5 align-middle text-center text-xs font-semibold text-[#4b4268] ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      {exp.countries && exp.countries.length > 0
                        ? exp.countries.slice(0, 4).join(", ") + (exp.countries.length > 4 ? ` +${exp.countries.length - 4}` : "")
                        : "Global Mobility"}
                    </td>
                  ))}
                </tr>

                {/* Response Time */}
                <tr className="hover:bg-[#faf8ff]/60 transition-colors">
                  <td className="p-4 sm:p-5 font-bold text-[#1b1233] bg-[#faf8ff]/80 border-r border-[#dccaf7]/70 text-left">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#e2f7ee] border border-[#00b070]/25 text-[#008f5a] flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" />
                      </div>
                      <span>Response Time</span>
                    </div>
                  </td>
                  {experts.map((exp, idx) => (
                    <td
                      key={exp.id}
                      className={`p-4 sm:p-5 align-middle text-center ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/25">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]" />
                        {exp.responseTime}
                      </span>
                    </td>
                  ))}
                </tr>

                {/* Languages */}
                <tr className="hover:bg-[#faf8ff]/60 transition-colors">
                  <td className="p-4 sm:p-5 font-bold text-[#1b1233] bg-[#faf8ff]/80 border-r border-[#dccaf7]/70 text-left">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#f7f2fe] border border-[#dccaf7] text-[#581db5] flex items-center justify-center shrink-0">
                        <Globe className="w-4 h-4" />
                      </div>
                      <span>Languages</span>
                    </div>
                  </td>
                  {experts.map((exp, idx) => (
                    <td
                      key={exp.id}
                      className={`p-4 sm:p-5 text-[#4b4268] font-semibold align-middle text-center ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      {exp.languages?.join(", ") || "English"}
                    </td>
                  ))}
                </tr>

                {/* Location */}
                <tr className="hover:bg-[#faf8ff]/60 transition-colors">
                  <td className="p-4 sm:p-5 font-bold text-[#1b1233] bg-[#faf8ff]/80 border-r border-[#dccaf7]/70 text-left">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#f7f2fe] border border-[#dccaf7] text-[#581db5] flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <span>Office Location</span>
                    </div>
                  </td>
                  {experts.map((exp, idx) => (
                    <td
                      key={exp.id}
                      className={`p-4 sm:p-5 text-[#4b4268] font-semibold align-middle text-center ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      {exp.location}
                    </td>
                  ))}
                </tr>

                {/* Milestone Escrow */}
                <tr className="hover:bg-[#faf8ff]/60 transition-colors">
                  <td className="p-4 sm:p-5 font-bold text-[#1b1233] bg-[#faf8ff]/80 border-r border-[#dccaf7]/70 text-left">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#e2f7ee] border border-[#00b070]/25 text-[#008f5a] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="block">Milestone Escrow</span>
                        <span className="text-[10px] font-semibold text-[#675f80]">Agreed Deliverables</span>
                      </div>
                    </div>
                  </td>
                  {experts.map((exp, idx) => (
                    <td
                      key={exp.id}
                      className={`p-4 sm:p-5 align-middle text-center ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      {exp.escrowProtected ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/30">
                          <Check className="w-3.5 h-3.5" />
                          <span>Milestone Protected</span>
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-[#675f80]">Standard Terms</span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Action Links */}
                <tr className="bg-[#faf8ff]/70">
                  <td className="p-4 sm:p-5 font-extrabold text-[#430f7a] bg-[#faf8ff] border-r border-[#dccaf7]/70 text-left text-xs uppercase tracking-wider">
                    Next Step
                  </td>
                  {experts.map((exp, idx) => (
                    <td
                      key={exp.id}
                      className={`p-4 sm:p-5 align-middle text-center ${
                        idx < experts.length - 1 ? "border-r border-[#eee3fc]" : ""
                      }`}
                    >
                      <a
                        href={exp.profileUrl || "/find-experts"}
                        className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:brightness-110 text-white font-bold px-5 py-2.5 rounded-full text-xs transition-all shadow-[0_8px_20px_-6px_rgba(88,29,181,0.45)] hover:-translate-y-0.5"
                      >
                        <span>View Full Profile</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="bg-white/95 rounded-[28px] border border-[#dccaf7]/80 p-10 sm:p-14 text-center shadow-[0_16px_40px_-18px_rgba(67,15,122,0.12)]">
          <div className="w-16 h-16 rounded-2xl bg-[#f7f2fe] border border-[#dccaf7] text-[#581db5] flex items-center justify-center mx-auto mb-4">
            <Scale className="w-8 h-8" />
          </div>
          <h3 className="font-extrabold text-[#1b1233] text-xl tracking-tight">
            No Consultants Selected Yet
          </h3>
          <p className="text-xs sm:text-sm text-[#675f80] font-medium max-w-md mx-auto mt-1.5 mb-6 leading-relaxed">
            Pick up to 4 registered consultants below or from Find Experts to compare their credentials, fees, and specialities side-by-side.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:brightness-110 text-white font-bold px-6 py-3 rounded-full text-xs sm:text-sm shadow-[0_10px_24px_-6px_rgba(88,29,181,0.5)] cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Select Consultants</span>
            </button>
            <a
              href="/find-experts"
              className="inline-flex items-center gap-2 bg-white border border-[#dccaf7] hover:border-[#581db5] text-[#430f7a] font-bold px-6 py-3 rounded-full text-xs sm:text-sm hover:bg-[#f7f2fe] transition-all"
            >
              <span>Browse Find Experts</span>
            </a>
          </div>
        </section>
      )}

      {/* 4. Quick Comparisons from Live Directory (Zero Dummy Data) */}
      {livePairs.length > 0 && (
        <section className="bg-white/95 rounded-[28px] border border-[#dccaf7]/80 p-6 sm:p-8 shadow-[0_16px_40px_-18px_rgba(67,15,122,0.12)]">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#1b1233] tracking-tight">
                Quick Live Comparisons
              </h2>
              <p className="text-xs text-[#675f80] font-medium mt-0.5">
                Compare registered consultants currently listed on AbroadZen
              </p>
            </div>
            <a
              href="/find-experts"
              className="text-xs font-extrabold text-[#430f7a] hover:text-[#581db5] hover:underline"
            >
              Explore directory →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {livePairs.map((item, idx) => (
              <a
                key={idx}
                href={`/compare/experts?ids=${item.a.id},${item.b.id}`}
                className="border border-[#dccaf7]/85 rounded-[22px] p-5 hover:border-[#581db5] hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-16px_rgba(88,29,181,0.22)] transition-all group block bg-gradient-to-b from-[#faf8ff] to-white"
              >
                <div className="text-[10px] font-extrabold text-[#430f7a] uppercase tracking-wider mb-3.5">
                  {item.title}
                </div>

                <div className="flex items-center justify-between gap-2 relative mb-4 px-2">
                  <div className="w-14 h-14 rounded-full p-0.5 bg-white border border-[#dccaf7] overflow-hidden shrink-0 flex items-center justify-center shadow-xs">
                    {item.a.image ? (
                      <img src={item.a.image} alt={item.a.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#430f7a] to-[#6c22c3] text-white font-bold text-xs flex items-center justify-center">
                        {getInitials(item.a.name)}
                      </div>
                    )}
                  </div>

                  <div className="h-px flex-1 bg-[#dccaf7]" />
                  <div className="w-8 h-8 rounded-full bg-[#1b1233] text-white text-[10px] font-black flex items-center justify-center shadow-sm border-2 border-white shrink-0">
                    VS
                  </div>
                  <div className="h-px flex-1 bg-[#dccaf7]" />

                  <div className="w-14 h-14 rounded-full p-0.5 bg-white border border-[#dccaf7] overflow-hidden shrink-0 flex items-center justify-center shadow-xs">
                    {item.b.image ? (
                      <img src={item.b.image} alt={item.b.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#064e3b] to-[#047857] text-white font-bold text-xs flex items-center justify-center">
                        {getInitials(item.b.name)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center text-xs">
                  <div className="font-bold text-[#1b1233] line-clamp-1 group-hover:text-[#430f7a]">
                    {item.a.name}
                  </div>
                  <div className="font-bold text-[#1b1233] line-clamp-1 group-hover:text-[#430f7a]">
                    {item.b.name}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 5. Add Expert Modal (AbroadZen Light Luxury + Live Directory) */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1b1233]/65 backdrop-blur-sm p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-white rounded-[28px] max-w-lg w-full overflow-hidden shadow-[0_28px_70px_-18px_rgba(27,18,51,0.45)] border border-[#dccaf7] animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#faf8ff] via-[#f7f2fe] to-[#f1fbf6] px-6 py-4 border-b border-[#dccaf7]/70 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-[#1b1233]">
                  Add Consultant to Compare
                </h3>
                <p className="text-[11px] text-[#675f80] font-medium">
                  Select from registered providers in the live directory
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full bg-white border border-[#dccaf7] text-[#430f7a] hover:bg-[#f7f2fe] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-[#675f80] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by firm name, consultant type, or city..."
                  value={searchAddQuery}
                  onChange={(e) => setSearchAddQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#dccaf7] bg-[#faf8ff] text-xs sm:text-sm font-medium text-[#1b1233] focus:border-[#581db5] focus:bg-white outline-none"
                  autoFocus
                />
              </div>

              <div className="max-h-80 overflow-y-auto space-y-2.5 pr-1">
                {availableToAdd.length > 0 ? (
                  availableToAdd.map((exp) => (
                    <div
                      key={exp.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-[#dccaf7]/75 bg-[#faf8ff]/50 hover:border-[#581db5] hover:bg-[#f7f2fe]/60 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full overflow-hidden border border-[#dccaf7] bg-white shrink-0 flex items-center justify-center">
                          {exp.image ? (
                            <img src={exp.image} alt={exp.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#430f7a] to-[#6c22c3] text-white text-xs font-extrabold flex items-center justify-center">
                              {getInitials(exp.name)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <h4 className="font-extrabold text-xs sm:text-sm text-[#1b1233] truncate">
                              {exp.name}
                            </h4>
                            {exp.isVerified && (
                              <BadgeCheck className="w-3.5 h-3.5 text-[#2563eb] shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-[#675f80] font-medium truncate">
                            {exp.role} • {exp.city}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (onAdd) onAdd(exp);
                          setShowAddModal(false);
                        }}
                        className="bg-gradient-to-r from-[#430f7a] to-[#6c22c3] hover:brightness-110 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shrink-0 cursor-pointer shadow-2xs"
                      >
                        + Add
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-xs text-[#675f80] py-8 font-medium">
                    No matching consultants found.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
