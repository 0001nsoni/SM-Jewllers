"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, RefreshCw, AlertTriangle, ShieldCheck } from "lucide-react";

interface SilverRateResponse {
  city: string;
  purity999BaseRate: number;
  rate925PerGram: number;
  ratePerKg: number;
  isStale: boolean;
  isOverridden: boolean;
  lastUpdated: string;
  disclaimer: string;
}

export function JaipurSilverRateBanner({ className = "" }: { className?: string }) {
  const [data, setData] = useState<SilverRateResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRate() {
      try {
        const res = await fetch("/api/silver-pricing/current");
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error("Failed to load silver rate:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchRate();
  }, []);

  if (loading) {
    return (
      <div className={`bg-[#102C29] text-white py-2.5 px-4 rounded-md animate-pulse flex items-center justify-center gap-2 text-xs ${className}`}>
        <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#C6A46C]" />
        <span>Fetching live Jaipur bullion rates...</span>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className={`bg-[#102C29] border border-[#C6A46C]/30 text-white rounded-lg p-3.5 shadow-sm ${className}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full bg-[#C6A46C]/20 border border-[#C6A46C]/40 flex items-center justify-center shrink-0">
            <Sparkles className="h-4 w-4 text-[#C6A46C]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-wider uppercase text-[#C6A46C]">
                Jaipur Live Bullion Silver Rates
              </span>
              {data.isOverridden && (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-mono">
                  Atelier Verified
                </span>
              )}
              {data.isStale && (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-yellow-500/20 text-yellow-300 flex items-center gap-1 font-mono">
                  <AlertTriangle className="h-3 w-3" /> Rate Cached
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-300">
              Prices calculate dynamically using verified Jaipur market benchmarks.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 border-t sm:border-t-0 sm:border-l border-white/10 pt-2 sm:pt-0 sm:pl-4 w-full sm:w-auto justify-between sm:justify-start">
          <div className="text-left">
            <p className="text-[10px] text-zinc-400 font-mono uppercase">999 Pure Silver</p>
            <p className="text-sm font-semibold text-white">
              ₹{data.purity999BaseRate?.toFixed(2)} <span className="text-[10px] text-zinc-400 font-normal">/ g</span>
            </p>
          </div>

          <div className="text-left bg-white/5 px-2.5 py-1 rounded border border-[#C6A46C]/20">
            <p className="text-[10px] text-[#C6A46C] font-mono font-medium uppercase">92.5 Sterling Silver</p>
            <p className="text-sm font-bold text-[#C6A46C]">
              ₹{data.rate925PerGram?.toFixed(2)} <span className="text-[10px] text-zinc-300 font-normal">/ g</span>
            </p>
          </div>
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-zinc-400">
        <span className="flex items-center gap-1">
          <ShieldCheck className="h-3 w-3 text-[#C6A46C]" /> Certified 92.5 purity hallmarking with authenticity card
        </span>
        <span className="font-mono">Updated: {new Date(data.lastUpdated).toLocaleTimeString()}</span>
      </div>
    </div>
  );
}
