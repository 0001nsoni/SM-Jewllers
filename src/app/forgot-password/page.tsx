"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Phone, Lock, ArrowRight, AlertCircle, CheckCircle2, ArrowLeft, KeyRound } from "lucide-react";
import { TurnstileCaptcha } from "@/components/security/TurnstileCaptcha";
import { OtpVerificationScreen } from "@/components/security/OtpVerificationScreen";

export default function ForgotPasswordPage() {
  const router = useRouter();

  // State stages: "REQUEST_OTP" | "ENTER_OTP" | "NEW_PASSWORD" | "SUCCESS"
  const [stage, setStage] = useState<"REQUEST_OTP" | "ENTER_OTP" | "NEW_PASSWORD" | "SUCCESS">("REQUEST_OTP");

  const [identifier, setIdentifier] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [verifiedOtp, setVerifiedOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendRecoveryOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier) {
      setError("Please provide your email address or registered mobile number");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SEND_OTP",
          identifier: identifier.trim(),
          captchaToken,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        setStage("ENTER_OTP");
      } else {
        setError(data.error || "Failed to initiate recovery request");
      }
    } catch {
      setLoading(false);
      setError("An unexpected network error occurred.");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RESET_PASSWORD",
          identifier: identifier.trim(),
          enteredOtp: verifiedOtp,
          newPassword,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        setStage("SUCCESS");
      } else {
        setError(data.error || "Failed to reset password");
      }
    } catch {
      setLoading(false);
      setError("An unexpected network error occurred.");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#F5F0E7]/20">
      <div className="w-full max-w-md bg-white border border-[#C6A46C]/40 rounded-lg p-6 sm:p-8 shadow-sm">
        {stage === "REQUEST_OTP" && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#102C29] text-[#C6A46C] mx-auto flex items-center justify-center border border-[#C6A46C]/40">
                <KeyRound className="w-6 h-6" />
              </div>
              <h1 className="font-serif text-2xl font-bold text-[#102C29]">
                Recover Patron Account
              </h1>
              <p className="text-xs text-gray-500">
                Enter your email address or mobile number to receive a cryptographic 6-digit recovery code.
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSendRecoveryOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Email Address or Mobile Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="name@domain.com or +919876543210"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#C6A46C]"
                />
              </div>

              <TurnstileCaptcha onSuccess={(t) => setCaptchaToken(t)} />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#102C29] text-[#F5F0E7] text-xs font-semibold tracking-wider uppercase rounded hover:bg-[#1a4440] transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs"
              >
                {loading ? "Verifying..." : "Send Verification Code"}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="text-center pt-2">
              <Link href="/login" className="text-xs text-gray-500 hover:text-gray-900 inline-flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
              </Link>
            </div>
          </div>
        )}

        {stage === "ENTER_OTP" && (
          <OtpVerificationScreen
            destination={identifier}
            destinationType={identifier.includes("@") ? "EMAIL" : "MOBILE"}
            purpose="FORGOT_PASSWORD"
            onSuccess={() => {
              setStage("NEW_PASSWORD");
            }}
            onBack={() => setStage("REQUEST_OTP")}
          />
        )}

        {stage === "NEW_PASSWORD" && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="font-serif text-2xl font-bold text-[#102C29]">Create New Password</h2>
              <p className="text-xs text-gray-500">
                Please enter a secure password with at least 8 characters.
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Enter Verification OTP</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="6-digit code"
                  value={verifiedOtp}
                  onChange={(e) => setVerifiedOtp(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded font-mono font-bold tracking-widest text-center focus:outline-none focus:border-[#C6A46C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#C6A46C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#C6A46C]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#102C29] text-[#F5F0E7] text-xs font-semibold tracking-wider uppercase rounded hover:bg-[#1a4440] transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs"
              >
                {loading ? "Updating Password..." : "Update Password & Secure Account"}
              </button>
            </form>
          </div>
        )}

        {stage === "SUCCESS" && (
          <div className="text-center space-y-4 py-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#102C29]">Password Reset Completed</h2>
            <p className="text-xs text-gray-600">
              Your password has been successfully updated. You can now log into your patron account.
            </p>
            <div className="pt-2">
              <Link
                href="/login"
                className="inline-block px-6 py-2.5 bg-[#102C29] text-[#F5F0E7] text-xs font-semibold uppercase rounded tracking-wider hover:bg-[#1a4440] transition"
              >
                Sign In Now
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
