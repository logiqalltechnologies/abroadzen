import React, { useState, useRef } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, Loader2, X } from "lucide-react";
import { useAuth, AuthProvider } from "../providers/auth-provider";
import { ForgotEmailModal } from "./ForgotEmailModal";
import { BrandLogo } from "../BrandLogo";

function LoginPortalContent() {
    const { signIn, signInWithGoogle } = useAuth();
    const emailInputRef = useRef<HTMLInputElement>(null);
    const passwordInputRef = useRef<HTMLInputElement>(null);

    const triggerInputShake = (ref: React.RefObject<HTMLInputElement | null>) => {
        if (!ref.current) return;
        ref.current.classList.remove("input-success");
        ref.current.classList.add("input-error");
        setTimeout(() => ref.current?.classList.remove("input-error"), 400);
    };
    const [loginStep, setLoginStep] = useState<0 | 1>(0); // 0 = Email, 1 = Password
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPwd, setShowPwd] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [googleLoadingText, setGoogleLoadingText] = useState("");
    const [referralCode, setReferralCode] = useState("");
    const [showForgotEmail, setShowForgotEmail] = useState(false);

    const getRedirectDestination = (userType?: string): string => {
        if (typeof window === "undefined") return "/traveller/dashboard";
        const params = new URLSearchParams(window.location.search);
        const redirectParam = params.get("redirect");
        if (
            redirectParam && 
            redirectParam.startsWith("/") && 
            !redirectParam.startsWith("//") && 
            redirectParam !== "/" && 
            redirectParam !== "/login" &&
            !redirectParam.startsWith("/login?")
        ) {
            return redirectParam;
        }
        if (userType === "expert") return "/service-provider/dashboard";
        return "/traveller/dashboard";
    };

    // Fast check: If already logged in, redirect immediately without waiting or buffering
    React.useEffect(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const ref = params.get("ref") || params.get("referral") || params.get("invite");
            if (ref) {
                setReferralCode(ref.toUpperCase().trim());
            }

            const redirectParam = params.get("redirect");
            if (redirectParam) {
                // If user came with a redirect parameter (e.g. from /add-business), verify real backend session
                fetch('/api/auth/me')
                    .then((r) => r.json())
                    .then((data) => {
                        if (data?.user) {
                            window.location.href = getRedirectDestination(data.user.type);
                        } else {
                            try { localStorage.removeItem("travltik_user"); } catch (e) {}
                        }
                    })
                    .catch(() => {
                        try { localStorage.removeItem("travltik_user"); } catch (e) {}
                    });
                return;
            }

            const userStr = localStorage.getItem("travltik_user");
            if (userStr && userStr !== "null") {
                try {
                    const parsed = JSON.parse(userStr);
                    if (parsed && (parsed.email || parsed.uid)) {
                        window.location.href = getRedirectDestination(parsed.type);
                        return;
                    }
                } catch (e) {}
            }

            const bootLoader = document.getElementById("az-login-boot-loader");
            if (bootLoader) bootLoader.remove();
        }
    }, []);

    const formatAuthError = (errMessage?: string) => {
        if (!errMessage) return "";
        const msg = String(errMessage).toLowerCase();
        if (
            msg.includes("popup-closed") || 
            msg.includes("closed-by-user") || 
            msg.includes("cancelled-popup-request") || 
            msg.includes("user-cancelled") ||
            msg.includes("cancelled") ||
            msg.includes("canceled")
        ) {
            return "";
        }
        if (msg.includes("internal-error") || msg.includes("internal error")) {
            return "Google sign-in timed out. Please try again or sign in with your email.";
        }
        if (msg.includes("network-request-failed") || msg.includes("timed_out") || msg.includes("err_timed_out") || msg.includes("timeout")) {
            return "Connection timed out. Please check your internet connection or use email login.";
        }
        if (msg.includes("auth/invalid-credential") || msg.includes("auth/wrong-password") || msg.includes("auth/user-not-found")) {
            return "Invalid email address or password.";
        }
        if (msg.includes("auth/email-already-in-use")) {
            return "An account with this email already exists.";
        }
        if (msg.includes("auth/weak-password")) {
            return "Password should be at least 6 characters long.";
        }
        if (msg.includes("unauthorized-domain")) {
            return "Google Sign-In is not authorized for this domain. Please contact support.";
        }
        if (msg.includes("popup-blocked")) {
            return "Popup blocked by browser. Please allow popups for this site and try again.";
        }
        const clean = String(errMessage)
            .replace(/^Firebase:\s*Error\s*\(auth\//i, '')
            .replace(/\)\.$/, '')
            .replace(/-/g, ' ')
            .trim();
        if (clean.toLowerCase() === 'internal error') {
            return "Google sign-in timed out. Please try again or sign in with your email.";
        }
        return clean;
    };

    const handleGoogleLogin = async () => {
        setError("");
        setGoogleLoading(true);
        setGoogleLoadingText("Connecting to Google...");
        try {
            const targetDestination = getRedirectDestination();
            if (typeof window !== "undefined") {
                sessionStorage.setItem("google_auth_return", targetDestination);
            }
            const res = await Promise.race([
                signInWithGoogle('seeker', 'login'),
                new Promise((_, reject) => setTimeout(() => reject(new Error("Google sign-in timed out. Please try again.")), 120000))
            ]) as any;

            if (res?.status === 'redirecting') {
                setGoogleLoadingText("Redirecting to Google...");
                return;
            }

            setGoogleLoadingText("Authenticated! Redirecting...");
            if (res?.redirect) {
                window.location.href = res.redirect;
                return;
            }
            window.location.href = getRedirectDestination(res?.user?.type);
        } catch (e: any) {
            const rawMsg = String(e?.message || e?.code || "");
            if (rawMsg.toLowerCase().includes("cancelled") || rawMsg.toLowerCase().includes("closed-by-user") || rawMsg.toLowerCase().includes("popup-closed")) {
                setError("");
                return;
            }
            const cleanErr = formatAuthError(rawMsg);
            if (cleanErr && cleanErr.toLowerCase() !== "internal error") {
                setError(cleanErr);
            } else {
                setError("Google sign-in could not complete. Please try again or sign in with your email.");
            }
        } finally {
            setGoogleLoading(false);
        }
    };

    const handleNextStep = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !/\S+@\S+\.\S+/.test(email)) {
            setError("Please enter a valid email address.");
            triggerInputShake(emailInputRef);
            return;
        }
        emailInputRef.current?.classList.add("input-success");
        setError("");
        setLoginStep(1);
    };

    const handleEmailLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!password) {
            setError("Please enter your password.");
            triggerInputShake(passwordInputRef);
            return;
        }
        setError("");
        setLoading(true);
        try {
            await signIn(email, password, "", referralCode);
            const userStr = typeof window !== "undefined" ? (localStorage.getItem("travltik_user")) : null;
            let resolvedType: string | undefined;
            if (userStr) {
                try {
                    const userObj = JSON.parse(userStr);
                    resolvedType = userObj.type;
                } catch (e) {}
            }
            window.location.href = getRedirectDestination(resolvedType);
        } catch (err: any) {
            const cleanErr = formatAuthError(err?.message || err?.code);
            setError(cleanErr || err?.message || "Invalid email or password.");
            triggerInputShake(passwordInputRef);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-4 py-5 sm:py-8 az-auth-crisp">
            <div className="w-full max-w-[430px]">
            
                {/* Top Back & Trust Pill Bar */}
                <div className="w-full flex items-center justify-between mb-3 px-0.5 gap-2">
                    <a 
                        href="/" 
                        className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1b1233] bg-white hover:bg-[#f7f2fe] transition-colors px-3 py-1.5 rounded-full border border-[#dccaf7] shadow-xs shrink-0"
                    >
                        <ArrowLeft className="w-3.5 h-3.5 text-[#00b070]" /> 
                        <span><span className="hidden sm:inline">Back to </span>Home</span>
                    </a>

                    <div className="flex items-center justify-end shrink-0">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f7f2fe] text-[#430f7a] text-[11px] font-bold border border-[#dccaf7] shadow-xs whitespace-nowrap">
                            <span className="w-2 h-2 rounded-full bg-[#00b070] shadow-[0_0_0_3px_rgba(0,176,112,0.2)]"></span> Escrow Secured
                        </span>
                    </div>
                </div>

                {/* Main Landing-Style Solid White Card */}
                <div 
                    style={{ backgroundColor: '#ffffff' }}
                    className="bg-white rounded-[28px] px-6 py-7 sm:px-8 sm:py-9 w-full min-h-[470px] flex flex-col justify-center shadow-[0_20px_50px_-16px_rgba(67,15,122,0.16),0_4px_12px_rgba(0,0,0,0.03)] border-[1.5px] border-[#430f7a]/15 space-y-4 text-[#1b1233] relative"
                >
                    
                    {/* Google Connecting Overlay */}
                    {googleLoading && (
                        <div className="absolute inset-0 z-50 bg-white/95 rounded-[28px] flex flex-col items-center justify-center p-6 text-center space-y-3">
                            <div className="relative flex items-center justify-center">
                                <div className="w-12 h-12 rounded-full border-4 border-[#eee3fc] border-t-[#581db5] animate-spin" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-sm font-bold text-[#1b1233] tracking-tight">
                                    {googleLoadingText || "Connecting to Google..."}
                                </h3>
                                <p className="text-xs text-[#675f80] max-w-xs leading-relaxed">
                                    Securely authenticating with your Google account...
                                </p>
                            </div>
                            <div className="w-36 h-1.5 bg-[#f7f2fe] rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#00b070] rounded-full animate-pulse w-full" />
                            </div>
                        </div>
                    )}

                    {/* Centered Logo */}
                    <div className="flex justify-center">
                        <a href="/" className="inline-block">
                            <BrandLogo iconClassName="h-8 w-auto object-contain" textClassName="text-[19px]" />
                        </a>
                    </div>

                    {/* Title & Step Bar (Landing Page Typography) */}
                    <div className="text-center space-y-1.5">
                        <h1 className="text-[22px] sm:text-[24px] leading-8 font-extrabold text-[#1b1233]">
                            Sign in to <span className="az-serif-accent text-[#581db5]">Abroad Zen</span>
                        </h1>
                        <div className="flex items-center justify-center gap-1.5">
                            <span className={`h-1 rounded-full transition-all duration-300 ${loginStep === 0 ? "w-8 bg-[#581db5]" : "w-2.5 bg-[#eee3fc]"}`} />
                            <span className={`h-1 rounded-full transition-all duration-300 ${loginStep === 1 ? "w-8 bg-[#581db5]" : "w-2.5 bg-[#eee3fc]"}`} />
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                            <span className="flex-1 text-center">{error}</span>
                            <button
                                type="button"
                                onClick={() => setError("")}
                                className="p-0.5 hover:bg-rose-100 rounded text-rose-500 hover:text-rose-800 transition-colors cursor-pointer shrink-0"
                                title="Dismiss"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}

                    {/* Step 0: Email Input */}
                    {loginStep === 0 ? (
                        <form onSubmit={handleNextStep} className="space-y-3.5">
                            <div>
                                <label htmlFor="login-email" className="block text-xs font-bold text-[#1b1233] mb-1.5">
                                    Email address
                                </label>
                                <div className="relative">
                                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#675f80] pointer-events-none">
                                        <Mail className="w-4 h-4" />
                                    </div>
                                    <input
                                        id="login-email"
                                        name="email"
                                        ref={emailInputRef}
                                        type="email"
                                        autoComplete="email"
                                        required
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            if (error) setError("");
                                            emailInputRef.current?.classList.remove("input-error");
                                        }}
                                        onBlur={() => {
                                            if (email && /\S+@\S+\.\S+/.test(email)) {
                                                emailInputRef.current?.classList.add("input-success");
                                            } else if (email) {
                                                triggerInputShake(emailInputRef);
                                            }
                                        }}
                                        placeholder="john@example.com"
                                        className="w-full h-[44px] py-2.5 pl-10 pr-3.5 rounded-xl border border-[#dccaf7] bg-white text-[#1b1233] placeholder:text-[#675f80]/70 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#581db5]/15 focus:border-[#581db5] transition-all"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full h-[44px] py-2.5 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#7b2ce0] text-white font-bold rounded-full text-sm transition-all cursor-pointer shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)] active:scale-[0.99] flex items-center justify-center gap-2 group"
                            >
                                <span>Continue</span>
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                            </button>

                            <div className="flex items-center justify-between text-xs pt-0.5">
                                <button
                                    type="button"
                                    onClick={() => setShowForgotEmail(true)}
                                    className="text-xs font-bold text-[#430f7a] hover:text-[#6b34b3] hover:underline cursor-pointer"
                                >
                                    Forgot Email?
                                </button>
                                <a
                                    href={`/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ''}`}
                                    className="text-xs font-bold text-[#430f7a] hover:text-[#6b34b3] hover:underline"
                                >
                                    Forgot password?
                                </a>
                            </div>
                        </form>
                    ) : (
                        /* Step 1: Password Input */
                        <form onSubmit={handleEmailLogin} className="space-y-3.5">
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label htmlFor="login-password" className="block text-xs font-bold text-[#1b1233]">
                                        Password
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setLoginStep(0)}
                                        className="text-xs font-bold text-[#581db5] hover:text-[#430f7a] hover:underline cursor-pointer"
                                    >
                                        Change email
                                    </button>
                                </div>
                                <div className="relative">
                                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#675f80] pointer-events-none">
                                        <Lock className="w-4 h-4" />
                                    </div>
                                    <input
                                        id="login-password"
                                        name="password"
                                        ref={passwordInputRef}
                                        type={showPwd ? "text" : "password"}
                                        autoComplete="current-password"
                                        required
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            if (error) setError("");
                                            passwordInputRef.current?.classList.remove("input-error");
                                        }}
                                        placeholder="Enter your password"
                                        className="w-full h-[44px] py-2.5 pl-10 pr-10 rounded-xl border border-[#dccaf7] bg-white text-[#1b1233] placeholder:text-[#675f80]/70 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#581db5]/15 focus:border-[#581db5] transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPwd(!showPwd)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#675f80] hover:text-[#430f7a] cursor-pointer p-1"
                                        aria-label={showPwd ? "Hide password" : "Show password"}
                                    >
                                        {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                <div className="flex items-center justify-between pt-1 text-xs">
                                    <button
                                        type="button"
                                        onClick={() => setShowForgotEmail(true)}
                                        className="text-xs font-bold text-[#430f7a] hover:text-[#6b34b3] hover:underline cursor-pointer"
                                    >
                                        Forgot Email?
                                    </button>
                                    <a
                                        href={`/forgot-password?email=${encodeURIComponent(email)}`}
                                        className="text-xs font-bold text-[#430f7a] hover:text-[#6b34b3] hover:underline cursor-pointer"
                                    >
                                        Forgot password / OTP?
                                    </a>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-[44px] py-2.5 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#7b2ce0] disabled:opacity-85 text-white font-bold rounded-full text-sm transition-all cursor-pointer shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)] active:scale-[0.99] flex items-center justify-center gap-2 group"
                            >
                                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                <span>{loading ? "Signing in..." : "Sign in"}</span>
                                {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />}
                            </button>
                        </form>
                    )}

                    {/* Divider */}
                    <div className="flex items-center gap-3">
                        <div className="flex-1 h-px bg-[#eee3fc]" />
                        <span className="text-[11px] font-bold text-[#675f80] uppercase tracking-wider">
                            OR
                        </span>
                        <div className="flex-1 h-px bg-[#eee3fc]" />
                    </div>

                    {/* Google SSO Button */}
                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        onMouseEnter={() => import("../../lib/firebase").then(m => m.preloadFirebase?.()).catch(() => {})}
                        onTouchStart={() => import("../../lib/firebase").then(m => m.preloadFirebase?.()).catch(() => {})}
                        onFocus={() => import("../../lib/firebase").then(m => m.preloadFirebase?.()).catch(() => {})}
                        disabled={googleLoading}
                        className={`w-full h-[44px] py-2.5 bg-white hover:bg-[#f7f2fe] text-[#1b1233] font-bold px-4 rounded-full border border-[#dccaf7] transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-2xs active:scale-[0.99] text-sm ${
                            googleLoading ? "opacity-90 cursor-wait pointer-events-none" : ""
                        }`}
                    >
                        {googleLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin text-[#581db5] shrink-0" />
                        ) : (
                            <svg className="w-4 h-4 shrink-0" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                            </svg>
                        )}
                        <span className={googleLoading ? "text-[#581db5] font-bold" : ""}>
                            {googleLoading ? (googleLoadingText || "Connecting to Google...") : "Continue with Google"}
                        </span>
                    </button>

                    {/* Bottom Registration Links */}
                    <div className="pt-1 text-center space-y-2">
                        <p className="text-[11px] font-semibold text-[#675f80]">
                            Don&apos;t have an account yet?
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                            <a
                                href={`/signup/traveller${referralCode ? `?ref=${encodeURIComponent(referralCode)}` : ''}`}
                                className="h-10 py-2 bg-[#1b1233] hover:bg-slate-900 text-white font-bold px-2 rounded-full text-xs transition-all shadow-xs flex items-center justify-center text-center cursor-pointer"
                            >
                                Register as Traveller
                            </a>
                            <a
                                href={`/signup/service-provider${referralCode ? `?ref=${encodeURIComponent(referralCode)}` : ''}`}
                                className="h-10 py-2 bg-[#f7f2fe] hover:bg-[#eee3fc] text-[#430f7a] font-bold px-2 rounded-full text-xs border border-[#dccaf7] transition-all shadow-2xs flex items-center justify-center text-center cursor-pointer"
                            >
                                Service Provider
                            </a>
                        </div>
                    </div>

                </div>

                {/* Sub-Card Landing Trust Strip */}
                <div className="mt-3.5 flex items-center justify-center gap-2 sm:gap-3 text-[11px] font-semibold text-[#675f80] flex-wrap">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/85 border border-[#dccaf7]/80 text-[#430f7a]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]"></span> Milestone Payments
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/85 border border-[#dccaf7]/80 text-[#430f7a]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]"></span> Verified Consultants
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/85 border border-[#dccaf7]/80 text-[#430f7a]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]"></span> Secure HTTPS
                    </span>
                </div>

            </div>

            <ForgotEmailModal isOpen={showForgotEmail} onClose={() => setShowForgotEmail(false)} />

        </div>
    );
}

export function LoginPortal() {
    return (
        <AuthProvider>
            <LoginPortalContent />
        </AuthProvider>
    );
}
