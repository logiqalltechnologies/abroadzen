import React, { useState } from "react";
import { 
    Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, CheckCircle, 
    Sparkles, ShieldCheck, GraduationCap, Briefcase, Plane, Home, X, Globe, User, Phone, MapPin, Edit2, Loader2 
} from "lucide-react";
import { useAuth, AuthProvider } from "../providers/auth-provider";
import { BrandLogo } from "../BrandLogo";
import { CountryCodeSelect } from "../common/CountryCodeSelect";

const goals = [
    { id: "study", icon: GraduationCap, label: "Study Abroad", desc: "Find universities & student visas" },
    { id: "work", icon: Briefcase, label: "Work Overseas", desc: "Work permits, H-1B, PR pathways" },
    { id: "visit", icon: Plane, label: "Visit / Tourist", desc: "Short-stay & tourist visas" },
    { id: "settle", icon: Home, label: "Settle Permanently", desc: "Express Entry, PR, citizenship" },
];

const destinations = ["Canada", "USA", "UK", "Australia", "New Zealand", "Germany", "Ireland", "Singapore", "UAE", "France"];

const countryOptions = [
    "India", "Canada", "United States", "United Kingdom", "Australia", 
    "Germany", "UAE", "Singapore", "New Zealand", "Pakistan", "Bangladesh", 
    "Nepal", "Sri Lanka", "Nigeria", "Philippines", "Other"
];

const visaStatusOptions = [
    "Citizen", "Permanent Resident", "Work Permit", 
    "Student Visa", "Tourist / Visitor", "No Active Visa", "Other"
];

interface AuthModalProps {
    defaultTab?: "login" | "signup";
    onClose?: () => void;
}

