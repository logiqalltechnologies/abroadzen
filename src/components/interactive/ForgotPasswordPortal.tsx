import { useState, useEffect } from "react";
import { Mail, ArrowLeft, CheckCircle, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { BrandLogo } from "../BrandLogo";

export function ForgotPasswordPortal() {
    const [email, setEmail] = useState("");
    const [otpCode, setOtpCode] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [codeSent, setCodeSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [isGoogleAccount, setIsGoogleAccount] = useState(false);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const sp = new URLSearchParams(window.location.search);
            const qEmail = sp.get("email");
            if (qEmail) {
                setEmail(qEmail);
            } else {
                const stored = localStorage.getItem("seeker_email") || "";
                if (stored) setEmail(stored);
            }
        }
    }, []);

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setIsGoogleAccount(false);
        
        if (!email) {
            setError("Please enter your email address.");
            return;
        }

        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            if (res.ok) {
                setCodeSent(true);
                setIsGoogleAccount(false);
                if (data.otp) setOtpCode(data.otp);
                setMessage(data.message || "Verification code sent to your email.");
            } else {
                if (data?.isGoogleAccount) {
                    setIsGoogleAccount(true);
                }
                setError(data.message || "Failed to send verification code.");
            }
        } catch (err: any) {
            console.error("Forgot password error:", err);
            setError("Server connection error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (!otpCode || otpCode.length < 6) {
            setError("Please enter the 6-digit verification code.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/auth/verify-reset-code", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, token: otpCode })
            });
            const data = await res.json();
            if (res.ok && data.verified) {
                setOtpVerified(true);
                setMessage("Code verified successfully! Now create your new password.");
            } else {
                setError(data.message || "Invalid or expired verification code.");
            }
        } catch (err: any) {
            console.error("OTP verification error:", err);
            setError("Server connection error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token: otpCode, password })
            });
            const data = await res.json();
            if (res.ok) {
                setSuccess(true);
            } else {
                setError(data.message || "Password reset failed. Please request a new code.");
            }
        } catch (err: any) {
            console.error("Reset password error:", err);
            setError("Server connection error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-3.5 py-2.5 sm:py-4 az-auth-crisp">
            <div className="w-full max-w-[420px]">
            
                {/* Top Back Button & Escrow Pill */}
                <div className="w-full flex items-center justify-between mb-2 px-0.5 gap-2">
                    <a href="/login" className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1b1233] bg-white hover:bg-[#f7f2fe] transition-colors px-3 py-1.5 rounded-full border border-[#dccaf7] shadow-xs shrink-0">
                        <ArrowLeft className="w-3.5 h-3.5 text-[#581db5]" /> <span>Back to Login</span>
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
                    className="bg-white rounded-[28px] px-5 py-4 sm:px-6 sm:py-5 w-full shadow-[0_20px_50px_-16px_rgba(67,15,122,0.16),0_4px_12px_rgba(0,0,0,0.03)] border-[1.5px] border-[#430f7a]/15 space-y-3 text-[#1b1233] relative text-center"
                >
                
                    {/* Centered Logo */}
                    <div className="flex justify-center">
                        <a href="/" className="inline-block">
                            <BrandLogo iconClassName="h-7 w-auto object-contain" textClassName="text-[18px]" />
                        </a>
                    </div>

                        {success ? (
                            <div className="space-y-3">
                                <div className="w-12 h-12 bg-[#e2f7ee] border border-[#00b070]/30 rounded-full flex items-center justify-center mx-auto">
                                    <CheckCircle className="w-6 h-6 text-[#00b070]" />
                                </div>
                                <h2 className="text-[19px] leading-6 font-extrabold text-[#1b1233]">
                                    Password Reset <span className="az-serif-accent text-[#00b070]">Complete</span>
                                </h2>
                                <p className="text-[#675f80] text-[13px] font-medium leading-relaxed">
                                    Your password has been updated. You can now sign in with your new credentials.
                                </p>
                                <div className="pt-1">
                                    <a href="/login" className="w-full h-[38px] py-2 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#7b2ce0] text-white rounded-full font-bold transition-all shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)] text-sm flex items-center justify-center cursor-pointer">
                                        Log In Now
                                    </a>
                                </div>
                            </div>
                        ) : !codeSent ? (
                            /* Step 1: Input Email */
                            <form onSubmit={handleSendOtp} className="space-y-3 text-left">
                                <div className="text-center space-y-1">
                                    <h1 className="text-[20px] sm:text-[21px] leading-7 font-extrabold text-[#1b1233]">
                                        Reset <span className="az-serif-accent text-[#581db5]">Password</span>
                                    </h1>
                                    <p className="text-[#675f80] text-xs font-medium leading-snug">
                                        Enter your registered email and we&apos;ll send a verification code.
                                    </p>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-[#1b1233] tracking-wide uppercase block">Email Address</label>
                                    <div className="relative">
                                        <Mail className="w-4 h-4 text-[#675f80] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <input
                                            type="email"
                                            required
                                            placeholder="user@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full h-[38px] py-2 pl-10 pr-3.5 rounded-xl border border-[#dccaf7] bg-white focus:outline-none focus:ring-2 focus:ring-[#581db5]/15 focus:border-[#581db5] font-semibold transition-all text-sm text-[#1b1233] placeholder:text-[#675f80]/70"
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold text-center leading-snug">
                                        <p>{error}</p>
                                    </div>
                                )}

                                {isGoogleAccount ? (
                                    <a
                                        href="/login"
                                        className="w-full h-[38px] py-2 bg-white hover:bg-[#f7f2fe] text-[#1b1233] border border-[#dccaf7] font-bold text-sm rounded-full transition-all shadow-2xs flex items-center justify-center gap-2.5 cursor-pointer"
                                    >
                                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                                        </svg>
                                        <span>Continue with Google to Log In</span>
                                    </a>
                                ) : (
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full h-[38px] py-2 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#7b2ce0] disabled:opacity-85 text-white font-bold text-sm rounded-full transition-all shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)] flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                        <span>{loading ? "Sending code..." : "Send Verification Code"}</span>
                                    </button>
                                )}
                            </form>
                        ) : !otpVerified ? (
                            /* Step 2: Input Verification Code */
                            <form onSubmit={handleVerifyOtp} className="space-y-3 text-left">
                                <div className="text-center space-y-1">
                                    <h1 className="text-[20px] sm:text-[21px] leading-7 font-extrabold text-[#1b1233]">
                                        Verification <span className="az-serif-accent text-[#581db5]">Required</span>
                                    </h1>
                                    <p className="text-[#675f80] text-xs font-medium leading-snug">
                                        Code sent to <strong className="text-[#1b1233]">{email}</strong>.
                                    </p>
                                </div>

                                {message && (
                                    <div className="px-3 py-1.5 rounded-xl bg-[#e2f7ee] border border-[#00b070]/30 text-[#065f46] text-xs font-semibold text-center">
                                        {message}
                                    </div>
                                )}

                                <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-[#1b1233] tracking-wide uppercase block">Enter Code</label>
                                    <input
                                        type="text"
                                        maxLength={6}
                                        required
                                        placeholder="6-digit Code"
                                        value={otpCode}
                                        onChange={(e) => setOtpCode(e.target.value)}
                                        className="w-full h-10 px-4 rounded-xl border border-[#dccaf7] bg-white text-center font-bold tracking-[0.25em] text-base focus:outline-none focus:ring-2 focus:ring-[#581db5]/15 focus:border-[#581db5] text-[#1b1233] placeholder:text-[#675f80]/70"
                                    />
                                </div>

                                {error && (
                                    <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold text-center leading-snug">
                                        {error}
                                    </div>
                                )}

                                <div className="flex gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => { setCodeSent(false); setError(""); setMessage(""); }}
                                        className="w-1/3 h-[38px] py-2 border border-[#dccaf7] bg-[#f7f2fe] hover:bg-[#eee3fc] text-[#430f7a] font-bold text-sm rounded-full transition-all flex items-center justify-center cursor-pointer"
                                    >
                                        Back
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-2/3 h-[38px] py-2 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#7b2ce0] disabled:opacity-85 text-white font-bold text-sm rounded-full transition-all shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)] flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                        <span>{loading ? "Verifying..." : "Verify Code"}</span>
                                    </button>
                                </div>
                            </form>
                        ) : (
                            /* Step 3: Enter New Password */
                            <form onSubmit={handleResetPassword} className="space-y-2.5 text-left">
                                <div className="text-center space-y-0.5">
                                    <h1 className="text-[20px] sm:text-[21px] leading-7 font-extrabold text-[#1b1233]">
                                        Choose New <span className="az-serif-accent text-[#581db5]">Password</span>
                                    </h1>
                                    <p className="text-[#675f80] text-xs font-medium leading-snug">
                                        Code verified. Configure your new password below.
                                    </p>
                                </div>

                                {/* Compact Verified Code Badge */}
                                <div className="flex items-center justify-between px-3 py-1.5 rounded-xl border border-[#00b070]/30 bg-[#e2f7ee] text-[#065f46] text-xs font-semibold">
                                    <span>Verified Code</span>
                                    <span className="inline-flex items-center gap-1.5 font-bold tracking-widest">
                                        {otpCode}
                                        <CheckCircle className="w-3.5 h-3.5 text-[#00b070]" />
                                    </span>
                                </div>

                                {/* Passwords Group */}
                                <div className={`space-y-2 border-l-4 pl-3 transition-all duration-300 ${
                                    !password && !confirmPassword ? 'border-[#eee3fc]' :
                                    password === confirmPassword ? 'border-[#00b070] py-0.5' : 'border-rose-500 py-0.5'
                                }`}>
                                    <div className="flex justify-between items-center">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#430f7a]">New Credentials</span>
                                        {password && confirmPassword && (
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                password === confirmPassword ? 'bg-[#e2f7ee] text-[#065f46]' : 'bg-rose-100 text-rose-800'
                                            }`}>
                                                {password === confirmPassword ? 'Passwords Match' : 'Passwords Do Not Match'}
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-[#1b1233] block">New Password</label>
                                        <div className="relative">
                                            <Lock className="w-4 h-4 text-[#675f80] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                required
                                                placeholder="Enter new password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                className="w-full h-[38px] py-2 pl-10 pr-10 rounded-xl border border-[#dccaf7] bg-white focus:outline-none focus:ring-2 focus:ring-[#581db5]/15 focus:border-[#581db5] font-semibold transition-all text-sm text-[#1b1233] placeholder:text-[#675f80]/70"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#675f80] hover:text-[#430f7a] cursor-pointer p-1"
                                            >
                                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-[#1b1233] block">Confirm New Password</label>
                                        <div className="relative">
                                            <Lock className="w-4 h-4 text-[#675f80] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                required
                                                placeholder="Confirm new password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className="w-full h-[38px] py-2 pl-10 pr-10 rounded-xl border border-[#dccaf7] bg-white focus:outline-none focus:ring-2 focus:ring-[#581db5]/15 focus:border-[#581db5] font-semibold transition-all text-sm text-[#1b1233] placeholder:text-[#675f80]/70"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#675f80] hover:text-[#430f7a] cursor-pointer p-1"
                                            >
                                                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {error && (
                                    <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold text-center leading-snug">
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full h-[38px] py-2 bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#7b2ce0] disabled:opacity-85 text-white font-bold text-sm rounded-full transition-all shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)] flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                    <span>{loading ? "Resetting password..." : "Confirm Password Reset"}</span>
                                </button>
                            </form>
                        )}
                </div>

                {/* Sub-Card Landing Trust Strip */}
                <div className="mt-2.5 flex items-center justify-center gap-2 sm:gap-3 text-[11px] font-semibold text-[#675f80] flex-wrap">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/85 border border-[#dccaf7]/80 text-[#430f7a]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]"></span> 100% Milestone Escrow
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/85 border border-[#dccaf7]/80 text-[#430f7a]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]"></span> Encrypted Recovery
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/85 border border-[#dccaf7]/80 text-[#430f7a]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]"></span> Secure HTTPS
                    </span>
                </div>
            </div>
        </div>
    );
}
