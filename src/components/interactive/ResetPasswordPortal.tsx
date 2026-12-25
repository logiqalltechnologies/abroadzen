import { useState, useEffect } from "react";
import { ArrowLeft, Eye, EyeOff, CheckCircle, Lock, Loader2 } from "lucide-react";
import { BrandLogo } from "../BrandLogo";

export function ResetPasswordPortal() {
    const [token, setToken] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    // Retrieve token from URL search query on mount
    useEffect(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const t = params.get("token");
            if (t) {
                setToken(t);
            } else {
                setError("Invalid or missing password reset token in URL.");
            }
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!token) {
            setError("Password reset token is missing.");
            return;
        }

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
                body: JSON.stringify({ token, password })
            });
            const data = await res.json();
            if (res.ok) {
                setSuccess(true);
            } else {
                setError(data.message || "Failed to reset password.");
            }
        } catch (err) {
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
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f7f2fe] text-[#430f7a] text-[11px] font-bold border border-[#dccaf7] shadow-xs shrink-0 whitespace-nowrap">
                        <span className="w-2 h-2 rounded-full bg-[#00b070] shadow-[0_0_0_3px_rgba(0,176,112,0.2)]"></span> Milestone Payments
                    </span>
                </div>

                {/* Solid Landing-Style Card */}
                <div style={{ backgroundColor: '#ffffff' }} className="w-full bg-white border-[1.5px] border-[#430f7a]/15 rounded-[28px] px-5 py-4 sm:px-6 sm:py-5 shadow-[0_20px_50px_-16px_rgba(67,15,122,0.16),0_4px_12px_rgba(0,0,0,0.03)] text-center space-y-3 text-[#1b1233]">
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
                            <a href="/login" className="w-full h-[38px] bg-gradient-to-r from-[#430f7a] via-[#581db5] to-[#6c22c3] hover:from-[#4f118c] hover:to-[#7b2ce0] text-white rounded-full font-bold transition-all shadow-[0_8px_20px_-6px_rgba(88,29,181,0.5)] text-sm flex items-center justify-center cursor-pointer">
                                Log In Now
                            </a>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-3 text-left">
                            <div className="text-center space-y-1">
                                <h1 className="text-[20px] sm:text-[21px] leading-7 font-extrabold text-[#1b1233]">
                                    Create New <span className="az-serif-accent text-[#581db5]">Password</span>
                                </h1>
                                <p className="text-[#675f80] text-xs font-medium leading-snug">
                                    Set a secure new password for your Abroad Zen account.
                                </p>
                            </div>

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
                                <div className="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold text-center leading-relaxed">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading || !!error}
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
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00b070]"></span> Milestone Payments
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
