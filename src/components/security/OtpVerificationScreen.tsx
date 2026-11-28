"use client";

import React, { useState, useRef, useEffect } from "react";
import { ShieldCheck, RefreshCw, AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";

interface OtpVerificationScreenProps {
  destination: string;
  destinationType: "EMAIL" | "MOBILE";
  purpose: "REGISTRATION" | "LOGIN" | "FORGOT_PASSWORD";
  onSuccess: (response: any) => void;
  onBack: () => void;
}

export function OtpVerificationScreen({
  destination,
  destinationType,
  purpose,
  onSuccess,
  onBack,
}: OtpVerificationScreenProps) {
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(60);
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Auto focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Timer countdown
  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => setCountdown((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [countdown]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newDigits = [...digits];
    newDigits[index] = value.slice(-1); // Only single digit
    setDigits(newDigits);
    setError(null);

    // Auto advance focus
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pastedData)) {
      const split = pastedData.split("");
      setDigits(split);
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const entered = digits.join("");
    if (entered.length !== 6) {
      setError("Please enter all 6 digits of your verification code.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination,
          enteredOtp: entered,
          purpose,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        onSuccess(data);
      } else {
        setError(data.error || "Verification failed");
      }
    } catch {
      setLoading(false);
      setError("Network error while verifying OTP code");
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    setResending(true);
    setError(null);
    setResendSuccess(false);

    try {
      const res = await fetch("/api/auth/otp/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination,
          destinationType,
          purpose,
        }),
      });

      const data = await res.json();
      setResending(false);

      if (res.ok) {
        setCountdown(60);
        setResendSuccess(true);
        setTimeout(() => setResendSuccess(false), 3000);
      } else {
        setError(data.error || "Could not resend OTP at this time");
      }
    } catch {
      setResending(false);
      setError("Network error requesting new OTP code");
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-full bg-[#102C29] text-[#C6A46C] mx-auto flex items-center justify-center border border-[#C6A46C]/40">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-[#102C29]">Verify Your Account</h2>
        <p className="text-xs text-gray-600 max-w-sm mx-auto">
          We sent a verification code to your {destinationType.toLowerCase()}:{" "}
          <span className="font-semibold text-gray-900">{destination}</span>
        </p>
        <p className="text-[11px] text-[#C6A46C] font-mono">Enter the 6-digit code to continue</p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {resendSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>A fresh verification code has been dispatched.</span>
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-6">
        {/* 6 Digit Input Boxes */}
        <div className="flex justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => { inputRefs.current[idx] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              className="w-11 h-13 sm:w-12 sm:h-14 text-center font-mono text-xl sm:text-2xl font-bold rounded border border-gray-300 focus:border-[#C6A46C] focus:ring-1 focus:ring-[#C6A46C] focus:outline-none bg-white text-[#102C29] shadow-inner"
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || digits.join("").length !== 6}
          className="w-full py-3 bg-[#102C29] text-[#F5F0E7] text-xs font-semibold tracking-wider uppercase rounded hover:bg-[#1a4440] transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-[#C6A46C]" />
              Verifying Code...
            </>
          ) : (
            "Verify & Activate Account"
          )}
        </button>
      </form>

      <div className="flex flex-col items-center gap-3 pt-2 text-xs text-gray-500">
        <div>
          Didn't receive the code?{" "}
          {countdown > 0 ? (
            <span className="font-mono text-[#C6A46C] font-semibold">
              Resend in {countdown}s
            </span>
          ) : (
            <button
              onClick={handleResend}
              disabled={resending}
              className="text-[#102C29] font-bold underline hover:text-[#C6A46C] transition disabled:opacity-50"
            >
              {resending ? "Dispatching..." : "Resend Code"}
            </button>
          )}
        </div>

        <button
          onClick={onBack}
          type="button"
          className="flex items-center gap-1 text-gray-500 hover:text-gray-900 transition text-[11px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Change email or phone number
        </button>
      </div>
    </div>
  );
}
