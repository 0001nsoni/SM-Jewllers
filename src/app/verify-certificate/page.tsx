"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Search, Award, Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function VerifyCertificateSearchPage() {
  const router = useRouter();
  const [certInput, setCertInput] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = certInput.trim();
    if (clean) {
      router.push(`/verify-certificate/${encodeURIComponent(clean)}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#102C29] text-[#C6A46C] border-2 border-[#C6A46C] flex items-center justify-center mx-auto shadow-md">
          <Award className="w-8 h-8" />
        </div>

        <span className="text-xs font-mono uppercase font-bold tracking-[0.25em] text-[#C6A46C]">
          OFFICIAL PURITY VERIFICATION REGISTRY
        </span>

        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#102C29]">
          Verify 92.5 Sterling Silver Certificate
        </h1>

        <p className="text-xs sm:text-sm text-gray-600 max-w-lg mx-auto leading-relaxed">
          Every piece of authentic 92.5 Sterling Silver jewellery crafted at SM Jewellers is recorded in our permanent purity archive. Enter your unique certificate number below to confirm authenticity.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="bg-white border-2 border-[#C6A46C]/50 rounded p-6 sm:p-10 shadow-lg max-w-xl mx-auto space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            required
            placeholder="e.g. SMJ-CERT-2026-88192"
            value={certInput}
            onChange={(e) => setCertInput(e.target.value)}
            className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded text-xs sm:text-sm font-mono uppercase text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C6A46C]"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase tracking-wider rounded hover:bg-[#18423e] transition-colors flex items-center gap-1.5"
          >
            <span>Verify</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 flex items-center justify-between text-[11px] text-gray-500">
          <span>Try sample certificate:</span>
          <Link
            href="/verify-certificate/SMJ-CERT-2026-88192"
            className="text-[#C6A46C] font-mono font-bold hover:underline"
          >
            SMJ-CERT-2026-88192
          </Link>
        </div>
      </div>

      {/* Feature Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 text-center text-xs text-gray-600">
        <div className="p-4 bg-white rounded border border-[#C6A46C]/25 space-y-2">
          <ShieldCheck className="w-6 h-6 text-[#C6A46C] mx-auto" />
          <h4 className="font-serif font-bold text-sm text-[#102C29]">92.5% Purity Assured</h4>
          <p>Lab-verified sterling silver alloy with anti-tarnish protective rhodium layering.</p>
        </div>

        <div className="p-4 bg-white rounded border border-[#C6A46C]/25 space-y-2">
          <Sparkles className="w-6 h-6 text-[#C6A46C] mx-auto" />
          <h4 className="font-serif font-bold text-sm text-[#102C29]">Tamper-Proof Record</h4>
          <p>Permanently registered against unique order numbers and verifiable via encrypted QR.</p>
        </div>

        <div className="p-4 bg-white rounded border border-[#C6A46C]/25 space-y-2">
          <Award className="w-6 h-6 text-[#C6A46C] mx-auto" />
          <h4 className="font-serif font-bold text-sm text-[#102C29]">Downloadable PDF</h4>
          <p>Instant high-resolution certificate export suitable for gifting and appraisal.</p>
        </div>
      </div>
    </div>
  );
}
