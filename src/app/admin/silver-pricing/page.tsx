"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  RefreshCw,
  Clock,
  ShieldCheck,
  AlertCircle,
  Sliders,
  DollarSign,
  History,
  CheckCircle,
} from "lucide-react";

export default function AdminSilverPricingPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Override modal state
  const [overrideRate, setOverrideRate] = useState("");
  const [overrideReason, setOverrideReason] = useState("");
  const [overrideLoading, setOverrideLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Settings form state
  const [city, setCity] = useState("Jaipur");
  const [refreshInterval, setRefreshInterval] = useState(10);
  const [maxRateAge, setMaxRateAge] = useState(60);
  const [fallbackRate, setFallbackRate] = useState(92.0);

  const fetchPricingData = async () => {
    try {
      const res = await fetch("/api/admin/silver-pricing");
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.current?.settings) {
          setCity(json.current.settings.city || "Jaipur");
          setRefreshInterval(json.current.settings.refreshIntervalMin || 10);
          setMaxRateAge(json.current.settings.maxRateAgeMinutes || 60);
          setFallbackRate(json.current.settings.fallbackBaseRate || 92.0);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPricingData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/silver-pricing/refresh", { method: "POST" });
      const json = await res.json();
      if (res.ok) {
        setMessage({ type: "success", text: "Silver rate refreshed from live provider!" });
        await fetchPricingData();
      } else {
        setMessage({ type: "error", text: json.error || "Failed to refresh" });
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setRefreshing(false);
    }
  };

  const handleApplyOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideRate || Number(overrideRate) <= 0) return;

    setOverrideLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/silver-pricing/override", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          overrideRate: Number(overrideRate),
          reason: overrideReason,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setMessage({ type: "success", text: json.message });
        setOverrideRate("");
        setOverrideReason("");
        await fetchPricingData();
      } else {
        setMessage({ type: "error", text: json.error });
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setOverrideLoading(false);
    }
  };

  const handleClearOverride = async () => {
    setOverrideLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/silver-pricing/override", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CLEAR" }),
      });
      const json = await res.json();
      if (res.ok) {
        setMessage({ type: "success", text: "Reverted to live bullion rate" });
        await fetchPricingData();
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setOverrideLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/silver-pricing/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city,
          refreshIntervalMin: refreshInterval,
          maxRateAgeMinutes: maxRateAge,
          fallbackBaseRate: fallbackRate,
        }),
      });
      if (res.ok) {
        setMessage({ type: "success", text: "Settings saved successfully" });
        await fetchPricingData();
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2 text-sm text-zinc-500">
          <RefreshCw className="h-4 w-4 animate-spin text-[#C6A46C]" />
          Loading Jaipur Silver Pricing Engine...
        </div>
      </div>
    );
  }

  const currentRate = data?.current?.rate;
  const rate925 = data?.current?.rate925PerGram;
  const isOverridden = data?.current?.isOverridden;
  const isStale = data?.current?.isStale;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C29] flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-[#C6A46C]" /> Live Jaipur Silver Pricing Engine
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Real-time bullion pricing feeds, dynamic product calculations, audit logging, and manual override controls.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-3.5 py-2 bg-[#102C29] text-white hover:bg-[#1a4440] text-xs font-medium rounded transition disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh Provider Rates
          </button>
        </div>
      </div>

      {/* Notifications */}
      {message && (
        <div
          className={`p-3 rounded text-xs flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
            <span>Jaipur 999 Base Rate</span>
            <span className="font-mono text-[10px] uppercase bg-zinc-100 px-1.5 py-0.5 rounded">Excl. GST</span>
          </div>
          <div className="text-2xl font-bold font-serif text-[#102C29]">
            ₹{currentRate?.baseRatePerGram?.toFixed(2)}
            <span className="text-xs font-normal text-zinc-500 ml-1">/ gram</span>
          </div>
          <div className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1">
            <span>Rate / kg: ₹{currentRate?.ratePerKg?.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-[#C6A46C]/40 shadow-sm bg-gradient-to-br from-white to-[#F5F0E7]/30">
          <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
            <span className="text-[#C6A46C] font-semibold">92.5 Sterling Conversion</span>
            <span className="font-mono text-[10px] bg-[#C6A46C]/20 text-[#102C29] px-1.5 py-0.5 rounded font-bold">
              × 0.925
            </span>
          </div>
          <div className="text-2xl font-bold font-serif text-[#102C29]">
            ₹{rate925?.toFixed(2)}
            <span className="text-xs font-normal text-zinc-500 ml-1">/ gram</span>
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Automatic calculation benchmark
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
            <span>Provider Source</span>
            <span className="font-mono text-[10px] uppercase bg-zinc-100 px-1.5 py-0.5 rounded">City: Jaipur</span>
          </div>
          <div className="text-sm font-semibold text-zinc-800 capitalize flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            {currentRate?.provider || "Nebula Metals"}
          </div>
          <div className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1 font-mono">
            <Clock className="h-3 w-3" />
            {data?.current?.lastUpdated ? new Date(data.current.lastUpdated).toLocaleTimeString() : "-"}
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
            <span>Dynamic Products</span>
            <span className="font-mono text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">Active</span>
          </div>
          <div className="text-2xl font-bold font-serif text-[#102C29]">
            {data?.stats?.automaticProducts || 0}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Products dynamically repriced
          </div>
        </div>
      </div>

      {/* Manual Override & Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Manual Override Panel */}
        <div className="bg-white p-5 rounded-lg border border-zinc-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <h2 className="text-sm font-bold text-[#102C29] flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#C6A46C]" /> Emergency Manual Rate Override
            </h2>
            {isOverridden ? (
              <span className="px-2 py-0.5 rounded text-[10px] bg-amber-100 text-amber-800 font-bold">
                OVERRIDE ACTIVE
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                LIVE API ACTIVE
              </span>
            )}
          </div>

          <p className="text-xs text-zinc-500">
            Set an immediate fixed base silver rate (999 purity per gram). All automatic 925 sterling silver products will immediately recalculate and snapshot against this rate.
          </p>

          <form onSubmit={handleApplyOverride} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Manual Base 999 Rate (₹ / gram excl. GST)
              </label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 94.50"
                value={overrideRate}
                onChange={(e) => setOverrideRate(e.target.value)}
                className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Audit Log Reason
              </label>
              <input
                type="text"
                placeholder="e.g. Bullion market spike / evening festival adjustment"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C]"
                required
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={overrideLoading}
                className="flex-1 py-2 bg-[#102C29] hover:bg-[#1a4440] text-white text-xs font-semibold rounded transition disabled:opacity-60"
              >
                Apply Override & Reprice
              </button>

              {isOverridden && (
                <button
                  type="button"
                  onClick={handleClearOverride}
                  disabled={overrideLoading}
                  className="px-4 py-2 border border-zinc-300 hover:bg-zinc-50 text-xs font-semibold rounded text-zinc-700 transition"
                >
                  Clear & Revert
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Engine Settings Panel */}
        <div className="bg-white p-5 rounded-lg border border-zinc-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <h2 className="text-sm font-bold text-[#102C29] flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-[#C6A46C]" /> Rate Engine Settings
            </h2>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Market City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Cache Interval (Minutes)</label>
                <input
                  type="number"
                  value={refreshInterval}
                  onChange={(e) => setRefreshInterval(Number(e.target.value))}
                  className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Stale Threshold (Minutes)</label>
                <input
                  type="number"
                  value={maxRateAge}
                  onChange={(e) => setMaxRateAge(Number(e.target.value))}
                  className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Emergency Fallback Rate (₹/g)</label>
                <input
                  type="number"
                  step="0.1"
                  value={fallbackRate}
                  onChange={(e) => setFallbackRate(Number(e.target.value))}
                  className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C]"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="w-full py-2 bg-[#C6A46C] hover:bg-[#b0915d] text-[#102C29] text-xs font-bold rounded transition disabled:opacity-60"
              >
                Save Settings
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* History & Audit Logs */}
      <div className="bg-white p-5 rounded-lg border border-zinc-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <h2 className="text-sm font-bold text-[#102C29] flex items-center gap-2">
            <History className="h-4 w-4 text-[#C6A46C]" /> Historical Silver Rates & Audit Trails
          </h2>
          <span className="text-[11px] text-zinc-400">Latest 25 readings</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase font-mono text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">City</th>
                <th className="py-2.5 px-3">Provider</th>
                <th className="py-2.5 px-3">Base 999 (₹/g)</th>
                <th className="py-2.5 px-3">925 Rate (₹/g)</th>
                <th className="py-2.5 px-3">Rate / kg</th>
                <th className="py-2.5 px-3">GST Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {data?.history && data.history.length > 0 ? (
                data.history.map((h: any) => (
                  <tr key={h.id} className="hover:bg-zinc-50/50">
                    <td className="py-2 px-3 font-mono text-zinc-500">
                      {new Date(h.fetchedAt).toLocaleString()}
                    </td>
                    <td className="py-2 px-3 font-medium text-zinc-800">{h.city}</td>
                    <td className="py-2 px-3 text-zinc-600 capitalize">{h.provider}</td>
                    <td className="py-2 px-3 font-semibold text-[#102C29]">₹{h.baseRate.toFixed(2)}</td>
                    <td className="py-2 px-3 font-bold text-[#C6A46C]">₹{(h.baseRate * 0.925).toFixed(2)}</td>
                    <td className="py-2 px-3 font-mono text-zinc-600">₹{h.ratePerKg.toLocaleString("en-IN")}</td>
                    <td className="py-2 px-3 text-zinc-500 font-mono">{(h.gstRate * 100).toFixed(0)}%</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-zinc-400">
                    No historical silver rates recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