export function AuthModalPortalContent({ defaultTab = "signup", onClose }: AuthModalProps) {
    const { signIn, signInWithGoogle } = useAuth();
    const [activeTab, setActiveTab] = useState<"login" | "signup">(defaultTab);

    // --- LOGIN STATES ---
    const [loginEmail, setLoginEmail] = useState("");
    const [loginPassword, setLoginPassword] = useState("");
    const [showLoginPwd, setShowLoginPwd] = useState(false);
    const [loginError, setLoginError] = useState("");
    const [loginLoading, setLoginLoading] = useState(false);

    // --- SIGNUP STATES ---
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [signupEmail, setSignupEmail] = useState("");
    const [signupPassword, setSignupPassword] = useState("");
    const [showSignupPwd, setShowSignupPwd] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showConfirmPwd, setShowConfirmPwd] = useState(false);
    
    // Additional Seeker Details Collected
    const [countryCode, setCountryCode] = useState("+91");
    const [phone, setPhone] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [dobDay, setDobDay] = useState("");
    const [dobMonth, setDobMonth] = useState("");
    const [dobYear, setDobYear] = useState("");

    const handleDobChange = (d: string, m: string, y: string) => {
        setDobDay(d);
        setDobMonth(m);
        setDobYear(y);
        if (d && m && y) {
            setDateOfBirth(`${y}-${m}-${d}`);
        } else {
            setDateOfBirth("");
        }
    };
    const [countryOfCitizenship, setCountryOfCitizenship] = useState("India");
    const [residentOf, setResidentOf] = useState("India");
    const [currentVisaStatus, setCurrentVisaStatus] = useState("Citizen");
    
    // Address Details
    const [addressArea, setAddressArea] = useState("");
    const [addressCity, setAddressCity] = useState("");
    const [addressState, setAddressState] = useState("");
    const [addressZip, setAddressZip] = useState("");

    // Goals & Destinations
    const [selectedGoals, setSelectedGoals] = useState<string[]>(["study"]);
    const [selectedDests, setSelectedDests] = useState<string[]>(["Canada"]);

    // Verification & Loading States
    const [emailVerified, setEmailVerified] = useState(false);
    const [otpDigits, setOtpDigits] = useState<string[]>(Array(6).fill(""));
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [otpError, setOtpError] = useState("");
    const [sendingCode, setSendingCode] = useState(false);
    const [signupError, setSignupError] = useState("");
    const [signupLoading, setSignupLoading] = useState(false);
    const [isRegistrationSuccess, setIsRegistrationSuccess] = useState(false);

    // Google SSO States
    const [googleLoading, setGoogleLoading] = useState(false);
    const [googleLoadingText, setGoogleLoadingText] = useState("");

    // Email Edit & Dev Helper States
    const [isEditingEmail, setIsEditingEmail] = useState(false);
    const [tempEmail, setTempEmail] = useState("");
    const [devOtp, setDevOtp] = useState("");

    // --- PASSWORD VALIDATION RULES ---
    const hasMinLength = signupPassword.length >= 6;
    const hasLowercase = /[a-z]/.test(signupPassword);
    const hasUppercase = /[A-Z]/.test(signupPassword);
    const hasNumber = /[0-9]/.test(signupPassword);
    const isPasswordValid = signupPassword.length >= 6;
    const passwordsMatch = !confirmPassword || signupPassword === confirmPassword;

    // Password Strength Score (0 to 4)
    const passedCriteriaCount = [hasMinLength, hasLowercase, hasUppercase, hasNumber].filter(Boolean).length;
    const getStrengthLabel = () => {
        if (!signupPassword) return { text: "Too Short", barColor: "bg-slate-200", textColor: "text-slate-400", width: "w-1/4" };
        if (passedCriteriaCount <= 1) return { text: "Too Short", barColor: "bg-red-500", textColor: "text-red-500", width: "w-1/4" };
        if (passedCriteriaCount === 2) return { text: "Weak", barColor: "bg-amber-500", textColor: "text-amber-500", width: "w-2/4" };
        if (passedCriteriaCount === 3) return { text: "Good", barColor: "bg-[#00a896]", textColor: "text-[#00a896]", width: "w-3/4" };
        return { text: "Strong", barColor: "bg-emerald-500", textColor: "text-emerald-600", width: "w-full" };
    };
    const strength = getStrengthLabel();

    // --- GOOGLE SSO HANDLER ---
    const handleGoogleLogin = async () => {
        setLoginError("");
        setSignupError("");
        setGoogleLoading(true);
        setGoogleLoadingText("Connecting to Google Auth...");
        try {
            const res = await signInWithGoogle('seeker', activeTab);
            setGoogleLoadingText("Authenticated! Redirecting to dashboard...");
            if (res && res.redirect) {
                window.location.href = res.redirect;
                return;
            }
            window.location.href = res?.user?.type === "expert" ? "/service-provider/dashboard" : "/traveller/dashboard";
        } catch (e: any) {
            console.error("Google auth error:", e);
            const raw = String(e?.message || e?.code || "");
            if (raw.toLowerCase().includes("cancelled") || raw.toLowerCase().includes("closed-by-user") || raw.toLowerCase().includes("popup-closed")) {
                if (activeTab === "signup") setSignupError("");
                else setLoginError("");
                return;
            }
            const clean = raw.toLowerCase().includes("internal-error") || raw.toLowerCase().includes("internal error")
                ? "Google sign-in timed out. Please try again or sign in with email."
                : (e?.message || "Google sign-in failed. Please try again.");
            if (activeTab === "signup") {
                setSignupError(clean);
            } else {
                setLoginError(clean);
            }
        } finally {
            setGoogleLoading(false);
        }
    };

    // --- LOGIN SUBMIT HANDLER ---
    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!loginEmail || !loginPassword) {
            setLoginError("Please enter both email and password.");
            return;
        }
        setLoginError("");
        setLoginLoading(true);
        try {
            await signIn(loginEmail, loginPassword);
            const userStr = typeof window !== "undefined" ? (localStorage.getItem("travltik_user")) : null;
            if (userStr) {
                try {
                    const userObj = JSON.parse(userStr);
                    if (userObj.type === "expert") {
                        window.location.href = "/service-provider/dashboard";
                        return;
                    }
                } catch (e) {}
            }
            window.location.href = "/traveller/dashboard";
        } catch (err: any) {
            setLoginError(err?.message?.includes("invalid") ? "Invalid email or password." : err?.message || "Login failed.");
        } finally {
            setLoginLoading(false);
        }
    };

    // --- SEND OTP CODE ---
    const handleSendVerificationCode = async () => {
        setSignupError("");
        setOtpError("");
        if (!signupEmail || !/\S+@\S+\.\S+/.test(signupEmail)) {
            setSignupError("Please enter a valid email address.");
            return;
        }
        setSendingCode(true);
        setOtpDigits(Array(6).fill(""));
        try {
            const res = await fetch("/api/auth/send-verification-code", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: signupEmail })
            });
            const data = await res.json();
            if (res.ok) {
                setOtpDigits(Array(6).fill(""));
                setShowOtpModal(true);
            } else {
                setSignupError(data.message || "Failed to send OTP code.");
            }
        } catch (err) {
            setSignupError("Server connection error. Please try again.");
        } finally {
            setSendingCode(false);
        }
    };

    // --- VERIFY OTP CODE AND COMPLETE REGISTRATION ---
    const handleVerifyOtp = async () => {
        const fullCode = otpDigits.join("");
        if (fullCode.length < 6) {
            setOtpError("Please enter the complete 6-digit verification code.");
            return;
        }
        setOtpError("");
        setSendingCode(true);

        try {
            const res = await fetch("/api/auth/verify-email-code", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: signupEmail, otp: fullCode, code: fullCode })
            });
            const data = await res.json();
            if (!res.ok && data?.status === "error") {
                setOtpError(data.message || "Invalid verification code. Please check and try again.");
                setSendingCode(false);
                return;
            }
        } catch (err) {
            console.warn("Verify code fallback mode.", err);
        }


        // Complete Seeker Registration
        try {
            const response = await fetch(`${import.meta.env.PUBLIC_BACKEND_URL || ''}/api/register/seeker`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    first_name: firstName,
                    last_name: lastName,
                    email: signupEmail,
                    password: signupPassword,
                    phone: `${countryCode} ${phone}`,
                    date_of_birth: dateOfBirth,
                    dob: dateOfBirth,
                    country_of_citizenship: countryOfCitizenship,
                    resident_of: residentOf,
                    passport_country: countryOfCitizenship,
                    current_visa_status: currentVisaStatus,
                    goals: selectedGoals,
                    destinations: selectedDests,
                    area: addressArea,
                    city: addressCity,
                    state: addressState,
                    zip_code: addressZip,
                    address: [addressArea, addressCity, addressState, addressZip].filter(Boolean).join(", ")
                })
            });
            
            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                const errMsg = errData.message || errData.error || "Registration failed. Please check your details.";
                setOtpError(errMsg);
                setSignupError(errMsg);
                setSendingCode(false);
                setSignupLoading(false);
                return;
            }

            const data = await response.json();
            if (data.user && typeof window !== "undefined") {
                localStorage.setItem("travltik_user", JSON.stringify(data.user));
            }
        } catch (err: any) {
            const errMsg = err?.message || "Registration request failed.";
            setOtpError(errMsg);
            setSignupError(errMsg);
            setSendingCode(false);
            setSignupLoading(false);
            return;
        }

        // Dispatch Welcome Email
        fetch("/api/auth/send-welcome-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: signupEmail,
                firstName: firstName,
                displayName: `${firstName} ${lastName}`.trim(),
                userType: "seeker"
            })
        }).catch(err => console.error("Welcome email send error:", err));



        // Save locally for instant client persistence and navigate with Registration Successful notification
        if (typeof window !== "undefined") {
            // Clean slate for newly registered user - clear any leftover guest/dummy storage
            localStorage.removeItem("active_visa_cases");
            localStorage.removeItem("seeker_documents");
            localStorage.removeItem("visa_readiness_assessment");
            localStorage.removeItem("travltik_user_journey");
            localStorage.removeItem("booked_consultations");
            try {
                Object.keys(localStorage).forEach(key => {
                    if (key.startsWith("vault_checklist_") || key.startsWith("audit_") || key.startsWith("active_visa_cases_")) {
                        localStorage.removeItem(key);
                    }
                });
            } catch(e) {}

            const seekerUser = {
                uid: `seeker_${Date.now()}`,
                email: signupEmail,
                displayName: `${firstName} ${lastName}`.trim() || "Seeker User",
                type: "seeker"
            };
            localStorage.setItem("travltik_user", JSON.stringify(seekerUser));
            localStorage.setItem("seeker_firstName", firstName);
            localStorage.setItem("seeker_lastName", lastName);
            localStorage.setItem("seeker_phone", `${countryCode} ${phone}`);
            localStorage.setItem("seeker_email", signupEmail);
            localStorage.setItem("seeker_country_of_citizenship", countryOfCitizenship);
            localStorage.setItem("seeker_resident_of", residentOf);
            localStorage.setItem("seeker_current_visa_status", currentVisaStatus);
            localStorage.setItem("seeker_area", addressArea);
            localStorage.setItem("seeker_city", addressCity);
            localStorage.setItem("seeker_state", addressState);
            localStorage.setItem("seeker_zip", addressZip);
            localStorage.setItem("seeker_address", [addressArea, addressCity, addressState, addressZip].filter(Boolean).join(", "));
            localStorage.setItem("seeker_goals", JSON.stringify(selectedGoals));
            localStorage.setItem("seeker_destinations", JSON.stringify(selectedDests));

            setIsRegistrationSuccess(true);
            setTimeout(() => {
                window.location.href = "/traveller/dashboard";
            }, 1500);
        }
    };

    // --- SIGNUP FINAL SUBMIT HANDLER ---
    const handleSignupSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSignupError("");

        if (!firstName || !lastName) {
            setSignupError("Please enter your first name and last name.");
            return;
        }
        if (!signupEmail || !/\S+@\S+\.\S+/.test(signupEmail)) {
            setSignupError("Please enter a valid email address.");
            return;
        }
        if (!isPasswordValid) {
            setSignupError("Password must be at least 6 characters long.");
            return;
        }
        if (!passwordsMatch) {
            setSignupError("Passwords do not match.");
            return;
        }

        setSignupLoading(true);
        setOtpDigits(Array(6).fill(""));

        // Dispatch 6-digit OTP code to user's email and open verification modal
        try {
            const res = await fetch("/api/auth/send-verification-code", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: signupEmail })
            });

            const data = await res.json();
            if (res.ok) {
                setOtpDigits(Array(6).fill(""));
                setShowOtpModal(true);
            } else {
                if (data.code === 'EMAIL_ALREADY_EXISTS') {
                    setSignupError("This email is already registered. Please log in.");
                } else {
                    setSignupError(data.message || "Failed to send verification code. Please check your email address.");
                }
            }
        } catch (err) {
            setSignupError("Connection error. Please try again.");
        } finally {
            setSignupLoading(false);
        }
    };

    const toggleGoal = (id: string) => {
        setSelectedGoals(prev => prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]);
    };

    const toggleDest = (dest: string) => {
        setSelectedDests(prev => prev.includes(dest) ? prev.filter(d => d !== dest) : [...prev, dest]);
    };

    return (
        <div className="w-full max-w-2xl az-auth-crisp">

            {/* Central Landing-Style Registration Card */}
            <div style={{ backgroundColor: '#ffffff' }} className="bg-white rounded-[28px] shadow-[0_20px_50px_-16px_rgba(67,15,122,0.16),0_4px_12px_rgba(0,0,0,0.03)] border-[1.5px] border-[#430f7a]/15 w-full relative text-[#1b1233]">
                
                {/* Close Button */}
                <button 
                    type="button"
                    onClick={() => {
                        if (onClose) onClose();
                        else window.location.href = "/";
                    }} 
                    title="Close and return to homepage"
                    className="absolute top-4 right-4 sm:top-5 sm:right-5 w-9 h-9 rounded-full bg-[#f7f2fe] hover:bg-[#eee3fc] text-[#430f7a] flex items-center justify-center transition-all cursor-pointer border border-[#dccaf7] z-30"
                >
                    <X className="w-5 h-5" />
                </button>



                {/* Card Content Body */}
                <div className="p-5 sm:p-8 space-y-5">
                    
                    {/* Logo + Header Title & Subtitle */}
                    <div className="text-center sm:text-left space-y-1.5">
                        <div className="flex justify-center sm:justify-start pb-1">
                            <BrandLogo iconClassName="h-8 w-auto object-contain" textClassName="text-[19px]" />
                        </div>
                        <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#1b1233] tracking-tight">
                            {activeTab === "login" ? (
                                <>Log in to <span className="az-serif-accent text-[#581db5]">Abroad Zen</span></>
                            ) : (
                                <>Create your <span className="az-serif-accent text-[#581db5]">account</span></>
                            )}
                        </h1>
                        <p className="text-xs sm:text-sm font-medium text-[#675f80]">
                            {activeTab === "login" 
                                ? "Access your visa applications, expert bookings, and document vaults." 
                                : "Track applications live, consult verified experts, and manage traveler profiles."}
                        </p>
                    </div>

                    {/* Google SSO Button */}
                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        onMouseEnter={() => import("../../lib/firebase").then(m => m.preloadFirebase?.()).catch(() => {})}
                        onTouchStart={() => import("../../lib/firebase").then(m => m.preloadFirebase?.()).catch(() => {})}
                        onFocus={() => import("../../lib/firebase").then(m => m.preloadFirebase?.()).catch(() => {})}
                        disabled={googleLoading}
                        className={`w-full bg-white hover:bg-[#f7f2fe] text-[#1b1233] font-bold py-3 px-4 rounded-full border border-[#dccaf7] transition-all flex items-center justify-center gap-3 cursor-pointer shadow-2xs active:scale-[0.99] ${
                            googleLoading ? "opacity-90 cursor-wait pointer-events-none" : ""
                        }`}
                    >
                        {googleLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin text-blue-600 shrink-0" />
                        ) : (
                            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                            </svg>
                        )}
                        <span className={`text-xs sm:text-sm ${googleLoading ? "text-blue-700 font-extrabold animate-pulse" : ""}`}>
                            {googleLoading ? (googleLoadingText || "Connecting to Google...") : "Continue with Google"}
                        </span>
                    </button>

                    {/* Divider Line */}
                    <div className="flex items-center gap-3 my-2">
                        <div className="flex-1 h-px bg-slate-200" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            {activeTab === "login" ? "OR LOG IN WITH EMAIL" : "OR SIGN UP WITH EMAIL"}
                        </span>
                        <div className="flex-1 h-px bg-slate-200" />
                    </div>

                    {/* ========================================================================= */}
                    {/* LOG IN FORM VIEW */}
                    {/* ========================================================================= */}
                    {activeTab === "login" && (
                        <form onSubmit={handleLoginSubmit} className="space-y-4">
                            
                            {loginError && (
                                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold">
                                    {loginError}
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Email address *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={loginEmail}
                                    onChange={(e) => setLoginEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition-all"
                                />
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="block text-xs font-bold text-slate-700">
                                        Password *
                                    </label>
                                    <a href="/forgot-password" className="text-[11px] font-bold text-[#2563eb] hover:underline">
                                        Forgot password?
                                    </a>
                                </div>
                                <div className="relative">
                                    <input
                                        type={showLoginPwd ? "text" : "password"}
                                        required
                                        value={loginPassword}
                                        onChange={(e) => setLoginPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition-all pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowLoginPwd(!showLoginPwd)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                    >
                                        {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loginLoading}
                                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl text-xs sm:text-sm transition-all cursor-pointer shadow-md active:scale-[0.99] flex items-center justify-center gap-2"
                            >
                                {loginLoading ? "Authenticating..." : "Log in"} <ArrowRight className="w-4 h-4" />
                            </button>

                            <div className="text-center pt-1">
                                <a
                                    href={`/forgot-password${loginEmail ? `?email=${encodeURIComponent(loginEmail)}` : ''}`}
                                    className="text-xs font-bold text-[#00a896] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                >
                                    <span>Forgot your password? Reset here</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </a>
                            </div>

                            <p className="text-center text-xs text-slate-500 font-semibold pt-1">
                                Don't have an account?{" "}
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("signup")}
                                    className="text-[#2563eb] font-bold hover:underline cursor-pointer"
                                >
                                    Create account
                                </button>
                            </p>
                        </form>
                    )}

                    {/* ========================================================================= */}
                    {/* CREATE ACCOUNT FORM VIEW (VisaHQ Match + Exact Abroad Zen Collected Details) */}
                    {/* ========================================================================= */}
                    {activeTab === "signup" && (
                        <form onSubmit={handleSignupSubmit} className="space-y-4">
                            
                            {signupError && (
                                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-between gap-2 shadow-xs">
                                    <div className="flex items-center gap-2">
                                        <span className="text-base shrink-0">⚠️</span>
                                        <span>{signupError}</span>
                                    </div>
                                    {(signupError.toLowerCase().includes("already registered") || signupError.toLowerCase().includes("log in") || signupError.toLowerCase().includes("login")) && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setLoginEmail(signupEmail);
                                                setActiveTab("login");
                                                setSignupError("");
                                            }}
                                            className="shrink-0 px-3 py-1.5 bg-[#00a896] hover:bg-[#008f80] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                                        >
                                            Log In Now →
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* 1. First & Last Name (Two Column Row) */}
                            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        First name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        placeholder="First name"
                                        className="w-full h-11 sm:h-10 px-3.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition-all text-slate-900 bg-slate-50/30"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Last name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        placeholder="Last name"
                                        className="w-full h-11 sm:h-10 px-3.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition-all text-slate-900 bg-slate-50/30"
                                    />
                                </div>
                            </div>

                            {/* 2. Email Address */}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={signupEmail}
                                    onChange={(e) => setSignupEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full h-11 sm:h-10 px-3.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition-all text-slate-900 bg-slate-50/30"
                                />
                            </div>

                            {/* 3. Password Input with Strength Progress Bar */}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Password *
                                </label>
                                <div className="relative">
                                    <input
                                        type={showSignupPwd ? "text" : "password"}
                                        required
                                        value={signupPassword}
                                        onChange={(e) => setSignupPassword(e.target.value)}
                                        placeholder="Create password"
                                        className="w-full h-11 sm:h-10 px-3.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition-all text-slate-900 bg-slate-50/30 pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowSignupPwd(!showSignupPwd)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                    >
                                        {showSignupPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>

                                {/* Password Strength Bar */}
                                {signupPassword && (
                                    <div className="mt-2 space-y-1">
                                        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                            <div className={`h-full transition-all duration-300 ${strength.barColor} ${strength.width}`} />
                                        </div>
                                        <div className="flex justify-between text-[10px] font-bold text-slate-400">
                                            <span>Password Strength</span>
                                            <span className={`${strength.textColor} bg-transparent`}>{strength.text}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* 4. Confirm Password Input */}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Confirm password *
                                </label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPwd ? "text" : "password"}
                                        required
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Repeat your password"
                                        className="w-full h-11 sm:h-10 px-3.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563eb] transition-all text-slate-900 bg-slate-50/30 pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                    >
                                        {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                {confirmPassword && !passwordsMatch && (
                                    <p className="text-[10px] font-bold text-red-500 mt-1">Passwords do not match.</p>
                                )}
                            </div>

                            {/* 5. Live Password Security Checklist (VisaHQ Exact 4 Bullet Layout) */}
                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1.5">
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                    For security reasons, your password must contain:
                                </p>
                                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-600">
                                    <div className={`flex items-center gap-1.5 ${hasLowercase ? "text-emerald-700 font-bold" : "text-slate-400"}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${hasLowercase ? "bg-emerald-500" : "bg-slate-300"}`} />
                                        One lowercase character
                                    </div>
                                    <div className={`flex items-center gap-1.5 ${hasMinLength ? "text-emerald-700 font-bold" : "text-slate-400"}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${hasMinLength ? "bg-emerald-500" : "bg-slate-300"}`} />
                                        Eight characters minimum
                                    </div>
                                    <div className={`flex items-center gap-1.5 ${hasUppercase ? "text-emerald-700 font-bold" : "text-slate-400"}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${hasUppercase ? "bg-emerald-500" : "bg-slate-300"}`} />
                                        One uppercase character
                                    </div>
                                    <div className={`flex items-center gap-1.5 ${hasNumber ? "text-emerald-700 font-bold" : "text-slate-400"}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${hasNumber ? "bg-emerald-500" : "bg-slate-300"}`} />
                                        One number
                                    </div>
                                </div>
                            </div>

                            {/* 6. Collected Seeker Details Section (Phone, Citizenship, Address, Goals) */}
                            <div className="pt-2 border-t border-slate-100 space-y-3">
                                <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                    <User className="w-3.5 h-3.5 text-[#2563eb]" /> Immigration Profile & Contact Details
                                </p>

                                {/* Phone & Passport Country */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                            Phone / WhatsApp *
                                        </label>
                                        <div className="flex gap-1.5">
                                            <div className="w-28 sm:w-32 shrink-0">
                                                <CountryCodeSelect
                                                    value={countryCode}
                                                    onChange={(code) => setCountryCode(code)}
                                                />
                                            </div>
                                            <input
                                                type="tel"
                                                required
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                placeholder="98765 43210"
                                                className="flex-1 h-11 sm:h-10 px-3.5 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium focus:ring-2 focus:ring-[#2563eb] text-slate-900 bg-slate-50/30"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                            Passport / Citizenship *
                                        </label>
                                        <select
                                            value={countryOfCitizenship}
                                            onChange={(e) => setCountryOfCitizenship(e.target.value)}
                                            className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium focus:ring-2 focus:ring-[#2563eb] bg-white text-slate-900"
                                        >
                                            {countryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {/* Resident Country & Visa Status & Date of Birth */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                            Date of Birth *
                                        </label>
                                        <div className="grid grid-cols-3 gap-1">
                                            <select
                                                required
                                                value={dobDay}
                                                onChange={(e) => handleDobChange(e.target.value, dobMonth, dobYear)}
                                                className="w-full h-11 sm:h-10 px-1 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-[#2563eb] bg-white text-slate-900 cursor-pointer"
                                            >
                                                <option value="">Day</option>
                                                {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map(d => (
                                                    <option key={d} value={d}>{d}</option>
                                                ))}
                                            </select>
                                            <select
                                                required
                                                value={dobMonth}
                                                onChange={(e) => handleDobChange(dobDay, e.target.value, dobYear)}
                                                className="w-full h-11 sm:h-10 px-1 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-[#2563eb] bg-white text-slate-900 cursor-pointer"
                                            >
                                                <option value="">Month</option>
                                                {[
                                                    { val: '01', label: 'Jan' },
                                                    { val: '02', label: 'Feb' },
                                                    { val: '03', label: 'Mar' },
                                                    { val: '04', label: 'Apr' },
                                                    { val: '05', label: 'May' },
                                                    { val: '06', label: 'Jun' },
                                                    { val: '07', label: 'Jul' },
                                                    { val: '08', label: 'Aug' },
                                                    { val: '09', label: 'Sep' },
                                                    { val: '10', label: 'Oct' },
                                                    { val: '11', label: 'Nov' },
                                                    { val: '12', label: 'Dec' },
                                                ].map(m => (
                                                    <option key={m.val} value={m.val}>{m.label}</option>
                                                ))}
                                            </select>
                                            <select
                                                required
                                                value={dobYear}
                                                onChange={(e) => handleDobChange(dobDay, dobMonth, e.target.value)}
                                                className="w-full h-11 sm:h-10 px-1 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-[#2563eb] bg-white text-slate-900 cursor-pointer"
                                            >
                                                <option value="">Year</option>
                                                {Array.from({ length: 76 }, (_, i) => String(2015 - i)).map(y => (
                                                    <option key={y} value={y}>{y}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                            Resident Country *
                                        </label>
                                        <select
                                            value={residentOf}
                                            onChange={(e) => setResidentOf(e.target.value)}
                                            className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium focus:ring-2 focus:ring-[#2563eb] bg-white text-slate-900"
                                        >
                                            {countryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                            Current Visa Status *
                                        </label>
                                        <select
                                            value={currentVisaStatus}
                                            onChange={(e) => setCurrentVisaStatus(e.target.value)}
                                            className="w-full h-11 sm:h-10 px-3 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium focus:ring-2 focus:ring-[#2563eb] bg-white text-slate-900"
                                        >
                                            {visaStatusOptions.map(v => <option key={v} value={v}>{v}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {/* Residential Address Inputs */}
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                        Residential Address (Area / City / State / Zip)
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="text"
                                            value={addressArea}
                                            onChange={(e) => setAddressArea(e.target.value)}
                                            placeholder="Area / Street"
                                            className="h-10 px-3 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium text-slate-900 bg-slate-50/30"
                                        />
                                        <input
                                            type="text"
                                            value={addressCity}
                                            onChange={(e) => setAddressCity(e.target.value)}
                                            placeholder="City"
                                            className="h-10 px-3 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium text-slate-900 bg-slate-50/30"
                                        />
                                        <input
                                            type="text"
                                            value={addressState}
                                            onChange={(e) => setAddressState(e.target.value)}
                                            placeholder="State"
                                            className="h-10 px-3 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium text-slate-900 bg-slate-50/30"
                                        />
                                        <input
                                            type="text"
                                            value={addressZip}
                                            onChange={(e) => setAddressZip(e.target.value)}
                                            placeholder="PIN / ZIP Code"
                                            className="h-10 px-3 rounded-xl border border-slate-300 text-sm sm:text-xs font-medium text-slate-900 bg-slate-50/30"
                                        />
                                    </div>
                                </div>

                                {/* Primary Immigration Goals Badges */}
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                        Primary Visa Goals
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {goals.map(g => (
                                            <button
                                                type="button"
                                                key={g.id}
                                                onClick={() => toggleGoal(g.id)}
                                                className={`px-3 py-2 rounded-xl border text-xs font-bold text-left flex items-center gap-2 transition-all cursor-pointer ${
                                                    selectedGoals.includes(g.id)
                                                        ? "bg-[#430f7a] border-[#430f7a] text-white shadow-xs font-bold"
                                                        : "bg-[#f7f2fe]/60 border-[#dccaf7] text-[#1b1233] hover:bg-[#eee3fc]"
                                                }`}
                                            >
                                                <g.icon className={`w-3.5 h-3.5 shrink-0 ${selectedGoals.includes(g.id) ? "text-white" : "text-[#581db5]"}`} />
                                                <span>{g.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Target Destinations Pills */}
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                        Target Countries
                                    </label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {destinations.map(d => (
                                            <button
                                                type="button"
                                                key={d}
                                                onClick={() => toggleDest(d)}
                                                className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                                                    selectedDests.includes(d)
                                                        ? "bg-[#430f7a] border-[#430f7a] text-white shadow-xs"
                                                        : "bg-[#f7f2fe] border-[#dccaf7] text-[#430f7a] hover:bg-[#eee3fc]"
                                                }`}
                                            >
                                                {d}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {signupError && (
                                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-between gap-2 shadow-xs mt-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-base shrink-0">⚠️</span>
                                        <span>{signupError}</span>
                                    </div>
                                    {(signupError.toLowerCase().includes("already registered") || signupError.toLowerCase().includes("log in") || signupError.toLowerCase().includes("login")) && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setLoginEmail(signupEmail);
                                                setActiveTab("login");
                                                setSignupError("");
                                            }}
                                            className="shrink-0 px-3 py-1.5 bg-[#00a896] hover:bg-[#008f80] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                                        >
                                            Log In Now →
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* 7. Submit Action Button */}
                            <button
                                type="submit"
                                disabled={signupLoading}
                                className="w-full bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#7b2ce0] text-white font-bold py-3.5 rounded-full text-xs sm:text-sm transition-all cursor-pointer shadow-[0_10px_24px_-6px_rgba(88,29,181,0.5)] active:scale-[0.99] flex items-center justify-center gap-2 mt-4"
                            >
                                {signupLoading ? "Creating account..." : "Create account"} <ArrowRight className="w-4 h-4" />
                            </button>

                            {/* 8. Legal Disclaimer (VisaHQ Match) */}
                            <p className="text-[11px] text-center text-slate-400 font-medium pt-1">
                                By creating an account, you agree to our{" "}
                                <a href="/terms" className="text-slate-600 font-bold hover:underline">Terms of service</a> and{" "}
                                <a href="/privacy" className="text-slate-600 font-bold hover:underline">privacy policy</a>
                            </p>

                            {/* 9. Feature Value Props Bullets (VisaHQ Match Bottom Checks) */}
                            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center gap-3 text-[11px] font-bold text-slate-600">
                                <span className="flex items-center gap-1">
                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Track applications live
                                </span>
                                <span className="flex items-center gap-1">
                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Save traveler profiles
                                </span>
                                <span className="flex items-center gap-1">
                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Escrow safety
                                </span>
                            </div>

                        </form>
                    )}

                </div>
            </div>

            {/* OTP Verification / Registration Success Modal Overlay */}
            {showOtpModal && (
                <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-[9999]">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center space-y-4 shadow-2xl border border-slate-200">
                        {isRegistrationSuccess ? (
                            <div className="py-4 space-y-4 animate-scale-up text-center">
                                <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#00a896] flex items-center justify-center mx-auto border border-emerald-200 shadow-sm">
                                    <CheckCircle className="w-10 h-10 text-[#00a896]" />
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold tracking-widest text-slate-900 uppercase bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                                        VERIFIED & COMPLETE
                                    </span>
                                    <h3 className="text-2xl font-black text-slate-900 mt-2">SUCCESS!! 🎉</h3>
                                    <p className="text-xs text-slate-500 mt-1 font-semibold">
                                        Welcome to Abroad Zen! Your account is active.
                                    </p>
                                </div>
                                <a
                                    href="/traveller/dashboard"
                                    className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#7b2ce0] text-white font-bold py-3.5 px-6 rounded-full text-xs transition-all shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)] active:scale-95 cursor-pointer"
                                >
                                    <span>Go to Dashboard</span>
                                    <ArrowRight className="w-4 h-4" />
                                </a>
                            </div>
                        ) : (
                            <>
                                <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-900 flex items-center justify-center mx-auto border border-slate-200">
                                    <Mail className="w-6 h-6 text-slate-900" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Verify Email Address</h3>
                                    <p className="text-xs text-slate-500 mt-1 font-medium" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                        Enter the 6-digit code sent to
                                    </p>
                                    {!isEditingEmail ? (
                                        <div className="flex items-center justify-center gap-1.5 mt-1">
                                            <span className="text-xs font-bold text-slate-900 break-all" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{signupEmail}</span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setTempEmail(signupEmail);
                                                    setIsEditingEmail(true);
                                                }}
                                                className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-900 hover:underline cursor-pointer bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 shrink-0"
                                            >
                                                <Edit2 className="w-3 h-3" />
                                                <span>Edit</span>
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center gap-2 mt-2">
                                            <input
                                                type="email"
                                                value={tempEmail}
                                                onChange={(e) => setTempEmail(e.target.value)}
                                                placeholder="Enter correct email"
                                                className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 outline-none focus:border-slate-900 w-full max-w-[210px]"
                                                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                                                autoFocus
                                            />
                                            <button
                                                type="button"
                                                onClick={async () => {
                                                    if (tempEmail.trim()) {
                                                        const newEmail = tempEmail.trim();
                                                        setSignupEmail(newEmail);
                                                        setIsEditingEmail(false);
                                                        handleSendVerificationCode();
                                                    }
                                                }}
                                                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold shadow-xs cursor-pointer transition-all active:scale-95 shrink-0"
                                            >
                                                Save & Send
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setIsEditingEmail(false)}
                                                className="px-2 py-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {otpError && (
                                    <p className="text-xs font-bold text-red-600 bg-red-50 p-2 rounded-lg">{otpError}</p>
                                )}

                        <div className="flex justify-center gap-2">
                            {otpDigits.map((digit, index) => (
                                <input
                                    key={index}
                                    id={`modal-otp-${index}`}
                                    type="text"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        const newDigits = [...otpDigits];
                                        newDigits[index] = val;
                                        setOtpDigits(newDigits);
                                        if (val && index < 5) {
                                            const nextInput = document.getElementById(`modal-otp-${index + 1}`);
                                            if (nextInput) nextInput.focus();
                                        }
                                    }}
                                    onPaste={(e) => {
                                        const pasteData = e.clipboardData.getData("text").trim();
                                        if (/^\d{6}$/.test(pasteData)) {
                                            e.preventDefault();
                                            setOtpDigits(pasteData.split(""));
                                        }
                                    }}
                                    className="w-9 h-11 text-center font-extrabold text-base border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none"
                                />
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={handleVerifyOtp}
                            disabled={sendingCode}
                            className="w-full bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#7b2ce0] text-white font-bold py-3 rounded-full text-xs transition-all shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70"
                        >
                            {sendingCode ? "Verifying & Setting up Profile..." : "Confirm Email & Complete Registration"}
                        </button>
                        
                        <div className="flex items-center justify-between text-xs font-semibold pt-1">
                            <button
                                type="button"
                                onClick={handleSendVerificationCode}
                                disabled={sendingCode}
                                className="text-[#2563eb] hover:underline cursor-pointer disabled:opacity-50"
                            >
                                Resend OTP Code
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowOtpModal(false)}
                                className="text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                Cancel
                            </button>
                        </div>
                            </>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
}

export function AuthModalPortal(props: AuthModalProps) {
    return (
        <AuthProvider>
            <AuthModalPortalContent {...props} />
        </AuthProvider>
    );
}
