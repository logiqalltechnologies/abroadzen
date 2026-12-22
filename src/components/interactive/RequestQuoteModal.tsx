import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Send,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Phone,
  Mail,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  Crown
} from "lucide-react";
import { CountryCodeSelect } from "../common/CountryCodeSelect";
import {
  DEFAULT_CONSULTANT_BUDGET_RANGES,
  getConsultationPricingBreakdown,
  parseBudgetRanges
} from "../../lib/pricing";

export interface RequestQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetExpertId?: number;
  targetExpertName?: string;
  targetExpertEmail?: string;
  defaultCountry?: string;
  defaultCategory?: string;
  consultationFee?: number | string;
  consultationCurrency?: string;
  budgetRanges?: string[];
  isPremiumConsultant?: boolean;
  onSuccess?: () => void;
}

export function RequestQuoteModal({
  isOpen,
  onClose,
  targetExpertId = 0,
  targetExpertName = "",
  targetExpertEmail = "",
  defaultCountry = "",
  defaultCategory = "",
  consultationFee,
  consultationCurrency = "EUR",
  budgetRanges,
  isPremiumConsultant = false,
  onSuccess
}: RequestQuoteModalProps) {
  const [destinationCountry, setDestinationCountry] = useState(defaultCountry || "Canada");
  const [visaCategory, setVisaCategory] = useState(defaultCategory || "");
  const [specificPathway, setSpecificPathway] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [preferredChannel, setPreferredChannel] = useState<"whatsapp" | "call" | "email">("whatsapp");
  const [preferredTime, setPreferredTime] = useState("Anytime");
  const [message, setMessage] = useState("");

  const [seekerName, setSeekerName] = useState("");
  const [seekerEmail, setSeekerEmail] = useState("");
  const [seekerPhone, setSeekerPhone] = useState("");
  const [phoneCode, setPhoneCode] = useState("+91");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [liveExpertFee, setLiveExpertFee] = useState<number>(Number(consultationFee) || 0);
  const [liveCurrency, setLiveCurrency] = useState<string>(consultationCurrency || "EUR");
  const [livePremiumExpert, setLivePremiumExpert] = useState<boolean>(Boolean(isPremiumConsultant));
  const [liveBudgetRanges, setLiveBudgetRanges] = useState<string[]>(() => parseBudgetRanges(budgetRanges));

  useEffect(() => {
    setLiveExpertFee(Number(consultationFee) || 0);
    setLiveCurrency(consultationCurrency || "EUR");
    setLivePremiumExpert(Boolean(isPremiumConsultant));
    setLiveBudgetRanges(parseBudgetRanges(budgetRanges));
  }, [consultationFee, consultationCurrency, isPremiumConsultant, budgetRanges]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    try {
      const userStr = localStorage.getItem("travltik_user");
      if (userStr) {
        const u = JSON.parse(userStr);
        if (u.name) setSeekerName(u.name);
        if (u.email) setSeekerEmail(u.email);
        if (u.phone) setSeekerPhone(u.phone);
      }
    } catch {}

    if (targetExpertId > 0 && consultationFee === undefined) {
      fetch(`/api/experts?id=${targetExpertId}`)
        .then((r) => r.json())
        .then((data) => {
          const ex = data?.experts?.[0];
          if (ex) {
            setLiveExpertFee(Number(ex.consultationFee ?? ex.hourlyRate) || 0);
            setLiveCurrency(ex.consultationCurrency || "EUR");
            setLivePremiumExpert(Boolean(ex.isPremium));
            const parsed = parseBudgetRanges(ex.budgetRanges);
            if (parsed.length > 0) setLiveBudgetRanges(parsed);
          }
        })
        .catch(() => {});
    }

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, targetExpertId, consultationFee]);

  if (!isOpen || typeof document === "undefined") return null;

  const pricing = getConsultationPricingBreakdown({
    consultationFee: liveExpertFee,
    consultationCurrency: liveCurrency,
    expert: { isPremium: livePremiumExpert }
  });

  const activeBudgetOptions =
    liveBudgetRanges.length > 0 ? liveBudgetRanges : DEFAULT_CONSULTANT_BUDGET_RANGES;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!destinationCountry || !visaCategory || !message.trim() || !seekerEmail.trim()) {
      setErrorMsg("Please fill in all mandatory fields (Email, Destination, Visa Type, and Requirements).");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seekerName,
          seekerEmail,
          seekerPhone: seekerPhone.startsWith("+") ? seekerPhone : `${phoneCode} ${seekerPhone}`.trim(),
          expertId: targetExpertId,
          expertName: targetExpertName,
          expertEmail: targetExpertEmail,
          destinationCountry,
          visaCategory,
          specificPathway,
          budgetRange: budgetRange || "To be decided by consultant",
          preferredChannel,
          preferredTime,
          message
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMsg(data.message || "Quote requested successfully!");
        if (onSuccess) onSuccess();
        setTimeout(() => {
          onClose();
        }, 1800);
      } else {
        throw new Error(data.error || "Failed to submit quote request.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred while submitting. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] flex items-center justify-center p-3 sm:p-4 bg-[#1b1233]/65 backdrop-blur-md animate-fadeIn font-sans cursor-pointer"
      onClick={onClose}
      data-lenis-prevent="true"
    >
      <div
        className="bg-white border border-[#dccaf7] w-full max-w-2xl rounded-[28px] shadow-[0_28px_70px_-18px_rgba(27,18,51,0.45)] overflow-hidden flex flex-col max-h-[92vh] text-[#1b1233] relative cursor-default"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent="true"
      >
        {/* Modern Light Luxury Header */}
        <div className="bg-gradient-to-br from-[#faf8ff] via-[#f7f2fe] to-[#f1fbf6] px-5 py-4 sm:px-7 sm:py-5 border-b border-[#dccaf7]/70 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#430f7a] to-[#581db5] text-white flex items-center justify-center shrink-0 shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)]">
              <Sparkles className="w-5 h-5 text-[#00c985]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#1b1233] tracking-tight leading-tight">
                  Request a Custom Quote
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e2f7ee] border border-[#00b070]/25 text-[10px] font-extrabold text-[#008f5a] uppercase tracking-wider">
                  <ShieldCheck className="w-3 h-3" /> Milestone Payments
                </span>
              </div>
              <p className="text-xs text-[#675f80] font-medium mt-0.5 truncate">
                {targetExpertName
                  ? `Direct pricing & timeline from ${targetExpertName}`
                  : "Receive verified proposals & milestone timelines."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white border border-[#dccaf7] hover:bg-[#f7f2fe] text-[#430f7a] flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-2xs"
            title="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 text-left">
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-[#e2f7ee] border border-[#00b070]/30 text-[#064e3b] rounded-2xl text-xs flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#00b070]" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Consultation Fee + €2 Booking Fee Summary */}
            <div className="rounded-2xl bg-gradient-to-r from-[#faf8ff] to-[#f1fbf6]/70 border border-[#dccaf7]/80 p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-white rounded-xl border border-[#eee3fc] px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#675f80]">
                    Consultation Price
                  </span>
                  <span className="text-[11px] text-[#675f80] font-medium">Set by consultant</span>
                </div>
                <span className="text-sm font-black text-[#430f7a]">
                  {pricing.consultationFee > 0 ? pricing.formattedConsultationFee : "Free"}
                </span>
              </div>

              <div className="bg-white rounded-xl border border-[#eee3fc] px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#675f80]">
                    AbroadZen Booking Fee
                  </span>
                  <span className="text-[11px] text-[#675f80] font-medium">
                    {pricing.isFeeWaived ? pricing.waivedReason : "Free for Premium Members / Consultants"}
                  </span>
                </div>
                {pricing.isFeeWaived ? (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#008f5a] bg-[#e2f7ee] border border-[#00b070]/30 px-2.5 py-1 rounded-full shrink-0">
                    <Crown className="w-3 h-3" /> €0 Free
                  </span>
                ) : (
                  <span className="text-sm font-black text-[#1b1233] shrink-0">€2</span>
                )}
              </div>
            </div>

            {/* Destination & Visa Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-extrabold text-[#1b1233] block mb-1.5">
                  Destination Country <span className="text-rose-500">*</span>
                </label>
                <select
                  value={destinationCountry}
                  onChange={(e) => setDestinationCountry(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-bold text-[#1b1233] focus:outline-none focus:border-[#581db5] focus:bg-white transition-colors"
                >
                  <option value="" disabled>Select Country</option>
                  {["Canada", "USA", "UK", "Australia", "Germany", "New Zealand", "Ireland", "Singapore", "UAE", "Spain", "Schengen (Europe)"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-[#1b1233] block mb-1.5">
                  Visa Category <span className="text-rose-500">*</span>
                </label>
                <select
                  value={visaCategory}
                  onChange={(e) => setVisaCategory(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-bold text-[#1b1233] focus:outline-none focus:border-[#581db5] focus:bg-white transition-colors"
                >
                  <option value="" disabled>Select Visa Category</option>
                  {["Work Permit / Employment", "Student Visa / Admissions", "PR & Immigration Pathways", "Tourist / Visitor Visa", "Business & Investor Visa", "Family & Spouse Visas"].map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Specific Pathway & Consultant-Decided Budget Range */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-extrabold text-[#1b1233] block mb-1.5">
                  Specific Pathway <span className="text-[#675f80] font-medium">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Express Entry, Work Permit, Tier 2, SDS"
                  value={specificPathway}
                  onChange={(e) => setSpecificPathway(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-semibold text-[#1b1233] placeholder:text-[#9c94b4] focus:outline-none focus:border-[#581db5] focus:bg-white transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-extrabold text-[#1b1233]">
                    Budget Range
                  </label>
                  <span className="text-[10px] font-bold text-[#581db5]">Decided by consultant</span>
                </div>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-bold text-[#1b1233] focus:outline-none focus:border-[#581db5] focus:bg-white transition-colors"
                >
                  <option value="">Select Consultant Budget Tier</option>
                  {activeBudgetOptions.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Communication Channel & Preferred Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-extrabold text-[#1b1233] block mb-1.5">
                  Preferred Channel
                </label>
                <div className="grid grid-cols-3 gap-1.5 bg-[#faf8ff] p-1 rounded-xl border border-[#dccaf7]">
                  {[
                    { id: "whatsapp", label: "WhatsApp", icon: MessageSquare },
                    { id: "call", label: "Call", icon: Phone },
                    { id: "email", label: "Email", icon: Mail }
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = preferredChannel === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPreferredChannel(item.id as any)}
                        className={`py-2 px-1 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                          active
                            ? "bg-[#430f7a] text-white shadow-xs"
                            : "text-[#4b4268] hover:bg-white"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-[#1b1233] block mb-1.5">
                  Preferred Contact Time
                </label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-bold text-[#1b1233] focus:outline-none focus:border-[#581db5] focus:bg-white transition-colors"
                >
                  {["Anytime", "Morning (9 AM – 12 PM)", "Afternoon (12 PM – 4 PM)", "Evening (4 PM – 8 PM)", "Weekends Only"].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Detailed Case Message */}
            <div>
              <label className="text-[11px] font-extrabold text-[#1b1233] block mb-1.5">
                Case Details &amp; Requirements <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                required
                placeholder="Describe your profile, target intake/timeline, current visa status, or specific questions..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-medium text-[#1b1233] placeholder:text-[#9c94b4] focus:outline-none focus:border-[#581db5] focus:bg-white transition-colors resize-none"
              />
            </div>

            {/* Contact Details */}
            <div className="pt-3 border-t border-[#f1eef9] space-y-3">
              <h4 className="text-[11px] font-extrabold text-[#675f80] uppercase tracking-wider">
                Your Contact Details
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className="text-[11px] font-bold text-[#1b1233] block mb-1">Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Rahul Sharma"
                    value={seekerName}
                    onChange={(e) => setSeekerName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-semibold text-[#1b1233] placeholder:text-[#9c94b4] focus:outline-none focus:border-[#581db5] focus:bg-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="text-[11px] font-bold text-[#1b1233] block mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="rahul@example.com"
                    value={seekerEmail}
                    onChange={(e) => setSeekerEmail(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-semibold text-[#1b1233] placeholder:text-[#9c94b4] focus:outline-none focus:border-[#581db5] focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2 min-w-0">
                  <label className="text-[11px] font-bold text-[#1b1233] block mb-1">Phone / WhatsApp</label>
                  <div className="flex gap-2">
                    <div className="w-28 shrink-0">
                      <CountryCodeSelect
                        value={phoneCode}
                        onChange={(code) => setPhoneCode(code)}
                        size="sm"
                      />
                    </div>
                    <input
                      type="tel"
                      placeholder="98765 43210"
                      value={seekerPhone}
                      onChange={(e) => setSeekerPhone(e.target.value)}
                      className="flex-1 min-w-0 px-3.5 py-2 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-semibold text-[#1b1233] placeholder:text-[#9c94b4] focus:outline-none focus:border-[#581db5] focus:bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Modern Footer */}
          <div className="px-5 py-3.5 sm:px-6 bg-[#faf8ff] border-t border-[#dccaf7]/70 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-[#dccaf7] bg-white hover:bg-[#f7f2fe] text-xs font-bold text-[#430f7a] transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:brightness-110 text-white text-xs font-extrabold shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)] transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Request &amp; Get Quote</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
