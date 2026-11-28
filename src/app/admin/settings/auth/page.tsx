"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Lock,
  Mail,
  Phone,
  Key,
  Users,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Sliders,
  History,
} from "lucide-react";

export default function AdminAuthSettingsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form states
  const [emailVerificationEnabled, setEmailVerificationEnabled] = useState(true);
  const [mobileVerificationEnabled, setMobileVerificationEnabled] = useState(true);
  const [verificationPolicy, setVerificationPolicy] = useState("EITHER");
  const [otpExpiryMinutes, setOtpExpiryMinutes] = useState(5);
  const [otpResendCooldownSeconds, setOtpResendCooldownSeconds] = useState(60);
  const [maxOtpAttempts, setMaxOtpAttempts] = useState(5);
  const [captchaEnabled, setCaptchaEnabled] = useState(true);
  const [maxFailedLogins, setMaxFailedLogins] = useState(5);
  const [lockoutDuration, setLockoutDuration] = useState(15);

  const fetchAuthSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings/auth");
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.settings) {
          setEmailVerificationEnabled(json.settings.emailVerificationEnabled);
          setMobileVerificationEnabled(json.settings.mobileVerificationEnabled);
          setVerificationPolicy(json.settings.verificationPolicy);
          setOtpExpiryMinutes(json.settings.otpExpiryMinutes);
          setOtpResendCooldownSeconds(json.settings.otpResendCooldownSeconds);
          setMaxOtpAttempts(json.settings.maxOtpAttempts);
          setCaptchaEnabled(json.settings.captchaEnabled);
          setMaxFailedLogins(json.settings.maxFailedLoginsBeforeLock);
          setLockoutDuration(json.settings.lockoutDurationMinutes);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/settings/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailVerificationEnabled,
          mobileVerificationEnabled,
          verificationPolicy,
          otpExpiryMinutes,
          otpResendCooldownSeconds,
          maxOtpAttempts,
          captchaEnabled,
          maxFailedLoginsBeforeLock: maxFailedLogins,
          lockoutDurationMinutes: lockoutDuration,
        }),
      });

      const json = await res.json();
      setSaving(false);

      if (res.ok) {
        setMessage({ type: "success", text: "Security settings saved successfully!" });
        await fetchAuthSettings();
      } else {
        setMessage({ type: "error", text: json.error || "Failed to update settings" });
      }
    } catch (err: any) {
      setSaving(false);
      setMessage({ type: "error", text: err.message });
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <RefreshCw className="h-4 w-4 animate-spin text-[#C6A46C]" />
          Loading Authentication & Security Dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C29] flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#C6A46C]" /> Authentication & Security Policies
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Configure OTP verification rules, Cloudflare Turnstile CAPTCHA enforcement, account lockouts, and inspect audit logs.
          </p>
        </div>
      </div>

      {message && (
        <div
          className={`p-3 rounded text-xs flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-zinc-200 shadow-sm">
          <div className="text-xs text-zinc-500">Total Patrons</div>
          <div className="text-2xl font-bold font-serif text-[#102C29] mt-1">
            {data?.counts?.totalUsers || 0}
          </div>
          <div className="text-[11px] text-zinc-400 mt-1">Registered patron base</div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-zinc-200 shadow-sm">
          <div className="text-xs text-zinc-500">Active Accounts</div>
          <div className="text-2xl font-bold font-serif text-emerald-700 mt-1">
            {data?.counts?.activeUsers || 0}
          </div>
          <div className="text-[11px] text-zinc-400 mt-1">Fully verified and active</div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-zinc-200 shadow-sm">
          <div className="text-xs text-zinc-500">Pending Verification</div>
          <div className="text-2xl font-bold font-serif text-amber-600 mt-1">
            {data?.counts?.pendingVerification || 0}
          </div>
          <div className="text-[11px] text-zinc-400 mt-1">Awaiting OTP activation</div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-zinc-200 shadow-sm">
          <div className="text-xs text-zinc-500">Suspended / Blocked</div>
          <div className="text-2xl font-bold font-serif text-rose-700 mt-1">
            {data?.counts?.suspendedUsers || 0}
          </div>
          <div className="text-[11px] text-zinc-400 mt-1">Barred from access & orders</div>
        </div>
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSaveSettings} className="bg-white p-6 rounded-lg border border-zinc-200 shadow-sm space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
          <Sliders className="h-4 w-4 text-[#C6A46C]" />
          <h2 className="text-sm font-bold text-[#102C29]">Verification & Protection Rules</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Verification Policy */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Account Activation Policy
            </label>
            <select
              value={verificationPolicy}
              onChange={(e) => setVerificationPolicy(e.target.value)}
              className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C] bg-white"
            >
              <option value="EITHER">Either Email OR Mobile (Recommended)</option>
              <option value="BOTH">Both Email AND Mobile Required</option>
              <option value="EMAIL_ONLY">Email Verification Only</option>
              <option value="MOBILE_ONLY">Mobile SMS Verification Only</option>
            </select>
            <p className="text-[11px] text-zinc-400 mt-1">
              Determines when a registered patron transitions from PENDING to ACTIVE.
            </p>
          </div>

          {/* OTP Expiry Minutes */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              OTP Expiration Duration (Minutes)
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={otpExpiryMinutes}
              onChange={(e) => setOtpExpiryMinutes(Number(e.target.value))}
              className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C]"
            />
            <p className="text-[11px] text-zinc-400 mt-1">Standard business rule: 5 minutes.</p>
          </div>

          {/* Resend Cooldown */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Resend Cooldown Timer (Seconds)
            </label>
            <input
              type="number"
              min={15}
              max={300}
              value={otpResendCooldownSeconds}
              onChange={(e) => setOtpResendCooldownSeconds(Number(e.target.value))}
              className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C]"
            />
            <p className="text-[11px] text-zinc-400 mt-1">Prevents SMS bombing and repeated requests.</p>
          </div>

          {/* Max OTP Attempts */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Max Incorrect Attempts per Code
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={maxOtpAttempts}
              onChange={(e) => setMaxOtpAttempts(Number(e.target.value))}
              className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C]"
            />
            <p className="text-[11px] text-zinc-400 mt-1">Invalidates OTP after this limit.</p>
          </div>

          {/* Max Failed Logins Before Lockout */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Account Lockout Threshold
            </label>
            <input
              type="number"
              min={3}
              max={20}
              value={maxFailedLogins}
              onChange={(e) => setMaxFailedLogins(Number(e.target.value))}
              className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C]"
            />
            <p className="text-[11px] text-zinc-400 mt-1">Locks account after consecutive incorrect passwords.</p>
          </div>

          {/* Lockout Duration */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Lockout Duration (Minutes)
            </label>
            <input
              type="number"
              min={5}
              max={1440}
              value={lockoutDuration}
              onChange={(e) => setLockoutDuration(Number(e.target.value))}
              className="w-full text-xs px-3 py-2 border rounded focus:outline-none focus:border-[#C6A46C]"
            />
            <p className="text-[11px] text-zinc-400 mt-1">Auto-expires temporary lockouts.</p>
          </div>
        </div>

        {/* Feature Toggles */}
        <div className="pt-2 border-t border-zinc-100 flex flex-wrap gap-6">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-700">
            <input
              type="checkbox"
              checked={emailVerificationEnabled}
              onChange={(e) => setEmailVerificationEnabled(e.target.checked)}
              className="rounded text-[#102C29] focus:ring-[#C6A46C]"
            />
            <span className="font-medium">Enable Brevo Email Verification</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-700">
            <input
              type="checkbox"
              checked={mobileVerificationEnabled}
              onChange={(e) => setMobileVerificationEnabled(e.target.checked)}
              className="rounded text-[#102C29] focus:ring-[#C6A46C]"
            />
            <span className="font-medium">Enable MSG91 Indian SMS Verification</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-700">
            <input
              type="checkbox"
              checked={captchaEnabled}
              onChange={(e) => setCaptchaEnabled(e.target.checked)}
              className="rounded text-[#102C29] focus:ring-[#C6A46C]"
            />
            <span className="font-medium">Enforce Cloudflare Turnstile CAPTCHA</span>
          </label>
        </div>

        <div className="pt-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-[#102C29] hover:bg-[#1a4440] text-white text-xs font-semibold rounded transition disabled:opacity-50"
          >
            {saving ? "Saving Policies..." : "Save Authentication Policies"}
          </button>
        </div>
      </form>

      {/* Security Audit Trails */}
      <div className="bg-white p-6 rounded-lg border border-zinc-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <h2 className="text-sm font-bold text-[#102C29] flex items-center gap-2">
            <History className="h-4 w-4 text-[#C6A46C]" /> Recent Authentication & Security Audit Logs
          </h2>
          <span className="text-[11px] text-zinc-400">Latest 20 security events</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase font-mono text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Patron Identifier</th>
                <th className="py-2.5 px-3">IP Address</th>
                <th className="py-2.5 px-3">Security Event</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Event Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {data?.authLogs && data.authLogs.length > 0 ? (
                data.authLogs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-zinc-50/50">
                    <td className="py-2 px-3 font-mono text-zinc-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2 px-3 font-medium text-zinc-800">{log.email || "-"}</td>
                    <td className="py-2 px-3 font-mono text-zinc-600">{log.ipAddress}</td>
                    <td className="py-2 px-3 font-semibold text-[#102C29]">{log.eventType}</td>
                    <td className="py-2 px-3">
                      {log.success ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                          SUCCESS
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-rose-100 text-rose-800 font-bold">
                          FAILED
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-zinc-600">{log.details || "-"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-zinc-400">
                    No authentication events recorded yet.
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
