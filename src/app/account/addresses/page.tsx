"use client";

import React, { useState } from "react";
import { MapPin, Plus, Trash2, CheckCircle2 } from "lucide-react";

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([
    {
      id: "addr-1",
      fullName: "Priya Sharma",
      phone: "+91 98111 22334",
      addressLine1: "A-402, Royal Palms Residency",
      addressLine2: "Off MG Road, Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      postalCode: "560038",
      country: "India",
      isDefault: true,
    },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.phone || !form.addressLine1 || !form.city || !form.postalCode) {
      return;
    }
    const newAddr = {
      id: `addr-${Date.now()}`,
      ...form,
      country: "India",
      isDefault: addresses.length === 0,
    };
    setAddresses([...addresses, newAddr]);
    setForm({
      fullName: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      postalCode: "",
    });
    setShowAddForm(false);
  };

  const handleDelete = (id: string) => {
    setAddresses(addresses.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#C6A46C]/30 pb-4 flex justify-between items-center">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            My Shipping Addresses
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Manage your saved delivery destinations for quick checkout
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase rounded flex items-center gap-1.5 hover:bg-[#18423e]"
        >
          <Plus className="w-3.5 h-3.5" /> Add Address
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddAddress} className="p-6 bg-gray-50 rounded border border-gray-200 space-y-4 animate-fade-in">
          <h3 className="font-serif font-bold text-sm text-[#102C29]">New Address Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-semibold text-gray-700">Full Name *</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-700">Phone Number *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-semibold text-gray-700">Address Line 1 (Flat/House No, Building) *</label>
              <input
                type="text"
                required
                value={form.addressLine1}
                onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
                className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-semibold text-gray-700">Address Line 2 (Street, Area, Landmark)</label>
              <input
                type="text"
                value={form.addressLine2}
                onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
                className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-700">City *</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-700">State *</label>
              <input
                type="text"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-700">Pincode *</label>
              <input
                type="text"
                required
                maxLength={6}
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-gray-300 text-xs rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase rounded"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.map((a) => (
          <div key={a.id} className="p-4 border border-gray-200 rounded relative space-y-1 text-xs text-gray-700">
            {a.isDefault && (
              <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200 inline-block mb-1">
                Default Shipping
              </span>
            )}
            <p className="font-bold text-gray-900">{a.fullName}</p>
            <p>{a.addressLine1}</p>
            {a.addressLine2 && <p>{a.addressLine2}</p>}
            <p>{a.city}, {a.state} - {a.postalCode}</p>
            <p className="text-gray-500">Phone: {a.phone}</p>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => handleDelete(a.id)}
                className="text-red-500 hover:text-red-700 text-[11px] flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
