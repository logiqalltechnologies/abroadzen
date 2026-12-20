import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Clock,
  RefreshCw,
  ArrowRight,
  Crown,
  ShieldCheck
} from "lucide-react";
import { CountryCodeSelect } from "../common/CountryCodeSelect";
import { getConsultationPricingBreakdown } from "../../lib/pricing";

export interface PaymentCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  expertId: number;
  expertName: string;
  expertEmail?: string;
  hourlyRate?: number;
  consultationFee?: number | string;
  consultationCurrency?: string;
  isPremiumConsultant?: boolean;
  visaCategory?: string;
  selectedDate?: string;
  seekerName?: string;
  seekerEmail?: string;
  seekerPhone?: string;
  onPaymentSuccess?: (bookingId: number) => void;
}

export function PaymentCheckoutModal({
  isOpen,
  onClose,
  expertId,
  expertName,
  expertEmail = "",
  hourlyRate = 0,
  consultationFee,
  consultationCurrency = "EUR",
  isPremiumConsultant = false,
  visaCategory = "Work & PR Consultation",
  selectedDate = "Tomorrow, 11:00 AM",
  seekerName = "",
  seekerEmail = "",
  seekerPhone = "",
  onPaymentSuccess
}: PaymentCheckoutModalProps) {
  const [step, setStep] = useState<"review" | "processing" | "success" | "error">("review");
  const [name, setName] = useState(seekerName);
  const [email, setEmail] = useState(seekerEmail);
  const [phone, setPhone] = useState(seekerPhone);
  const [phoneCode, setPhoneCode] = useState("+91");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [escrowAgreed, setEscrowAgreed] = useState(false);
  const [escrowError, setEscrowError] = useState("");
  const [escrowShake, setEscrowShake] = useState(false);
  const [confirmedBookingId, setConfirmedBookingId] = useState<number | null>(null);
  const [paymentTxId, setPaymentTxId] = useState<string>("");

  const resolvedFee = consultationFee !== undefined ? consultationFee : hourlyRate;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    try {
      const userStr = localStorage.getItem("travltik_user");
      if (userStr) {
        const u = JSON.parse(userStr);
        if (u.name && !name) setName(u.name);
        if (u.email && !email) setEmail(u.email);
        if (u.phone && !phone) setPhone(u.phone);
      }
    } catch {}

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen || typeof document === "undefined") return null;

  const pricing = getConsultationPricingBreakdown({
    consultationFee: resolvedFee,
    consultationCurrency,
    expert: { isPremium: isPremiumConsultant }
  });

  const handleInitiatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setEscrowError("");

    if (!email || !name) {
      setErrorMsg("Please enter your name and email to proceed with checkout.");
      return;
    }

    if (!escrowAgreed) {
      setEscrowError("Please accept the Escrow Milestone Agreement and Refund Policy to proceed.");
      setEscrowShake(false);
      requestAnimationFrame(() => setEscrowShake(true));
      setTimeout(() => setEscrowShake(false), 500);
      return;
    }

    setLoading(true);
    setStep("processing");

    try {
      const orderRes = await fetch("/api/bookings/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expertId,
          expertName,
          expertEmail,
          seekerName: name,
          seekerEmail: email,
          seekerPhone: phone.startsWith("+") ? phone : `${phoneCode} ${phone}`.trim(),
          amount: pricing.consultationFee + pricing.platformFeeEur,
          currency: pricing.consultationCurrency,
          consultationFee: pricing.consultationFee,
          platformFeeEur: pricing.platformFeeEur,
          visaCategory,
          bookingDate: new Date().toISOString(),
          terms_accepted: true,
          terms_accepted_at: new Date().toISOString()
        })
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.error || "Failed to initialize consultation booking.");
      }

      const generatedOrderId = orderData.orderId;
      const targetBookingId = orderData.bookingId;

      const verifyAndConfirm = async (payload: {
        orderId: string;
        paymentId: string;
        signature: string;
      }) => {
        const verifyRes = await fetch("/api/bookings/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: payload.orderId,
            paymentId: payload.paymentId,
            signature: payload.signature,
            bookingId: targetBookingId
          })
        });
        const verifyData = await verifyRes.json();
        if (verifyRes.ok && verifyData.success) {
          setConfirmedBookingId(targetBookingId);
          setPaymentTxId(payload.paymentId);
          setStep("success");
          setLoading(false);
          if (onPaymentSuccess) onPaymentSuccess(targetBookingId);
        } else {
          throw new Error(verifyData.error || "Booking confirmation failed on server.");
        }
      };

      if (orderData.isLiveGateway && orderData.keyId && Number(orderData.amountSubunits) > 0) {
        if (typeof window !== "undefined" && !(window as any).Razorpay) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Failed to load Razorpay Checkout. Please check your internet connection."));
            document.body.appendChild(script);
          });
        }

        const fullPhone = phone.startsWith("+") ? phone : `${phoneCode}${phone}`.trim();
        const rzp = new (window as any).Razorpay({
          key: orderData.keyId,
          amount: orderData.amountSubunits,
          currency: orderData.currency || pricing.consultationCurrency,
          name: "AbroadZen",
          description: `Consultation with ${expertName}`,
          order_id: generatedOrderId,
          prefill: {
            name,
            email,
            contact: fullPhone
          },
          notes: {
            booking_id: String(targetBookingId),
            expert_id: String(expertId),
            expert_name: expertName
          },
          theme: { color: "#5f27c7" },
          handler: async (rzpResponse: any) => {
            try {
              setStep("processing");
              setLoading(true);
              await verifyAndConfirm({
                orderId: rzpResponse.razorpay_order_id || generatedOrderId,
                paymentId: rzpResponse.razorpay_payment_id,
                signature: rzpResponse.razorpay_signature
              });
            } catch (err: any) {
              setErrorMsg(err.message || "Payment verification failed. Please contact support.");
              setStep("error");
              setLoading(false);
            }
          },
          modal: {
            ondismiss: () => {
              setLoading(false);
              setStep("review");
            }
          }
        });

        rzp.on("payment.failed", (resp: any) => {
          setErrorMsg(resp?.error?.description || "Payment was declined or failed. Please try again.");
          setStep("error");
          setLoading(false);
        });

        rzp.open();
        return;
      }

      // Free / local fallback when Razorpay keys are not configured
      const fallbackPaymentId = `booking_${Date.now()}`;
      await verifyAndConfirm({
        orderId: generatedOrderId,
        paymentId: fallbackPaymentId,
        signature: "verified_consultation_booking"
      });
    } catch (err: any) {
      setErrorMsg(err.message || "Booking could not be processed. Please try again.");
      setStep("error");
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
        className="bg-white border border-[#dccaf7] w-full max-w-lg rounded-[28px] shadow-[0_28px_70px_-18px_rgba(27,18,51,0.45)] overflow-hidden flex flex-col max-h-[92vh] text-[#1b1233] relative cursor-default"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent="true"
      >
        {/* Modern Light Luxury Header */}
        <div className="bg-gradient-to-br from-[#faf8ff] via-[#f7f2fe] to-[#f1fbf6] px-5 py-4 sm:px-6 sm:py-5 border-b border-[#dccaf7]/70 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#430f7a] to-[#581db5] text-white flex items-center justify-center shrink-0 shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)]">
              <CreditCard className="w-5 h-5 text-[#00c985]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-extrabold text-[#1b1233] tracking-tight leading-tight">
                  Consultation Booking
                </h2>
                <span className="text-[10px] uppercase tracking-wider font-extrabold bg-[#e2f7ee] text-[#008f5a] border border-[#00b070]/25 px-2.5 py-0.5 rounded-full">
                  Pay &amp; Use Session
                </span>
              </div>
              <p className="text-xs text-[#675f80] font-medium mt-0.5 truncate">
                1-on-1 Advisory Session with <span className="font-bold text-[#430f7a]">{expertName}</span>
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

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 text-left">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs flex items-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {step === "review" && (
            <form onSubmit={handleInitiatePayment} className="space-y-4">
              {/* Transparent Pricing & Booking Breakdown */}
              <div className="bg-[#faf8ff] border border-[#dccaf7]/80 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#eee3fc]">
                  <span className="text-xs font-extrabold text-[#1b1233]">{visaCategory}</span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#008f5a] bg-[#e2f7ee] px-2.5 py-0.5 rounded-full border border-[#00b070]/25">
                    <ShieldCheck className="w-3 h-3" /> Verified Partner
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#675f80] font-medium">Consultant Session Fee (Dashboard Rate)</span>
                    <span className="font-extrabold text-[#1b1233]">
                      {pricing.consultationFee > 0 ? pricing.formattedConsultationFee : "Free (0)"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#675f80] font-medium">
                      AbroadZen Booking Fee {pricing.isFeeWaived ? "" : "(Fixed)"}
                    </span>
                    {pricing.isFeeWaived ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#008f5a] bg-[#e2f7ee] px-2 py-0.5 rounded-full border border-[#00b070]/25">
                        <Crown className="w-3 h-3" /> €0 ({pricing.waivedReason})
                      </span>
                    ) : (
                      <span className="font-extrabold text-[#430f7a]">€2.00</span>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#eee3fc] flex items-center justify-between">
                    <span className="font-extrabold text-[#1b1233]">Total Payable</span>
                    <span className="text-sm font-black text-[#430f7a]">{pricing.totalSummaryLabel}</span>
                  </div>
                </div>

                <div className="text-[11px] text-[#675f80] flex items-center justify-between pt-2 border-t border-[#eee3fc] font-medium">
                  <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#581db5]" /> {selectedDate}</span>
                  <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-[#581db5]" /> 45 Min Video / Call</span>
                </div>
              </div>

              {/* Applicant Details */}
              <div className="space-y-2.5">
                <h4 className="text-[11px] font-extrabold text-[#675f80] uppercase tracking-wider">
                  Applicant Contact Info
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-[#1b1233] block mb-1">Your Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ankit Verma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-semibold text-[#1b1233] focus:outline-none focus:border-[#581db5] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#1b1233] block mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="ankit@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-semibold text-[#1b1233] focus:outline-none focus:border-[#581db5] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#1b1233] block mb-1">Mobile / WhatsApp Number</label>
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
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="flex-1 min-w-0 px-3.5 py-2 bg-[#faf8ff] border border-[#dccaf7] rounded-xl text-xs font-semibold text-[#1b1233] focus:outline-none focus:border-[#581db5] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Mandatory Escrow & Refund Consent */}
              <div className={`rounded-2xl border p-3.5 bg-[#faf8ff] transition-colors ${escrowShake ? "input-error" : escrowError ? "border-red-400" : "border-[#dccaf7]/80"}`}>
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={escrowAgreed}
                    onChange={(e) => {
                      setEscrowAgreed(e.target.checked);
                      if (e.target.checked) {
                        setEscrowError("");
                        setEscrowShake(false);
                      }
                    }}
                    className="mt-0.5 w-4 h-4 rounded accent-purple-600 cursor-pointer shrink-0"
                  />
                  <span className="text-xs text-[#4b4268] leading-relaxed font-medium">
                    I agree to the{" "}
                    <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-[#430f7a] font-bold underline hover:text-[#581db5]">
                      Terms &amp; Conditions
                    </a>{" "}
                    and{" "}
                    <a href="/refund-policy" target="_blank" rel="noopener noreferrer" className="text-[#430f7a] font-bold underline hover:text-[#581db5]">
                      Refund Policy
                    </a>. I understand that consultations are billed on a Pay &amp; Use basis, while separate service engagements use agreed milestone terms.
                  </span>
                </label>
                {escrowError && (
                  <p className="text-xs text-red-600 font-semibold mt-2 pl-6">{escrowError}</p>
                )}
                <p className="text-[11px] text-[#675f80] mt-2 pl-6 leading-relaxed">
                  AbroadZen / Logiqall Technologies acts only as a technology facilitator connecting seekers with independent consultants. Consultations are Pay &amp; Use sessions; milestone escrow applies only to separate mutually agreed filing milestones.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-full border border-[#dccaf7] text-xs font-bold text-[#430f7a] hover:bg-[#f7f2fe] transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:brightness-110 text-white text-xs font-extrabold shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)] transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  <span>Confirm Consultation Booking</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {step === "processing" && (
            <div className="py-12 text-center space-y-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-[#f7f2fe] border border-[#dccaf7] text-[#581db5] flex items-center justify-center mx-auto shadow-inner">
                <RefreshCw className="w-8 h-8 animate-spin" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#1b1233] tracking-tight">
                  Securing Consultation Slot...
                </h3>
                <p className="text-xs text-[#675f80] font-medium mt-1">
                  Confirming your session with {expertName}.
                </p>
              </div>
            </div>
          )}

          {step === "success" && (
            <div className="py-6 text-center space-y-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-[#e2f7ee] border border-[#00b070]/30 text-[#008f5a] flex items-center justify-center mx-auto text-3xl font-black shadow-inner">
                ✓
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-[#1b1233] tracking-tight">
                  Consultation Confirmed! 🎉
                </h3>
                <p className="text-xs text-[#675f80] font-medium mt-1 max-w-sm mx-auto">
                  Your session with <strong>{expertName}</strong> is booked for <strong>{selectedDate}</strong>.
                </p>
              </div>

              <div className="bg-[#faf8ff] border border-[#dccaf7] rounded-2xl p-4 text-left space-y-1.5 text-xs text-[#1b1233] font-medium">
                <div className="flex justify-between">
                  <span className="text-[#675f80] font-bold">Booking ID:</span>
                  <span className="font-mono font-bold">#{confirmedBookingId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#675f80] font-bold">Total Breakdown:</span>
                  <span className="font-bold text-[#430f7a]">{pricing.totalSummaryLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#675f80] font-bold">Confirmation Email:</span>
                  <span className="font-bold">{email}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full bg-gradient-to-r from-[#430f7a] to-[#581db5] text-white font-extrabold text-xs py-3 rounded-full shadow-md transition-all cursor-pointer"
              >
                Done &amp; Return
              </button>
            </div>
          )}

          {step === "error" && (
            <div className="py-6 text-center space-y-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto text-3xl font-black">
                ✕
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#1b1233] tracking-tight">
                  Booking Incomplete
                </h3>
                <p className="text-xs text-[#675f80] font-medium mt-1">
                  {errorMsg || "The request could not be completed."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep("review")}
                className="px-6 py-2.5 rounded-full bg-[#430f7a] text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
