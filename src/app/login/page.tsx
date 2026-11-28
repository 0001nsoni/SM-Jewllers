"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail, ArrowRight, AlertCircle, Eye, EyeOff, ShieldCheck, CheckCircle2 } from "lucide-react";
import { TurnstileCaptcha } from "@/components/security/TurnstileCaptcha";
import { OtpVerificationScreen } from "@/components/security/OtpVerificationScreen";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/account";
  const verifiedParam = searchParams.get("verified");

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedCount, setFailedCount] = useState(0);
  const [captchaToken, setCaptchaToken] = useState("");

  // Pending verification recovery flow
  const [needsVerification, setNeedsVerification] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signIn("credentials", {
      redirect: false,
      identifier: identifier.trim(),
      password,
    });

    setLoading(false);

    if (res?.error) {
      if (res.error.startsWith("ACCOUNT_PENDING_VERIFICATION:")) {
        const email = res.error.split(":")[1];
        setUnverifiedEmail(email);
        setNeedsVerification(true);
        // Automatically request a fresh registration OTP
        fetch("/api/auth/otp/resend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            destination: email,
            destinationType: "EMAIL",
            purpose: "REGISTRATION",
          }),
        }).catch(() => {});
        return;
      }

      setFailedCount((prev) => prev + 1);
      setError(res.error);
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  };

  if (needsVerification) {
    return (
      <div className="w-full max-w-md bg-white border border-[#C6A46C]/40 rounded-lg p-6 sm:p-8 shadow-sm">
        <OtpVerificationScreen
          destination={unverifiedEmail}
          destinationType="EMAIL"
          purpose="REGISTRATION"
          onSuccess={() => {
            setNeedsVerification(false);
            setError(null);
            router.push(callbackUrl);
            router.refresh();
          }}
          onBack={() => setNeedsVerification(false)}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-white border border-[#C6A46C]/40 shadow-sm rounded-lg p-6 sm:p-8 space-y-6">
      <div className="text-center space-y-2">
        <Link href="/" className="inline-block">
          <span className="font-serif text-2xl font-bold tracking-[0.2em] text-[#102C29]">
            SM JEWELLERS
          </span>
        </Link>
        <h2 className="font-serif text-xl font-bold text-[#102C29]">
          Patron Sign In
        </h2>
        <p className="text-xs text-gray-500">
          Access your orders, 92.5 silver certificates and saved pieces
        </p>
      </div>

      {verifiedParam && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Your account has been verified successfully. Please sign in.</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Google Login */}
      <button
        onClick={() => signIn("google", { callbackUrl })}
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
        Sign in with Google
      </button>

      <div className="relative flex items-center justify-center">
        <div className="border-t border-gray-200 w-full" />
        <span className="bg-white px-3 text-[10px] text-gray-400 uppercase tracking-widest absolute">
          Or with Credentials
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Email Address or Mobile Number
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              required
              placeholder="name@domain.com or +919876543210"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#C6A46C]"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-xs font-medium text-gray-700">Password</label>
            <Link
              href="/forgot-password"
              className="text-[11px] text-[#C6A46C] hover:text-[#102C29] transition"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type={showPassword ? "text" : "password"}
              required
              placeholder="••••••••"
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
        </div>

        {/* Require CAPTCHA if there are suspicious / failed login attempts */}
        {failedCount >= 2 && (
          <TurnstileCaptcha onSuccess={(t) => setCaptchaToken(t)} />
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-[#102C29] text-[#F5F0E7] text-xs font-semibold tracking-wider uppercase rounded hover:bg-[#1a4440] transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs"
        >
          {loading ? "Authenticating..." : "Sign In to SM Jewellers"}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </form>

      <div className="text-center pt-2">
        <p className="text-xs text-gray-500">
          New to SM Jewellers?{" "}
          <Link href="/register" className="text-[#102C29] font-bold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#F5F0E7]/20">
      <Suspense fallback={<div className="p-8 text-center text-xs">Loading sign in...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
