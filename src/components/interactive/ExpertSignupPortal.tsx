import React, { useState, useEffect, useRef } from "react";
import { BrandLogo } from "../BrandLogo";
import { 
  CheckCircle2, ArrowRight, ArrowLeft, Send, 
  Building, Briefcase, MapPin, Clock, Globe, 
  Shield, Plane, Car, Hotel, GraduationCap, 
  Sparkles, Luggage, Umbrella, Check, X, 
  Search, Eye, EyeOff, ChevronDown, Mail, Loader2, Tag
} from "lucide-react";
import { useAuth, AuthProvider } from "../providers/auth-provider";
import { CountryCodeSelect } from "../common/CountryCodeSelect";
import { ALL_COUNTRY_DIAL_CODES } from "../../data/countryDialCodes";

// ─── Available Visa Specialities (Visa Categories Only - Step 3) ─────────────
const AVAILABLE_SERVICES = [
  { id: "study_visa", name: "Study Visa Experts", icon: GraduationCap },
  { id: "work_permit", name: "Work Permits Experts", icon: Briefcase },
  { id: "pr_migration", name: "PR & Permanent Residency", icon: Building },
  { id: "residency_investment", name: "Residency by Investment Experts", icon: Sparkles },
  { id: "visa_appeals", name: "Visa Appeals Experts", icon: Shield },
  { id: "tourist_visa", name: "Tourist & Visitor Visas", icon: Plane },
  { id: "business_investor", name: "Business & Investor Visas", icon: Tag },
  { id: "family_sponsorship", name: "Family & Spouse Visas", icon: Luggage },
];

// ─── Available Top Countries ──────────────────────────────────────────────────
const POPULAR_DESTINATIONS = [
  "United States", "Canada", "United Kingdom", "Australia", "UAE", 
  "Germany", "Singapore", "New Zealand", "Schengen Area", "France", 
  "Italy", "Japan", "Switzerland", "Ireland", "Netherlands"
];

// ─── Available Languages ──────────────────────────────────────────────────────
const POPULAR_LANGUAGES = [
  "English", "Hindi", "Punjabi", "Gujarati", "Spanish", 
  "French", "German", "Arabic", "Mandarin", "Bengali"
];

// ─── Consultant / Business Types ──────────────────────────────────────────────
const BUSINESS_TYPES = [
  "Immigration Consultant",
  "Visa Consultant",
  "Immigration Lawyer / Appeal Specialist",
  "Registered Consultancy",
  "Education Consultant",
  "Travel Agent / Tour Operator",
  "Individual / Freelance Consultant",
  "Universities / Higher Education Institutions",
  "Limited Liability Partnership (LLP)",
  "Sole Proprietorship",
  "Other"
];

// ─── Business Operating Countries ─────────────────────────────────────────────
const BUSINESS_COUNTRIES = [
  "India",
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "UAE",
  "Germany",
  "Singapore",
  "New Zealand",
  "Other"
];

// ─── Country Dial Codes ───────────────────────────────────────────────────────
const COUNTRY_DIAL_CODES = ALL_COUNTRY_DIAL_CODES.map((c) => ({
  value: c.code,
  label: `${c.flag} ${c.code} (${c.iso})`
}));

// ─── Years of Experience Options ──────────────────────────────────────────────
const EXPERIENCE_OPTIONS = [
  "Less than 1 Year",
  "1 - 3 Years",
  "3 - 5 Years",
  "5 - 10 Years",
  "10+ Years"
];

// Generate past years from 2026 down to 1980
const ESTABLISHED_YEARS = Array.from({ length: 47 }, (_, i) => String(2026 - i));

// ─── Modern Custom Dropdown Component ────────────────────────────────────────
interface CustomDropdownProps {
  value: string;
  onChange: (val: string) => void;
  options: ({ value: string; label: string } | string)[];
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
}

