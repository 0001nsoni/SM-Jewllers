"use client";

import React, { useState } from "react";
import { Search, Truck, CheckCircle2, Clock, MapPin, Package, AlertCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function TrackOrderPage() {
  const [trackingInput, setTrackingInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = trackingInput.trim();
    if (!clean) return;

    setLoading(true);
    setError(null);
    setOrderData(null);

    try {
      const res = await fetch(`/api/shipping/track?tracking=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setOrderData(data.data);
      } else {
        setError(data.error || "No shipment found with this Order Number or AWB.");
      }
    } catch {
      setError("Network error while querying tracking server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#102C29] text-[#C6A46C] text-xs font-bold uppercase tracking-wider">
          <Truck className="w-3.5 h-3.5" />
          <span>Live Courier Dispatch Timeline</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#102C29]">
          Track Your Jewellery Shipment
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
          Enter your SM Jewellers Order Number (e.g. SMJ-2026-88192) or Ecom Express AWB number to check real-time transit status.
        </p>
      </div>

      {/* Tracking Form */}
      <div className="bg-white p-6 sm:p-8 rounded border border-[#C6A46C]/30 shadow-sm max-w-xl mx-auto">
        <form onSubmit={handleTrack} className="flex gap-2">
          <input
            type="text"
            placeholder="e.g. SMJ-2026-88192 or ECOM991028374"
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value)}
            className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-[#C6A46C] text-gray-900 font-mono"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase tracking-wider rounded hover:bg-[#18423e] transition-colors disabled:opacity-50"
          >
            {loading ? "Searching..." : "Track"}
          </button>
        </form>

        {error && (
          <p className="mt-3 text-xs text-red-600 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </p>
        )}
      </div>

      {/* Live Timeline Result */}
      {orderData && (
        <div className="bg-white border border-[#C6A46C]/30 rounded p-6 sm:p-8 space-y-6 shadow-sm animate-fade-in">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-gray-100 gap-2">
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase">Order Reference</p>
              <h3 className="font-serif text-lg font-bold text-[#102C29]">{orderData.orderNumber}</h3>
            </div>
            <div className="text-right">
              <span className="text-xs bg-emerald-50 text-emerald-800 font-bold px-3 py-1 rounded border border-emerald-200">
                Status: {orderData.status}
              </span>
              {orderData.awbNumber && (
                <p className="text-[11px] text-gray-500 font-mono mt-1">
                  Courier: {orderData.courierName} (AWB: {orderData.awbNumber})
                </p>
              )}
            </div>
          </div>

          {/* Timeline Events */}
          <div className="space-y-6 pt-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#102C29]">
              Transit Milestones
            </h4>
            <div className="relative border-l-2 border-[#C6A46C] ml-4 space-y-6 pl-6">
              {orderData.events?.map((ev: any, idx: number) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-[#102C29] border-2 border-[#C6A46C]" />
                  <p className="text-xs font-bold text-[#102C29]">{ev.status}</p>
                  <p className="text-xs text-gray-600">{ev.description}</p>
                  <div className="flex items-center gap-3 text-[11px] text-gray-400 mt-1">
                    {ev.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {ev.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatDate(ev.eventTime)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
