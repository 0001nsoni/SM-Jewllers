"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Lock, Mail, User, Phone, ArrowRight, AlertCircle, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { TurnstileCaptcha } from "@/components/security/TurnstileCaptcha";
import { OtpVerificationScreen } from "@/components/security/OtpVerificationScreen";

export default function RegisterPage() {
  const router = useRouter();

  // Registration step: "FORM" | "OTP"
  const [step, setStep] = useState<"FORM" | "OTP">("FORM");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [verificationChannel, setVerificationChannel] = useState<"EMAIL" | "MOBILE">("EMAIL");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // OTP Screen parameters
  const [otpDestination, setOtpDestination] = useState("");
  const [otpDestType, setOtpDestType] = useState<"EMAIL" | "MOBILE">("EMAIL");

  // Password strength calculation
  const getPasswordStrength = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };

  const passwordScore = getPasswordStrength();

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!agreeTerms) {
      setError("Please accept the Terms & Conditions and Privacy Policy");
      return;
    }

    if (verificationChannel === "MOBILE" && !phone) {
      setError("Please enter a valid mobile number for SMS OTP verification");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim() || undefined,
          password,
          verificationChannel,
          captchaToken,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        setOtpDestination(data.destination);
        setOtpDestType(data.destinationType);
        setStep("OTP");
      } else {
        setError(data.error || "Failed to initiate registration");
      }
    } catch {
      setLoading(false);
      setError("An unexpected network error occurred.");
    }
  };

  const handleOtpVerified = () => {
    router.push("/login?verified=true");
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-[#F5F0E7]/20">
      <div className="w-full max-w-md bg-white border border-[#C6A46C]/40 rounded-lg p-6 sm:p-8 shadow-sm">
        {step === "OTP" ? (
          <OtpVerificationScreen
            destination={otpDestination}
            destinationType={otpDestType}
            purpose="REGISTRATION"
            onSuccess={handleOtpVerified}
            onBack={() => setStep("FORM")}
          />
        ) : (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h1 className="font-serif text-3xl font-bold text-[#102C29]">
                Join the SM Jewellers Atelier
              </h1>
              <p className="text-xs text-gray-500">
                Create an account to browse exclusive sterling silver collections & orders.
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Google Signup Button */}
            <button
              onClick={() => signIn("google", { callbackUrl: "/account" })}
              type="button"
              className="w-full py-2.5 px-4 border border-gray-300 rounded text-xs font-semibold text-gray-700 hover:bg-gray-50 transition flex items-center justify-center gap-2 shadow-xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Sign up with Google
            </button>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-gray-200 w-full" />
              <span className="bg-white px-3 text-[10px] text-gray-400 uppercase tracking-widest absolute">
                Or with Email / Mobile
              </span>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vikramaditya Rathore"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#C6A46C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="name@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#C6A46C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Mobile Number (India)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#C6A46C]"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Create Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="At least 8 characters with 1 number"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#C6A46C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Meter */}
                {password && (
                  <div className="mt-1.5 space-y-1">
                    <div className="flex gap-1 h-1">
                      <div className={`flex-1 rounded ${passwordScore >= 1 ? "bg-red-400" : "bg-gray-200"}`} />
                      <div className={`flex-1 rounded ${passwordScore >= 2 ? "bg-yellow-400" : "bg-gray-200"}`} />
                      <div className={`flex-1 rounded ${passwordScore >= 3 ? "bg-emerald-400" : "bg-gray-200"}`} />
                      <div className={`flex-1 rounded ${passwordScore >= 4 ? "bg-emerald-600" : "bg-gray-200"}`} />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="Repeat password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#C6A46C]"
                  />
                </div>
              </div>

              {/* Verification Channel Option */}
              <div className="pt-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Preferred Account Verification Channel
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVerificationChannel("EMAIL")}
                    className={`py-2 px-3 text-xs rounded border transition flex items-center justify-center gap-1.5 ${
                      verificationChannel === "EMAIL"
                        ? "border-[#102C29] bg-[#102C29] text-white font-semibold"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" /> Email OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerificationChannel("MOBILE")}
                    className={`py-2 px-3 text-xs rounded border transition flex items-center justify-center gap-1.5 ${
                      verificationChannel === "MOBILE"
                        ? "border-[#102C29] bg-[#102C29] text-white font-semibold"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5" /> Mobile SMS OTP
                  </button>
                </div>
              </div>

              {/* Cloudflare Turnstile CAPTCHA */}
              <TurnstileCaptcha
                onSuccess={(token) => setCaptchaToken(token)}
                onError={() => setError("Security challenge failed. Please reload.")}
              />

              {/* Terms and conditions */}
              <div className="flex items-start gap-2 pt-1">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 rounded text-[#102C29] focus:ring-[#C6A46C]"
                />
                <label htmlFor="terms" className="text-[11px] text-gray-600 leading-tight">
                  I agree to the{" "}
                  <Link href="/terms-and-conditions" className="text-[#102C29] underline">
                    Terms & Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy-policy" className="text-[#102C29] underline">
                    Privacy Policy
                  </Link>
                  .
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#102C29] text-[#F5F0E7] text-xs font-semibold tracking-wider uppercase rounded hover:bg-[#1a4440] transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs"
              >
                {loading ? "Generating Secure OTP..." : "Register & Verify Account"}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="text-center pt-2">
              <p className="text-xs text-gray-500">
                Already have an account?{" "}
                <Link href="/login" className="text-[#102C29] font-bold hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