function CustomDropdown({ value, onChange, options, placeholder = "Select option", disabled = false, hasError = false }: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const normalizedOptions = options.map(opt => 
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );

  const selectedOption = normalizedOptions.find(o => o.value === value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(prev => !prev)}
        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-all cursor-pointer text-left ${
          hasError
            ? "border-rose-500 ring-2 ring-rose-200/80 bg-rose-50/20 text-rose-900"
            : isOpen
            ? "border-[#481268] ring-2 ring-purple-200/70 bg-white shadow-xs"
            : "border-slate-200 bg-slate-50/50 hover:border-slate-300"
        } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        <span className={`truncate ${selectedOption && selectedOption.value ? "text-slate-800 font-semibold" : "text-slate-400 font-normal"}`}>
          {selectedOption && selectedOption.value ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#481268]" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          data-lenis-prevent="true"
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="absolute z-[9999] left-0 right-0 mt-1.5 bg-white border border-slate-200/90 rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.12)] p-1.5 max-h-56 overflow-y-auto overscroll-contain select-none [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent"
        >
          {normalizedOptions.map(option => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-purple-50 text-[#481268] font-bold"
                    : "text-slate-700 hover:bg-purple-50/40 hover:text-slate-900 font-medium"
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && <Check className="w-4 h-4 text-[#481268] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ExpertSignupPortalContent() {
  const { signInWithGoogle } = useAuth();

  // Active step: 1 (Create Account), 2 (Business Details), 3 (Services & Expertise), 4 (Review & Submit), 5 (Celebration/Done)
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // ─── Step 1: Create Account Form ───────────────────────────────────────────
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileCode, setMobileCode] = useState("+91");
  const [mobileNumber, setMobileNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Auto-detect referral code from URL if present (e.g. ?ref=CP-USA-001)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("ref") || params.get("referral") || params.get("invite");
      if (code) {
        setReferralCode(code.toUpperCase().trim());
      }
    }
  }, []);

  // ─── Step 2: Business Details Form (Clean empty initial states - user fills them) ───
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [yearEstablished, setYearEstablished] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessPhoneCode, setBusinessPhoneCode] = useState("+91");
  const [website, setWebsite] = useState("");
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [pinCode, setPinCode] = useState("");

  // ─── Step 3: Services & Expertise Form (Clean empty initial states) ────────
  const [primarySpeciality, setPrimarySpeciality] = useState<string>("");
  const [secondarySpecialities, setSecondarySpecialities] = useState<string[]>([]);
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>([]);
  const [destinationSearch, setDestinationSearch] = useState("");
  const [experience, setExperience] = useState("");
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [escrowAccepted, setEscrowAccepted] = useState(true);
  const [milestonePayment, setMilestonePayment] = useState(true);

  // ─── Field-Level Error Tracking ──────────────────────────────────────────
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = (field: string) => {
    setFieldErrors(prev => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (errorMsg) setErrorMsg("");
  };

  // ─── General Wizard State ──────────────────────────────────────────────────
  const [errorMsg, setErrorMsg] = useState("");
  const [providerAgreed, setProviderAgreed] = useState(false);
  const [providerError, setProviderError] = useState("");
  const [providerShake, setProviderShake] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [showAlreadyRegisteredModal, setShowAlreadyRegisteredModal] = useState(false);
  const [existingRegisteredEmail, setExistingRegisteredEmail] = useState("");

  // ─── Email OTP Verification State (Submit -> Email Code -> Dashboard) ───────
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [otpSuccessMsg, setOtpSuccessMsg] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  // Auto-sync email & phone into business fields when Step 1 changes (do NOT auto-fill business name)
  useEffect(() => {
    if (!businessEmail && email) setBusinessEmail(email);
    if (!businessPhone && mobileNumber) {
      setBusinessPhone(mobileNumber);
      setBusinessPhoneCode(mobileCode);
    }
  }, [email, mobileNumber, mobileCode]);

  // Password validation checklist checks
  const isMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const isPasswordValid = isMinLength && hasUppercase && hasNumber && hasSpecial;

  // Toggle service selection
  const selectPrimarySpeciality = (serviceName: string) => {
    clearFieldError("selectedServices");
    setPrimarySpeciality(serviceName);
    setSecondarySpecialities((prev) => prev.filter((s) => s !== serviceName));
  };

  const toggleSecondarySpeciality = (serviceName: string) => {
    if (serviceName === primarySpeciality) return;
    if (secondarySpecialities.includes(serviceName)) {
      setSecondarySpecialities(secondarySpecialities.filter((s) => s !== serviceName));
    } else {
      setSecondarySpecialities([...secondarySpecialities, serviceName]);
    }
  };

  // Toggle destination selection
  const toggleDestination = (dest: string) => {
    clearFieldError("selectedDestinations");
    if (selectedDestinations.includes(dest)) {
      setSelectedDestinations(selectedDestinations.filter(d => d !== dest));
    } else {
      setSelectedDestinations([...selectedDestinations, dest]);
    }
  };

  // Toggle language selection
  const toggleLanguage = (lang: string) => {
    clearFieldError("selectedLanguages");
    if (selectedLanguages.includes(lang)) {
      setSelectedLanguages(selectedLanguages.filter(l => l !== lang));
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  // ─── Google SSO Sign Up ────────────────────────────────────────────────────
  const handleGoogleSignup = async () => {
    setErrorMsg("");
    setGoogleLoading(true);
    try {
      const res = await signInWithGoogle('expert', 'signup');
      if (res && res.status === 'redirecting') {
        return;
      }
      if (res && res.redirect) {
        window.location.href = res.redirect;
        return;
      }
      window.location.href = "/service-provider/dashboard";
    } catch (err: any) {
      console.error("[ExpertGoogleAuth]", err);
      setErrorMsg(err.message || "Failed to authenticate with Google.");
    } finally {
      setGoogleLoading(false);
    }
  };

  // ─── Step 1 Next: Validate & Advance ────────────────────────────────────────
  const handleStep1Next = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const errs: Record<string, string> = {};

    if (!fullName.trim()) {
      errs.fullName = "Please enter your full legal name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (!mobileNumber.trim() || mobileNumber.replace(/\D/g, '').length < 7) {
      errs.mobileNumber = "Please enter a valid mobile number (at least 7 digits).";
    }
    if (!password) {
      errs.password = "Please enter a password.";
    } else if (!isPasswordValid) {
      errs.password = "Please ensure your password meets all 4 security criteria.";
    }
    if (!confirmPassword) {
      errs.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      errs.confirmPassword = "Passwords do not match.";
    }
    if (!agreedToTerms) {
      errs.agreedToTerms = "Please accept the Terms & Conditions to proceed.";
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setErrorMsg("Please fill in all required fields highlighted below.");
      return;
    }

    // Fail-Fast: Check if email is already registered before proceeding to Step 2
    const targetEmail = email.toLowerCase().trim();
    try {
      setIsCheckingEmail(true);
      const res = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail })
      });
      const data = await res.json();
      if (data && data.exists) {
        setExistingRegisteredEmail(targetEmail);
        setShowAlreadyRegisteredModal(true);
        setErrorMsg("This email is already registered. Please log in instead.");
        setFieldErrors({ email: "This email is already registered." });
        return;
      }
    } catch (e) {
      console.warn("Email check fallback:", e);
    } finally {
      setIsCheckingEmail(false);
    }

    setFieldErrors({});
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ─── Step 2 Next: Validate & Advance ────────────────────────────────────────
  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const errs: Record<string, string> = {};

    if (!businessName.trim()) {
      errs.businessName = "Please enter your business or company name.";
    }
    if (!businessType) {
      errs.businessType = "Please select your business type.";
    }
    if (!businessEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessEmail.trim())) {
      errs.businessEmail = "Please enter a valid business email address.";
    }
    if (!country) {
      errs.country = "Please select your operating country.";
    }
    if (!city.trim()) {
      errs.city = "Please enter your city.";
    }
    if (!businessAddress.trim()) {
      errs.businessAddress = "Please enter your business address.";
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setErrorMsg("Please fill in or select all required business fields highlighted below.");
      return;
    }

    setFieldErrors({});
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ─── Step 3 Next: Validate & Advance ────────────────────────────────────────
  const handleStep3Next = () => {
    setErrorMsg("");
    const errs: Record<string, string> = {};

    if (!primarySpeciality) {
      errs.selectedServices = "Please select your Primary Speciality (choose 1).";
    }
    if (selectedDestinations.length === 0) {
      errs.selectedDestinations = "Please select this field (choose at least one destination country).";
    }
    if (!experience) {
      errs.experience = "Please select this field (years of experience).";
    }
    if (selectedLanguages.length === 0) {
      errs.selectedLanguages = "Please select this field (choose at least one language spoken).";
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setErrorMsg("Please select all required fields highlighted below before proceeding.");
      return;
    }

    setFieldErrors({});
    setStep(4);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ─── Step 4: Initiate Email Verification with Code on Submit Application ────
  const handleInitiateEmailVerification = async () => {
    setErrorMsg("");
    setOtpError("");
    setProviderError("");
    if (!providerAgreed) {
      setProviderError("You must agree to the Commission Structure and Escrow Settlement Policy to continue.");
      setProviderShake(false);
      requestAnimationFrame(() => setProviderShake(true));
      setTimeout(() => setProviderShake(false), 500);
      return;
    }
    const targetEmail = (businessEmail || email).toLowerCase().trim();
    if (!targetEmail) {
      setErrorMsg("Please provide a valid email address.");
      return;
    }

    setIsSendingOtp(true);
    try {
      const res = await fetch("/api/auth/send-verification-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetEmail,
          mode: "registration",
          allowExisting: false
        })
      });
      const data = await res.json();
      if (!res.ok || data.status === "error") {
        if (data.code === "EMAIL_ALREADY_EXISTS" || (res.status === 409 && data.message && data.message.toLowerCase().includes("already registered"))) {
          setExistingRegisteredEmail(targetEmail);
          setShowAlreadyRegisteredModal(true);
          return;
        }
        const msg = data.message || "Unable to send verification code. Please try again.";
        setErrorMsg(msg);
        return;
      }

      setOtpDigits(["", "", "", "", "", ""]);
      setOtpError("");
      setOtpSuccessMsg(`Verification code sent to ${targetEmail}`);
      setIsVerifyingEmail(true);
      setResendCooldown(60);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setErrorMsg("Server connection error. Please try again.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  // ─── Resend OTP Code ───────────────────────────────────────────────────────
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isSendingOtp) return;
    setOtpError("");
    setIsSendingOtp(true);
    const targetEmail = (businessEmail || email).toLowerCase().trim();
    try {
      const res = await fetch("/api/auth/send-verification-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetEmail,
          mode: "registration",
          allowExisting: true
        })
      });
      const data = await res.json();
      if (!res.ok || data.status === "error") {
        setOtpError(data.message || "Failed to resend code.");
      } else {
        setOtpSuccessMsg("New 6-digit verification code sent to your email!");
        setResendCooldown(60);
      }
    } catch {
      setOtpError("Failed to resend verification code.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  // ─── OTP Digit Navigation & Paste Support ───────────────────────────────────
  const handleOtpDigitChange = (index: number, val: string) => {
    if (val.length > 1) {
      const digits = val.replace(/\D/g, '').slice(0, 6).split('');
      if (digits.length > 0) {
        const next = [...otpDigits];
        digits.forEach((d, i) => {
          if (index + i < 6) next[index + i] = d;
        });
        setOtpDigits(next);
        setOtpError("");
        const nextIdx = Math.min(5, index + digits.length);
        otpInputRefs.current[nextIdx]?.focus();
        if (next.every(d => d !== "")) {
          handleVerifyAndSubmit(next.join(""));
        }
        return;
      }
    }

    const cleanChar = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = cleanChar;
    setOtpDigits(next);
    setOtpError("");

    if (cleanChar && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
    if (next.every(d => d !== "")) {
      handleVerifyAndSubmit(next.join(""));
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  // ─── Final Verification & Redirect to Dashboard ─────────────────────────────
  const handleVerifyAndSubmit = async (codeOverride?: string) => {
    const fullCode = codeOverride || otpDigits.join("");
    if (fullCode.length < 6) {
      setOtpError("Please enter the complete 6-digit verification code.");
      return;
    }
    setOtpError("");
    setIsVerifyingOtp(true);
    const targetEmail = (businessEmail || email).toLowerCase().trim();

    try {
      // 1. Verify code
      const verifyRes = await fetch("/api/auth/verify-email-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, code: fullCode, otp: fullCode })
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok || verifyData.status === "error" || !verifyData.verified) {
        setOtpError(verifyData.message || "Invalid or expired verification code. Please check your email and try again.");
        setIsVerifyingOtp(false);
        return;
      }

      // 2. Submit expert application
      const fullContact = `${mobileCode} ${mobileNumber || businessPhone}`.trim();
      const fullBusinessPhone = businessPhone 
        ? (businessPhone.startsWith("+") ? businessPhone : `${businessPhoneCode} ${businessPhone}`.trim())
        : fullContact;
      const combinedSpecialities = [
        primarySpeciality,
        ...secondarySpecialities.filter((s) => s && s !== primarySpeciality),
      ].filter(Boolean);
      const resolvedPrimaryCat = primarySpeciality.toLowerCase().includes("work")
        ? "work_permit"
        : (primarySpeciality || "work_permit");

      const payload = {
        business_name: businessName || fullName || "Service Provider",
        full_name: fullName,
        email: targetEmail,
        password,
        contact_number: fullContact,
        advisor_type: businessType,
        business_type: businessType,
        year_established: yearEstablished,
        business_email: businessEmail || email,
        business_phone: fullBusinessPhone,
        website,
        country,
        state,
        city,
        office_address: businessAddress,
        pin_code: pinCode,
        primary_speciality: primarySpeciality,
        secondary_specialities: secondarySpecialities,
        services: combinedSpecialities,
        expertise_tags: combinedSpecialities,
        destinations: selectedDestinations,
        countries_expertise: JSON.stringify(selectedDestinations),
        experience: experience,
        experience_years: experience,
        languages_spoken: JSON.stringify(selectedLanguages),
        escrow_accepted: escrowAccepted,
        milestone_payment: milestonePayment,
        terms_accepted: true,
        terms_accepted_at: new Date().toISOString(),
        commission_rate: 15.0,
        service_category: resolvedPrimaryCat,
        serviceCategory: resolvedPrimaryCat,
        referral_code: referralCode.trim() || undefined,
        invite_code: referralCode.trim() || undefined,
      };

      const resp = await fetch("/api/register/expert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await resp.json();

      if (!resp.ok || data.status === "error") {
        if (resp.status === 409 || data.code === "EMAIL_ALREADY_EXISTS" || (data.message && data.message.toLowerCase().includes("already registered"))) {
          setExistingRegisteredEmail(targetEmail);
          setShowAlreadyRegisteredModal(true);
          setIsVerifyingOtp(false);
          return;
        }
        throw new Error(data.message || "Registration failed. Please try again.");
      }

      // Save user session in localStorage
      const primaryCategory = resolvedPrimaryCat;
      if (typeof window !== "undefined") {
        if (data.user) {
          localStorage.setItem("travltik_user", JSON.stringify({ ...data.user, serviceCategory: primaryCategory }));
        }
        localStorage.setItem("expert_isLoggedIn", "true");
        localStorage.setItem("expert_signup_method", "normal");
        localStorage.setItem("expert_profile_completed", "true");
        localStorage.setItem("expert_serviceCategory", primaryCategory);
        localStorage.setItem("service_category", primaryCategory);
        localStorage.setItem("expert_email", targetEmail);
        localStorage.setItem("expert_businessName", businessName || fullName);
        localStorage.setItem("expert_fullName", fullName);
        if (fullName) {
          const parts = fullName.trim().split(" ");
          localStorage.setItem("expert_firstName", parts[0] || "");
          localStorage.setItem("expert_lastName", parts.slice(1).join(" ") || "");
        }
        if (businessType) localStorage.setItem("expert_advisorType", businessType);
        if (businessAddress) localStorage.setItem("expert_area", businessAddress);
        if (city) localStorage.setItem("expert_city", city);
        if (state) localStorage.setItem("expert_state", state);
        if (country) localStorage.setItem("expert_country", country);
        if (pinCode) localStorage.setItem("expert_zip", pinCode);
        
        const fullAddr = [businessAddress, city, state, country, pinCode].filter(Boolean).join(", ");
        if (fullAddr) localStorage.setItem("expert_officeAddress", fullAddr);

        const contactPhone = fullBusinessPhone || fullContact;
        if (contactPhone) {
          localStorage.setItem("expert_phone", contactPhone);
          localStorage.setItem("expert_contactNumber", contactPhone);
        }
        if (website) {
          localStorage.setItem("expert_website", website);
          localStorage.setItem("expert_portfolioLink", website);
        }
        if (combinedSpecialities.length > 0) localStorage.setItem("expert_expertiseTags", JSON.stringify(combinedSpecialities));
        if (selectedDestinations.length > 0) localStorage.setItem("expert_countriesExpertise", selectedDestinations.join(", "));
        if (experience) localStorage.setItem("expert_experience", experience);
        if (selectedLanguages.length > 0) localStorage.setItem("expert_languages", JSON.stringify(selectedLanguages));
      }

      setOtpSuccessMsg("✓ Email verified! Redirecting to Service Provider Dashboard...");

      // Redirect based on service category
      setTimeout(() => {
        if (primaryCategory === "work_permit") {
          window.location.href = "/dashboard/work-permit";
        } else {
          window.location.href = "/service-provider/dashboard";
        }
      }, 1000);
    } catch (err: any) {
      setOtpError(err?.message || "Failed to verify. Please check your code and try again.");
      setIsVerifyingOtp(false);
    }
  };

  // ─── Filter destinations matching search ────────────────────────────────────
  const filteredDestinations = POPULAR_DESTINATIONS.filter(
    d => d.toLowerCase().includes(destinationSearch.toLowerCase()) && !selectedDestinations.includes(d)
  );

  return (
    <div className="w-full max-w-2xl mx-auto py-3 sm:py-6 px-3 sm:px-4 text-[#1b1233] az-auth-crisp">
      
      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* TOP BACK TO HOME & ESCROW BADGE (Landing Page Style)                   */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      <div className="w-full max-w-xl mx-auto flex items-center justify-between mb-4 px-1 shrink-0 gap-2">
        <a href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b1233] bg-white hover:bg-[#f7f2fe] transition-all px-4 py-2 rounded-full border border-[#dccaf7] shadow-xs shrink-0">
          <ArrowLeft className="w-4 h-4 text-[#00b070]" /> <span><span className="hidden sm:inline">Back to </span>Home</span>
        </a>
        <div className="flex items-center justify-end shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f7f2fe] text-[#430f7a] text-xs font-bold border border-[#dccaf7] shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#00b070] shadow-[0_0_0_3px_rgba(0,176,112,0.2)]"></span> Escrow Secured
          </span>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* TOP STEPPER HEADER (Landing Page High-Contrast Palette)                */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {step !== 5 && (
        <div className="mb-6">
          <div className="flex items-center justify-between max-w-xl mx-auto px-2 relative">
            
            {/* Background connecting bar */}
            <div className="absolute top-4 left-6 right-6 h-0.5 bg-[#dccaf7] -z-0" />
            <div 
              className="absolute top-4 left-6 h-0.5 bg-gradient-to-r from-[#430f7a] to-[#581db5] transition-all duration-500 -z-0" 
              style={{ width: `${((step - 1) / 3) * 100}%` }}
            />

            {[
              { num: 1, label: "Create Account" },
              { num: 2, label: "Business Details" },
              { num: 3, label: "Services & Expertise" },
              { num: 4, label: "Review & Submit" },
            ].map((s) => {
              const isDone = step > s.num;
              const isActive = step === s.num;
              return (
                <div key={s.num} className="flex flex-col items-center relative z-10">
                  <button
                    type="button"
                    onClick={() => { if (step > s.num) setStep(s.num as any); }}
                    disabled={step < s.num}
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                      isDone
                        ? "bg-[#430f7a] text-white shadow-sm ring-4 ring-[#eee3fc] cursor-pointer"
                        : isActive
                        ? "bg-[#581db5] text-white ring-4 ring-[#dccaf7] shadow-md scale-105"
                        : "bg-white text-[#675f80] border border-[#dccaf7]"
                    }`}
                  >
                    {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : s.num}
                  </button>
                  <span className={`text-[11px] sm:text-xs font-semibold mt-1.5 transition-colors text-center hidden sm:block ${
                    isActive ? "text-[#430f7a] font-bold" : isDone ? "text-[#581db5] font-semibold" : "text-[#675f80]"
                  }`}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* MAIN LANDING-STYLE WHITE CARD CONTAINER                                */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-[28px] p-5 sm:p-8 shadow-[0_20px_50px_-16px_rgba(67,15,122,0.16),0_4px_12px_rgba(0,0,0,0.03)] border-[1.5px] border-[#430f7a]/15 relative transition-all">

        {/* Global Error Banner */}
        {errorMsg && (
          <div className="mb-5 p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 text-xs sm:text-sm font-semibold flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="shrink-0 text-base">⚠️</span>
              <span>{errorMsg}</span>
            </div>
            {(errorMsg.toLowerCase().includes('already registered') || errorMsg.toLowerCase().includes('login')) && (
              <a
                href="/login?tab=expert"
                className="shrink-0 px-3.5 py-1.5 bg-[#430f7a] hover:bg-[#581db5] text-white text-xs font-bold rounded-full transition-all shadow-xs whitespace-nowrap"
              >
                Log In Now →
              </a>
            )}
          </div>
        )}

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* STEP 1: CREATE ACCOUNT                                               */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        {step === 1 && (
          <div className="space-y-5 animate-fade-in">
            {/* Header */}
            <div className="text-center sm:text-left space-y-1">
              <div className="flex justify-center sm:justify-start pb-1">
                <BrandLogo iconClassName="h-8 w-auto object-contain" textClassName="text-[19px]" />
              </div>
              <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#1b1233] tracking-tight">
                Create Your <span className="az-serif-accent text-[#581db5]">Account</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#675f80] font-medium">
                Join Abroad Zen and grow your global immigration consulting practice.
              </p>
            </div>

            {/* Social SSO Buttons */}
            <div className="space-y-2.5 pt-1">
              {/* Google SSO */}
              <button
                type="button"
                onClick={handleGoogleSignup}
                onMouseEnter={() => import("../../lib/firebase").then(m => m.preloadFirebase?.()).catch(() => {})}
                onTouchStart={() => import("../../lib/firebase").then(m => m.preloadFirebase?.()).catch(() => {})}
                onFocus={() => import("../../lib/firebase").then(m => m.preloadFirebase?.()).catch(() => {})}
                disabled={googleLoading}
                className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl font-bold text-xs sm:text-sm text-slate-800 flex items-center justify-center gap-3 transition-all shadow-2xs hover:shadow-xs active:scale-[0.99] cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>{googleLoading ? "Connecting Google..." : "Continue with Google"}</span>
              </button>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 my-3">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                OR
              </span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <div className="text-center -mt-2">
              <span className="text-xs font-bold text-slate-600">
                Sign up with Email
              </span>
            </div>

            {/* Email Registration Form */}
            <form onSubmit={handleStep1Next} className="space-y-3.5">
              
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearFieldError("fullName");
                  }}
                  placeholder="Enter your full name"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                    fieldErrors.fullName
                      ? "border-rose-500 ring-2 ring-rose-200/80 bg-rose-50/20 text-rose-900"
                      : "border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#481268] focus:border-transparent"
                  }`}
                />
                {fieldErrors.fullName && (
                  <p className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 mt-1 animate-fade-in">
                    <span>⚠️</span> {fieldErrors.fullName}
                  </p>
                )}
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Email Address *
                </label>
                <input
                  id="expert-signup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  placeholder="Enter your email"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                    fieldErrors.email
                      ? "border-rose-500 ring-2 ring-rose-200/80 bg-rose-50/20 text-rose-900"
                      : "border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#481268] focus:border-transparent"
                  }`}
                />
                {fieldErrors.email && (
                  <p className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 mt-1 animate-fade-in">
                    <span>⚠️</span> {fieldErrors.email}
                  </p>
                )}
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Mobile Number *
                </label>
                <div className="flex gap-2">
                  <div className="w-32 shrink-0">
                    <CountryCodeSelect
                      value={mobileCode}
                      onChange={setMobileCode}
                    />
                  </div>
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => {
                      setMobileNumber(e.target.value);
                      clearFieldError("mobileNumber");
                    }}
                    placeholder="Enter mobile number"
                    className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                      fieldErrors.mobileNumber
                        ? "border-rose-500 ring-2 ring-rose-200/80 bg-rose-50/20 text-rose-900"
                        : "border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#481268] focus:border-transparent"
                    }`}
                  />
                </div>
                {fieldErrors.mobileNumber && (
                  <p className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 mt-1 animate-fade-in">
                    <span>⚠️</span> {fieldErrors.mobileNumber}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFieldError("password");
                    }}
                    placeholder="Enter password"
                    className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                      fieldErrors.password
                        ? "border-rose-500 ring-2 ring-rose-200/80 bg-rose-50/20 text-rose-900"
                        : "border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#481268] focus:border-transparent"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 mt-1 animate-fade-in">
                    <span>⚠️</span> {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearFieldError("confirmPassword");
                    }}
                    placeholder="Re-enter password"
                    className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                      fieldErrors.confirmPassword
                        ? "border-rose-500 ring-2 ring-rose-200/80 bg-rose-50/20 text-rose-900"
                        : "border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#481268] focus:border-transparent"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 mt-1 animate-fade-in">
                    <span>⚠️</span> {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Password Checklist Criteria */}
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                <div className={`flex items-center gap-1.5 ${isMinLength ? "text-purple-700 font-bold" : "text-slate-400"}`}>
                  <Check className={`w-3.5 h-3.5 ${isMinLength ? "text-purple-700 stroke-[3]" : "text-slate-300"}`} />
                  <span>Minimum 8 characters</span>
                </div>
                <div className={`flex items-center gap-1.5 ${hasUppercase ? "text-purple-700 font-bold" : "text-slate-400"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasUppercase ? "text-purple-700 stroke-[3]" : "text-slate-300"}`} />
                  <span>One uppercase letter</span>
                </div>
                <div className={`flex items-center gap-1.5 ${hasNumber ? "text-purple-700 font-bold" : "text-slate-400"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasNumber ? "text-purple-700 stroke-[3]" : "text-slate-300"}`} />
                  <span>One number</span>
                </div>
                <div className={`flex items-center gap-1.5 ${hasSpecial ? "text-purple-700 font-bold" : "text-slate-400"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasSpecial ? "text-purple-700 stroke-[3]" : "text-slate-300"}`} />
                  <span>One special character</span>
                </div>
              </div>

              {/* Referral / Channel Partner Invite Code (Optional) */}
              <div className="pt-1">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-800">
                    Referral / Channel Partner Code
                  </label>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    Optional
                  </span>
                </div>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Tag className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                    placeholder="e.g. CP-USA-001 or CP-IND-001"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm font-semibold tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-[#481268] focus:border-transparent transition-all placeholder:normal-case placeholder:font-normal placeholder:tracking-normal"
                  />
                  {referralCode && (
                    <button
                      type="button"
                      onClick={() => setReferralCode("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      title="Clear code"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Have an invite code from a Channel Partner or Regional Director? Enter it here to link your account.
                </p>
              </div>

              {/* Agreement Checkbox */}
              <div className="pt-2">
                <label className="flex items-start gap-2.5 cursor-pointer select-none text-[11px] sm:text-xs text-slate-600 leading-snug">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-[#481268] focus:ring-[#481268] accent-[#481268] cursor-pointer"
                  />
                  <span>
                    I agree to Abroad Zen's{" "}
                    <a href="/terms" target="_blank" className="font-bold text-[#481268] hover:underline">
                      Terms & Conditions
                    </a>{" "}
                    and{" "}
                    <a href="/privacy" target="_blank" className="font-bold text-[#481268] hover:underline">
                      Privacy Policy
                    </a>
                  </span>
                </label>
              </div>

              {/* Action Button: Create Account */}
              <button
                type="submit"
                disabled={isCheckingEmail}
                className="w-full mt-3 py-3.5 px-4 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#7b2ce0] text-white font-bold text-sm rounded-full shadow-[0_10px_24px_-6px_rgba(88,29,181,0.5)] transition-all active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-75"
              >
                {isCheckingEmail ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Checking Email Availability...</span>
                  </>
                ) : (
                  <>
                    <span>Next: Business Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Already have account */}
              <div className="text-center pt-2 text-xs text-[#675f80]">
                Already have an account?{" "}
                <a href="/login" className="font-bold text-[#581db5] hover:underline">
                  Sign in
                </a>
              </div>
            </form>
          </div>
        )}

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* STEP 2: BUSINESS DETAILS                                             */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        {step === 2 && (
          <form onSubmit={handleStep2Next} className="space-y-4 animate-fade-in">
            {/* Top Indicator */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1.5">
                <span>Step 2 of 4</span>
                <span className="text-[#481268]">50% Completed</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                <div className="w-1/2 h-full bg-[#481268] rounded-full transition-all duration-300" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Tell us about your business
              </h2>
            </div>

            {/* Business / Company Name */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Business / Company Name *
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => {
                  setBusinessName(e.target.value);
                  clearFieldError("businessName");
                }}
                placeholder="Enter business or company name"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                  fieldErrors.businessName
                    ? "border-rose-500 ring-2 ring-rose-200/80 bg-rose-50/20 text-rose-900"
                    : "border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#481268] focus:border-transparent"
                }`}
              />
              {fieldErrors.businessName && (
                <p className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 mt-1 animate-fade-in">
                  <span>⚠️</span> {fieldErrors.businessName}
                </p>
              )}
            </div>

            {/* Business Type */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Business Type *
              </label>
              <CustomDropdown
                value={businessType}
                onChange={(val) => {
                  setBusinessType(val);
                  clearFieldError("businessType");
                }}
                options={BUSINESS_TYPES}
                placeholder="Select Business Type"
                hasError={Boolean(fieldErrors.businessType)}
              />
              {fieldErrors.businessType && (
                <p className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 mt-1 animate-fade-in">
                  <span>⚠️</span> {fieldErrors.businessType}
                </p>
              )}
            </div>

            {/* Year Established */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Year Established
              </label>
              <CustomDropdown
                value={yearEstablished}
                onChange={setYearEstablished}
                options={ESTABLISHED_YEARS}
                placeholder="Select Year Established"
              />
            </div>

            {/* Business Email */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Business Email *
              </label>
              <input
                type="email"
                required
                value={businessEmail}
                onChange={(e) => {
                  setBusinessEmail(e.target.value);
                  clearFieldError("businessEmail");
                }}
                placeholder="Enter business email"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                  fieldErrors.businessEmail
                    ? "border-rose-500 ring-2 ring-rose-200/80 bg-rose-50/20 text-rose-900"
                    : "border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#481268] focus:border-transparent"
                }`}
              />
              {fieldErrors.businessEmail && (
                <p className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 mt-1 animate-fade-in">
                  <span>⚠️</span> {fieldErrors.businessEmail}
                </p>
              )}
            </div>

            {/* Business Phone */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Business Phone
              </label>
              <div className="flex gap-2">
                <div className="w-32 shrink-0">
                  <CountryCodeSelect
                    value={businessPhoneCode}
                    onChange={setBusinessPhoneCode}
                  />
                </div>
                <input
                  type="tel"
                  value={businessPhone}
                  onChange={(e) => setBusinessPhone(e.target.value)}
                  placeholder="Enter business phone"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#481268] focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Website (Optional) */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Website (Optional)
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="Enter website URL"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#481268] focus:border-transparent transition-all"
              />
            </div>

            {/* Location: Country & State */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Country *
                </label>
                <CustomDropdown
                  value={country}
                  onChange={(val) => {
                    setCountry(val);
                    clearFieldError("country");
                  }}
                  options={BUSINESS_COUNTRIES}
                  placeholder="Select Country"
                  hasError={Boolean(fieldErrors.country)}
                />
                {fieldErrors.country && (
                  <p className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 mt-1 animate-fade-in">
                    <span>⚠️</span> {fieldErrors.country}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  State / Province
                </label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Select state"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#481268] transition-all"
                />
              </div>
            </div>

            {/* City */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  clearFieldError("city");
                }}
                placeholder="Enter city"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                  fieldErrors.city
                    ? "border-rose-500 ring-2 ring-rose-200/80 bg-rose-50/20 text-rose-900"
                    : "border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#481268] transition-all"
                }`}
              />
              {fieldErrors.city && (
                <p className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 mt-1 animate-fade-in">
                  <span>⚠️</span> {fieldErrors.city}
                </p>
              )}
            </div>

            {/* Business Address */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Business Address *
              </label>
              <input
                type="text"
                required
                value={businessAddress}
                onChange={(e) => {
                  setBusinessAddress(e.target.value);
                  clearFieldError("businessAddress");
                }}
                placeholder="Enter full business address"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                  fieldErrors.businessAddress
                    ? "border-rose-500 ring-2 ring-rose-200/80 bg-rose-50/20 text-rose-900"
                    : "border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#481268] transition-all"
                }`}
              />
              {fieldErrors.businessAddress && (
                <p className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 mt-1 animate-fade-in">
                  <span>⚠️</span> {fieldErrors.businessAddress}
                </p>
              )}
            </div>

            {/* PIN / ZIP Code */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                PIN / ZIP Code
              </label>
              <input
                type="text"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="Enter PIN / ZIP code"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#481268] transition-all"
              />
            </div>

            {/* Navigation Buttons: Back & Next */}
            <div className="flex items-center justify-between pt-4 gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-6 py-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-2xs"
              >
                Back
              </button>
              <button
                type="submit"
                className="px-8 py-3 rounded-2xl bg-[#481268] hover:bg-[#3b0e56] text-white font-bold text-xs sm:text-sm transition-all shadow-md active:scale-[0.99] cursor-pointer flex items-center gap-2"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* STEP 3: SERVICES & EXPERTISE                                         */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            {/* Top Indicator */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1.5">
                <span>Step 3 of 4</span>
                <span className="text-[#481268]">75% Completed</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                <div className="w-3/4 h-full bg-[#481268] rounded-full transition-all duration-300" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Your Services & Expertise
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Select the services you provide and destinations you specialize in.
              </p>
            </div>

            {/* Primary Speciality (Limit to Only 1) */}
            <div className={`transition-all ${fieldErrors.selectedServices ? "p-3 rounded-2xl border-2 border-rose-400 bg-rose-50/20" : ""}`}>
              <div className="flex items-center justify-between mb-2.5 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-800">
                    Primary Speciality (Select only 1) *
                  </label>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Choose your single core visa &amp; immigration speciality.
                  </p>
                </div>
                {fieldErrors.selectedServices && (
                  <span className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 animate-fade-in shrink-0">
                    ⚠️ Please select 1 speciality
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {AVAILABLE_SERVICES.map((s) => {
                  const Icon = s.icon;
                  const isSelected = primarySpeciality === s.name;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selectPrimarySpeciality(s.name)}
                      className={`relative p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer min-h-[88px] ${
                        isSelected
                          ? "border-2 border-[#481268] bg-purple-50/60 shadow-xs"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-2">
                        <div className={`p-1.5 rounded-xl ${isSelected ? "bg-[#481268] text-white" : "bg-slate-100 text-slate-600"}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                          isSelected ? "border-[#481268] bg-[#481268] text-white" : "border-slate-300 bg-white"
                        }`}>
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                      </div>

                      <span className={`text-xs font-bold leading-snug ${isSelected ? "text-slate-900" : "text-slate-700"}`}>
                        {s.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Secondary Specialities (Visa Categories Only) */}
            <div>
              <div className="mb-2.5">
                <label className="block text-xs font-bold text-slate-800">
                  Secondary Specialities (Visa categories only · Optional)
                </label>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Add other visa categories you handle (visa categories only — no forex, flights, or insurance).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SERVICES.filter((s) => s.name !== primarySpeciality).map((s) => {
                  const Icon = s.icon;
                  const isSelected = secondarySpecialities.includes(s.name);
                  return (
                    <button
                      key={`sec-${s.id}`}
                      type="button"
                      onClick={() => toggleSecondarySpeciality(s.name)}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#481268] bg-purple-50 text-[#481268] shadow-2xs"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{s.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Destinations Specialization */}
            <div className={`transition-all ${fieldErrors.selectedDestinations ? "p-3 rounded-2xl border-2 border-rose-400 bg-rose-50/20" : ""}`}>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-800">
                  Destinations you specialize in (Select all that apply) *
                </label>
                {fieldErrors.selectedDestinations && (
                  <span className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 animate-fade-in">
                    ⚠️ Please select this field
                  </span>
                )}
              </div>

              {/* Country search input */}
              <div className="relative mb-3">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={destinationSearch}
                  onChange={(e) => setDestinationSearch(e.target.value)}
                  placeholder="Search countries..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#481268] transition-all"
                />
              </div>

              {/* Selected Country Pills */}
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {selectedDestinations.map(d => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 border border-purple-200 text-[#481268] text-xs font-bold rounded-full"
                  >
                    <span>{d}</span>
                    <button
                      type="button"
                      onClick={() => toggleDestination(d)}
                      className="hover:text-red-500 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>

              {/* Quick Suggestion Chips */}
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-[11px] font-semibold text-slate-400 mr-1">
                  Suggestions:
                </span>
                {(destinationSearch ? filteredDestinations : POPULAR_DESTINATIONS.filter(d => !selectedDestinations.includes(d))).slice(0, 6).map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDestination(d)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold rounded-full transition-all cursor-pointer flex items-center gap-1"
                  >
                    <span>+ {d}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Years of Experience */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-800">
                  Years of Experience *
                </label>
                {fieldErrors.experience && (
                  <span className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 animate-fade-in">
                    ⚠️ Please select this field
                  </span>
                )}
              </div>
              <CustomDropdown
                value={experience}
                onChange={(val) => {
                  setExperience(val);
                  clearFieldError("experience");
                }}
                options={EXPERIENCE_OPTIONS}
                placeholder="Select Years of Experience"
                hasError={Boolean(fieldErrors.experience)}
              />
            </div>

            {/* Languages Spoken */}
            <div className={`transition-all ${fieldErrors.selectedLanguages ? "p-3 rounded-2xl border-2 border-rose-400 bg-rose-50/20" : ""}`}>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-800">
                  Languages Spoken *
                </label>
                {fieldErrors.selectedLanguages && (
                  <span className="text-[11px] sm:text-xs text-rose-600 font-bold flex items-center gap-1 animate-fade-in">
                    ⚠️ Please select this field
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_LANGUAGES.map(lang => {
                  const isSel = selectedLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleLanguage(lang)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        isSel
                          ? "border-[#481268] bg-[#481268] text-white shadow-2xs"
                          : "border-slate-200 bg-slate-50/80 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Payment & Trust Preferences */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-2">
                Payment &amp; Trust Settings
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setEscrowAccepted(v => !v)}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    escrowAccepted
                      ? "border-emerald-400 bg-emerald-50/60 text-emerald-950"
                      : "border-slate-200 bg-slate-50/60 text-slate-600"
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">Escrow Accepted</div>
                    <div className="text-[11px] text-slate-500">Protected stage-by-stage client escrow</div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${escrowAccepted ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"}`}>
                    {escrowAccepted ? "Yes" : "No"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setMilestonePayment(v => !v)}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    milestonePayment
                      ? "border-blue-400 bg-blue-50/60 text-blue-950"
                      : "border-slate-200 bg-slate-50/60 text-slate-600"
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">Milestone Payment</div>
                    <div className="text-[11px] text-slate-500">Accept structured milestone installments</div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${milestonePayment ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-600"}`}>
                    {milestonePayment ? "Yes" : "No"}
                  </span>
                </button>
              </div>
            </div>

            {/* Navigation Buttons: Back & Next */}
            <div className="flex items-center justify-between pt-4 gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-2xs"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleStep3Next}
                className="px-8 py-3 rounded-2xl bg-[#481268] hover:bg-[#3b0e56] text-white font-bold text-xs sm:text-sm transition-all shadow-md active:scale-[0.99] cursor-pointer flex items-center gap-2"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* STEP 4: REVIEW & SUBMIT (Documents omitted per user request)          */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        {step === 4 && (
          <div className="space-y-6 animate-fade-in">
            {isVerifyingEmail ? (
              /* ─── Email Verification Screen (Code sent to Email) ─── */
              <div className="space-y-6 animate-fade-in text-center py-2 sm:py-4">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-purple-50 border border-purple-200 flex items-center justify-center text-[#481268] shadow-inner">
                  <Mail className="w-8 h-8" />
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Verify Your Email
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
                    We sent a 6-digit verification code to{" "}
                    <span className="font-bold text-slate-900 break-all">{businessEmail || email}</span>.
                    Enter the code below to complete your registration and access your dashboard.
                  </p>
                </div>

                {/* Status Banners */}
                {otpSuccessMsg && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm rounded-2xl font-semibold flex items-center justify-center gap-2 max-w-md mx-auto">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                    <span>{otpSuccessMsg}</span>
                  </div>
                )}

                {otpError && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs sm:text-sm rounded-2xl font-semibold flex items-center justify-center gap-2 max-w-md mx-auto">
                    <span className="shrink-0 text-base">⚠️</span>
                    <span>{otpError}</span>
                  </div>
                )}

                {/* 6-Digit OTP Input Boxes */}
                <div className="flex items-center justify-center gap-2 sm:gap-3 py-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => { otpInputRefs.current[idx] = el; }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-11 h-14 sm:w-14 sm:h-16 text-center text-xl sm:text-2xl font-black rounded-2xl border-2 border-slate-300 focus:border-[#481268] focus:ring-4 focus:ring-purple-100 focus:outline-none transition-all bg-white text-slate-900 shadow-2xs"
                      autoFocus={idx === 0}
                    />
                  ))}
                </div>

                {/* Verify & Proceed Button */}
                <button
                  type="button"
                  onClick={() => handleVerifyAndSubmit()}
                  disabled={isVerifyingOtp || otpDigits.some(d => !d)}
                  className="w-full max-w-md mx-auto py-4 px-6 bg-[#481268] hover:bg-[#3b0e56] text-white font-bold text-sm sm:text-base rounded-2xl shadow-lg transition-all active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-50"
                >
                  {isVerifyingOtp ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Verifying & Setting Up Dashboard...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Verify Code & Go to Dashboard</span>
                    </>
                  )}
                </button>

                {/* Resend Code Section */}
                <div className="flex items-center justify-center gap-2 text-xs text-slate-500 pt-1">
                  <span>Didn't receive the code?</span>
                  {resendCooldown > 0 ? (
                    <span className="font-semibold text-slate-400">Resend in {resendCooldown}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isSendingOtp}
                      className="font-bold text-[#481268] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      {isSendingOtp ? "Sending..." : "Resend Code"}
                    </button>
                  )}
                </div>

                {/* Back to Edit Details */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => { setIsVerifyingEmail(false); setOtpError(""); setOtpSuccessMsg(""); }}
                    className="text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer transition-colors"
                  >
                    ← Back to Review & Edit Details
                  </button>
                </div>
              </div>
            ) : (
              /* ─── Standard Step 4 Review & Submit ─── */
              <>
                {/* Top Indicator */}
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1.5">
                    <span>Step 4 of 4</span>
                    <span className="text-[#481268]">100% Completed</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                    <div className="w-full h-full bg-[#481268] rounded-full transition-all duration-300" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Review & Submit
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Please review your information before submitting.
                  </p>
                </div>

                {/* Summary Box with Edit link */}
                <div className="bg-slate-50/70 border border-slate-200/90 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <h3 className="text-sm font-bold text-slate-900">
                      Summary
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs font-bold text-[#481268] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>

                  {/* Item: Business Name */}
                  <div className="flex items-start gap-3 text-xs sm:text-sm">
                    <div className="p-1.5 rounded-lg bg-purple-50 text-[#481268] shrink-0 mt-0.5">
                      <Building className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">Business Name</div>
                      <div className="font-bold text-slate-800">{businessName || "Not provided"}</div>
                    </div>
                  </div>

                  {/* Item: Business Type */}
                  <div className="flex items-start gap-3 text-xs sm:text-sm">
                    <div className="p-1.5 rounded-lg bg-purple-50 text-[#481268] shrink-0 mt-0.5">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">Business Type</div>
                      <div className="font-bold text-slate-800">{businessType}</div>
                    </div>
                  </div>

                  {/* Item: Specialities */}
                  <div className="flex items-start gap-3 text-xs sm:text-sm">
                    <div className="p-1.5 rounded-lg bg-purple-50 text-[#481268] shrink-0 mt-0.5">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">Primary Speciality</div>
                      <div className="font-bold text-slate-800">{primarySpeciality}</div>
                      {secondarySpecialities.length > 0 && (
                        <div className="text-[11px] text-slate-500 mt-1">
                          Secondary: <span className="font-semibold text-slate-700">{secondarySpecialities.join(", ")}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Item: Destinations */}
                  <div className="flex items-start gap-3 text-xs sm:text-sm">
                    <div className="p-1.5 rounded-lg bg-purple-50 text-[#481268] shrink-0 mt-0.5">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">Destinations</div>
                      <div className="font-bold text-slate-800">{selectedDestinations.join(", ")}</div>
                    </div>
                  </div>

                  {/* Item: Experience */}
                  <div className="flex items-start gap-3 text-xs sm:text-sm">
                    <div className="p-1.5 rounded-lg bg-purple-50 text-[#481268] shrink-0 mt-0.5">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">Experience</div>
                      <div className="font-bold text-slate-800">{experience}</div>
                    </div>
                  </div>

                  {/* Item: Languages */}
                  <div className="flex items-start gap-3 text-xs sm:text-sm">
                    <div className="p-1.5 rounded-lg bg-purple-50 text-[#481268] shrink-0 mt-0.5">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">Languages</div>
                      <div className="font-bold text-slate-800">{selectedLanguages.join(", ")}</div>
                    </div>
                  </div>

                  {/* Item: Referral / Channel Partner Code (if present) */}
                  {referralCode && (
                    <div className="flex items-start gap-3 text-xs sm:text-sm">
                      <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 shrink-0 mt-0.5">
                        <Tag className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-slate-400">Referral / Partner Code</div>
                        <div className="font-bold font-mono text-emerald-700">{referralCode}</div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Mandatory Service Provider Commission & Escrow Agreement */}
                <div className={`p-4 rounded-2xl bg-purple-50/50 border transition-colors ${providerShake ? "input-error" : providerError ? "border-red-400" : "border-purple-200/80"}`}>
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={providerAgreed}
                      onChange={(e) => {
                        setProviderAgreed(e.target.checked);
                        if (e.target.checked) {
                          setProviderError("");
                          setProviderShake(false);
                        }
                      }}
                      className="mt-0.5 w-4 h-4 rounded accent-purple-600 cursor-pointer shrink-0"
                    />
                    <span className="text-sm text-slate-600 leading-relaxed font-medium">
                      I agree to the{" "}
                      <a href="/terms" target="_blank" rel="noopener noreferrer" className="font-bold text-[#481268] underline hover:text-purple-900">
                        Service Provider Terms
                      </a>
                      , Platform Commission Structure, and{" "}
                      <a href="/escrow" target="_blank" rel="noopener noreferrer" className="font-bold text-[#481268] underline hover:text-purple-900">
                        Escrow Settlement Policy
                      </a>. I authorize AbroadZen / Logiqall Technologies to deduct the agreed platform commission/service fee from each released milestone.
                    </span>
                  </label>
                  {providerError && (
                    <p className="text-xs text-red-600 font-semibold mt-2 pl-6">{providerError}</p>
                  )}
                </div>

                {/* Step 4 Error Banner */}
                {errorMsg && (
                  <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 text-xs sm:text-sm font-semibold flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="shrink-0 text-lg">⚠️</span>
                      <span className="leading-snug">{errorMsg}</span>
                    </div>
                    {(errorMsg.toLowerCase().includes('already registered') || errorMsg.toLowerCase().includes('login')) && (
                      <a
                        href="/login?tab=expert"
                        className="shrink-0 px-4 py-2 bg-[#481268] hover:bg-[#3b0e56] text-white text-xs font-bold rounded-xl transition-all shadow-xs whitespace-nowrap"
                      >
                        Log In Now →
                      </a>
                    )}
                  </div>
                )}

                {/* Submit Application Button: sends 6-digit verification code to email */}
                <button
                  type="button"
                  onClick={handleInitiateEmailVerification}
                  disabled={isSendingOtp || isSubmitting}
                  className="w-full py-4 px-6 bg-[#481268] hover:bg-[#3b0e56] text-white font-bold text-sm sm:text-base rounded-2xl shadow-lg transition-all active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSendingOtp ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Sending Verification Code...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Application</span>
                    </>
                  )}
                </button>

                {/* Footer subtext */}
                <p className="text-center text-xs text-slate-400 font-medium">
                  We will send a 6-digit verification code to your email upon submission.
                </p>

                {/* Back Button */}
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    ← Back to Services & Expertise
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ──────────────────────────────────────────────────────────────────── */}
        {/* STEP 5: CELEBRATION / SUCCESS SCREEN                                 */}
        {/* ──────────────────────────────────────────────────────────────────── */}
        {step === 5 && (
          <div className="text-center py-6 sm:py-8 space-y-4 animate-fade-in">
            {/* Animated Badge */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-3xl bg-purple-50 border border-purple-200 flex items-center justify-center text-[#481268] shadow-inner animate-bounce">
              <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Application Submitted!
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Thank you for applying to become a verified Abroad Zen Service Provider. We have sent a confirmation email to <span className="font-bold text-slate-900">{businessEmail || email}</span>.
            </p>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl max-w-md mx-auto text-left text-xs space-y-2">
              <div className="font-bold text-slate-800">What happens next?</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-600">
                <li>Our verification team will review your business credentials.</li>
                <li>Your listing on the Abroad Zen marketplace will be activated upon review.</li>
                <li>You can now access your Service Provider Dashboard to customize your profile and consultation fees.</li>
              </ul>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-sm mx-auto">
              <a
                href="/service-provider/dashboard"
                className="w-full sm:w-auto py-3.5 px-6 bg-[#481268] hover:bg-[#3b0e56] text-white font-bold text-xs sm:text-sm rounded-2xl shadow-md transition-all text-center"
              >
                Go to Service Provider Dashboard
              </a>
              <a
                href="/"
                className="w-full sm:w-auto py-3.5 px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-2xl transition-all text-center"
              >
                Return to Home
              </a>
            </div>
          </div>
        )}

      </div>

      {/* ─── Dedicated "Already Registered" Popup Modal ────────────────────── */}
      {showAlreadyRegisteredModal && (
        <div className="fixed inset-0 z-[99999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-7 border border-slate-100 text-center relative animate-scale-up">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setShowAlreadyRegisteredModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icon Header */}
            <div className="w-16 h-16 mx-auto rounded-3xl bg-purple-50 border border-purple-200/80 flex items-center justify-center text-[#481268] shadow-inner mb-4">
              <Mail className="w-8 h-8" />
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Account Already Registered
            </h3>

            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              The email <strong className="text-slate-900 font-bold break-all">{existingRegisteredEmail || email}</strong> is already registered on Abroad Zen.
            </p>

            <div className="mt-4 p-3.5 bg-purple-50/60 border border-purple-100 rounded-2xl text-xs text-purple-900 font-medium text-left flex items-start gap-2.5">
              <span className="text-base leading-none">💡</span>
              <span>Each email can only be registered once. If this is your account, please log in below. Otherwise, use another email to sign up.</span>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 space-y-2.5">
              <a
                href={`/login?tab=expert&email=${encodeURIComponent(existingRegisteredEmail || email)}`}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#481268] hover:bg-[#3b0e56] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Log In to Your Account</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => {
                  setShowAlreadyRegisteredModal(false);
                  if (step !== 1) setStep(1);
                  setTimeout(() => {
                    const emailInput = document.getElementById("expert-signup-email");
                    if (emailInput) (emailInput as HTMLInputElement).focus();
                  }, 100);
                }}
                className="w-full py-3 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Use a Different Email
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export function ExpertSignupPortal() {
  return (
    <AuthProvider>
      <ExpertSignupPortalContent />
    </AuthProvider>
  );
}

export default ExpertSignupPortal;
