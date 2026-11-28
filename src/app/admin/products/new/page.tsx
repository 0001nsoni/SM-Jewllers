"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Plus, ArrowLeft, Sparkles, Calculator } from "lucide-react";
import Link from "next/link";
import { CloudinaryImageUploader, UploadedImageItem } from "@/components/admin/CloudinaryImageUploader";

export default function AddProductPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    basePrice: "",
    mrp: "",
    isSilverEligible: false,
    silverPurity: "92.5% Sterling Silver",
    metalWeightGrams: "",
    material: "925 Sterling Silver",
    dimensions: "",
    sku: "",
    barcode: "",
    stockQuantity: "25",
    description: "",
    // Pricing engine parameters
    pricingMode: "AUTOMATIC",
    makingChargeType: "PER_GRAM",
    makingChargeValue: "45.0",
    wastagePercent: "0.0",
    gstRate: "3.0",
    hsnCode: "71131120",
  });

  const [uploadedImages, setUploadedImages] = useState<UploadedImageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const autoSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    setForm({ ...form, name: val, slug: autoSlug });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadedImages.length === 0) {
      setError("Please upload at least one product image");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          images: uploadedImages,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        router.push("/admin/products");
        router.refresh();
      } else {
        setError(data.error || "Failed to create product");
      }
    } catch {
      setLoading(false);
      setError("Network error creating product");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 border-b border-gray-200 pb-4">
        <Link href="/admin/products" className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            Add New Jewellery Creation
          </h1>
          <p className="text-xs text-gray-500">
            Cloudinary media management, stock levels, and dynamic silver pricing engine configuration
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-700 text-xs rounded border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded border border-gray-200 shadow-xs space-y-6 text-xs">

        {/* CLOUDINARY PRODUCT IMAGE UPLOADER */}
        <div className="space-y-2 border-b border-gray-100 pb-6">
          <label className="font-bold uppercase tracking-wider text-gray-800">
            Product Images & Cloudinary Storage *
          </label>
          <CloudinaryImageUploader
            isSilver={form.isSilverEligible}
            categorySlug={form.slug || "jewellery"}
            initialImages={uploadedImages}
            onChange={setUploadedImages}
          />
        </div>

        {/* Core Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="font-bold uppercase tracking-wider text-gray-700">Creation Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={handleNameChange}
              placeholder="e.g. Royal Solitaire 925 Sterling Silver Ring"
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded"
            />
          </div>

          <div>
            <label className="font-bold uppercase tracking-wider text-gray-700">URL Slug *</label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded font-mono"
            />
          </div>

          <div>
            <label className="font-bold uppercase tracking-wider text-gray-700">SKU (Stock Keeping Unit) *</label>
            <input
              type="text"
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="e.g. SMJ-SIL-RNG-099"
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded font-mono"
            />
          </div>

          <div>
            <label className="font-bold uppercase tracking-wider text-gray-700">Selling Price (₹ INR) *</label>
            <input
              type="number"
              required
              value={form.basePrice}
              onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
              placeholder="2999"
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded font-bold text-[#102C29]"
            />
          </div>

          <div>
            <label className="font-bold uppercase tracking-wider text-gray-700">MRP (₹ INR) *</label>
            <input
              type="number"
              required
              value={form.mrp}
              onChange={(e) => setForm({ ...form, mrp: e.target.value })}
              placeholder="4999"
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded"
            />
          </div>

          <div>
            <label className="font-bold uppercase tracking-wider text-gray-700">Initial Stock Quantity *</label>
            <input
              type="number"
              required
              value={form.stockQuantity}
              onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded font-bold"
            />
          </div>

          <div>
            <label className="font-bold uppercase tracking-wider text-gray-700">Material Composition *</label>
            <input
              type="text"
              required
              value={form.material}
              onChange={(e) => setForm({ ...form, material: e.target.value })}
              placeholder="e.g. 925 Sterling Silver, Cubic Zirconia"
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded"
            />
          </div>
        </div>

        {/* 925 SILVER PURITY CERTIFICATION & PRICING ENGINE MODULE */}
        <div className="p-5 bg-[#F5F0E7]/60 rounded border-2 border-[#C6A46C]/50 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#C6A46C]" />
              <h3 className="font-serif font-bold text-sm text-[#102C29]">
                92.5 Sterling Silver Certificate & Dynamic Pricing
              </h3>
            </div>
            <label className="flex items-center gap-2 cursor-pointer font-bold text-[#102C29]">
              <input
                type="checkbox"
                checked={form.isSilverEligible}
                onChange={(e) => {
                  const isChecked = e.target.checked;
                  setForm({
                    ...form,
                    isSilverEligible: isChecked,
                    pricingMode: isChecked ? "AUTOMATIC" : "MANUAL",
                    hsnCode: isChecked ? "71131120" : "71171990",
                  });
                }}
                className="w-4 h-4 text-[#102C29] rounded"
              />
              <span>Eligible for SM Jewellers Purity Certificate</span>
            </label>
          </div>

          {form.isSilverEligible && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#C6A46C]/30 animate-fade-in">
              <div>
                <label className="font-semibold text-gray-700">Silver Purity Hallmark *</label>
                <input
                  type="text"
                  value={form.silverPurity}
                  onChange={(e) => setForm({ ...form, silverPurity: e.target.value })}
                  placeholder="92.5% Sterling Silver"
                  className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Net Precious Metal Weight (Grams) *</label>
                <input
                  type="number"
                  step="0.01"
                  required={form.isSilverEligible}
                  value={form.metalWeightGrams}
                  onChange={(e) => setForm({ ...form, metalWeightGrams: e.target.value })}
                  placeholder="e.g. 8.4"
                  className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded font-bold"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Pricing Mode</label>
                <select
                  value={form.pricingMode}
                  onChange={(e) => setForm({ ...form, pricingMode: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded"
                >
                  <option value="AUTOMATIC">AUTOMATIC (Auto-adjusts with Jaipur Silver Rate)</option>
                  <option value="MANUAL">MANUAL (Admin sets price)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-gray-700">Making Charge Method</label>
                <select
                  value={form.makingChargeType}
                  onChange={(e) => setForm({ ...form, makingChargeType: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded"
                >
                  <option value="PER_GRAM">Amount Per Gram (₹/g)</option>
                  <option value="PERCENTAGE">Percentage of Silver Value (%)</option>
                  <option value="FIXED">Fixed Amount Per Piece (₹)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-gray-700">Making Charge Value *</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.makingChargeValue}
                  onChange={(e) => setForm({ ...form, makingChargeValue: e.target.value })}
                  placeholder="45"
                  className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Wastage Percentage (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.wastagePercent}
                  onChange={(e) => setForm({ ...form, wastagePercent: e.target.value })}
                  placeholder="0.0"
                  className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">HSN Code *</label>
                <input
                  type="text"
                  value={form.hsnCode}
                  onChange={(e) => setForm({ ...form, hsnCode: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Applicable GST Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.gstRate}
                  onChange={(e) => setForm({ ...form, gstRate: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded font-mono"
                />
              </div>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label className="font-bold uppercase tracking-wider text-gray-700">Full Description *</label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the craftsmanship, plating, motif, and styling recommendations..."
            className="w-full px-3 py-2 border border-gray-300 rounded"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <Link
            href="/admin/products"
            className="px-5 py-2.5 border border-gray-300 rounded font-semibold text-gray-700"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-[#102C29] text-[#F5F0E7] font-serif font-bold uppercase rounded hover:bg-[#18423e] transition-colors disabled:opacity-50"
          >
            {loading ? "Publishing Creation..." : "Save & Publish Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
