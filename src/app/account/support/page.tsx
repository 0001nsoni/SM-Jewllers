"use client";

import React, { useState } from "react";
import { LifeBuoy, Plus, MessageSquare, AlertCircle, CheckCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function SupportTicketsPage() {
  const [tickets, setTickets] = useState([
    {
      id: "TKT-2026-101",
      subject: "Certificate duplicate download query",
      category: "SILVER_CERTIFICATE",
      priority: "MEDIUM",
      status: "RESOLVED",
      createdAt: new Date(),
      lastMessage: "Dear Priya, your official certificate PDF has been regenerated and attached.",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("SILVER_CERTIFICATE");
  const [description, setDescription] = useState("");
  const [orderId, setOrderId] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    const newTicket = {
      id: `TKT-2026-${Math.floor(100 + Math.random() * 900)}`,
      subject,
      category,
      priority: "MEDIUM",
      status: "OPEN",
      createdAt: new Date(),
      lastMessage: description,
    };

    setTickets([newTicket, ...tickets]);
    setSuccess(true);
    setSubject("");
    setDescription("");
    setShowForm(false);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#C6A46C]/30 pb-4 flex justify-between items-center">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            Customer Care & Cases
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Raise requests for orders, 925 certificates, sizing, or returns
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase rounded flex items-center gap-1.5 hover:bg-[#18423e]"
        >
          <Plus className="w-3.5 h-3.5" /> New Ticket
        </button>
      </div>

      {success && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>Your support ticket has been created. A concierge specialist will respond shortly.</span>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 bg-gray-50 rounded border border-gray-200 space-y-4 animate-fade-in">
          <h3 className="font-serif font-bold text-sm text-[#102C29]">Create Support Ticket</h3>
          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-semibold text-gray-700">Subject *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Need assistance with 925 certificate download"
                className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold text-gray-700">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-xs"
                >
                  <option value="SILVER_CERTIFICATE">925 Silver Certificate</option>
                  <option value="ORDER">Order & Tracking</option>
                  <option value="DELIVERY">Delivery Issue</option>
                  <option value="RETURN_REFUND">Return & Refund</option>
                  <option value="DAMAGED_PRODUCT">Damaged / Wrong Item</option>
                  <option value="OTHER">Other Query</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-700">Related Order Number (Optional)</label>
                <input
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="SMJ-2026-XXXXX"
                  className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-gray-700">Description *</label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Please describe your query in detail..."
                className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-gray-300 text-xs rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase rounded"
            >
              Submit Ticket
            </button>
          </div>
        </form>
      )}

      {/* Tickets List */}
      <div className="space-y-4">
        {tickets.map((t) => (
          <div key={t.id} className="p-4 bg-white border border-gray-200 rounded space-y-2 text-xs">
            <div className="flex justify-between items-start">
              <div>
                <span className="font-mono font-bold text-[#102C29]">{t.id}</span>
                <h4 className="font-serif font-bold text-sm text-gray-900">{t.subject}</h4>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                t.status === "RESOLVED" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
              }`}>
                {t.status}
              </span>
            </div>
            <p className="text-gray-600 italic bg-gray-50 p-2.5 rounded border border-gray-100">
              {t.lastMessage}
            </p>
            <div className="flex justify-between text-[11px] text-gray-400 pt-1">
              <span>Category: {t.category.replace(/_/g, " ")}</span>
              <span>Updated: {formatDate(t.createdAt)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
