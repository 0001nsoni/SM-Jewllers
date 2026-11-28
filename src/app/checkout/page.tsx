"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { 
  ShieldCheck, 
  CreditCard, 
  Banknote, 
  Truck, 
  Lock, 
  ArrowRight, 
  AlertCircle,
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/utils";
import { useSession } from "next-auth/react";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, subtotal, discount, shippingCharge, grandTotal, couponCode, clearCart } = useCart();

  const [fullName, setFullName] = useState(session?.user?.name || "");
  const [email, setEmail] = useState(session?.user?.email || "");
  const [phone, setPhone] = useState("+91 98111 22334");
  const [addressLine1, setAddressLine1] = useState("A-402, Royal Palms Residency");
  const [addressLine2, setAddressLine2] = useState("Off MG Road, Indiranagar");
  const [city, setCity] = useState("Bengaluru");
  const [state, setState] = useState("Karnataka");
  const [postalCode, setPostalCode] = useState("560038");

  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">("RAZORPAY");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasSilver = items.some((i) => i.isSilverEligible);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      // 1. Create order on backend
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          shippingAddress: {
            fullName,
            email,
            phone,
            addressLine1,
            addressLine2,
            city,
            state,
            postalCode,
            country: "India",
          },
          paymentMethod,
          couponCode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create order");
        setLoading(false);
        return;
      }

      // If COD, order is placed immediately
      if (paymentMethod === "COD") {
        clearCart();
        router.push(`/checkout/success?orderNumber=${data.orderNumber}&method=COD`);
        return;
      }

      // If RAZORPAY:
      // Verify payment with server
      const verifyRes = await fetch("/api/orders/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: data.orderId,
          razorpay_order_id: data.razorpayOrderId,
          razorpay_payment_id: `pay_${Date.now()}`,
          razorpay_signature: "mock_test_signature",
        }),
      });

      const verifyData = await verifyRes.json();
      setLoading(false);

      if (verifyRes.ok) {
        clearCart();
        router.push(`/checkout/success?orderNumber=${data.orderNumber}&method=RAZORPAY`);
      } else {
        setError(verifyData.error || "Payment verification failed");
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || "An unexpected error occurred during checkout");
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#102C29]">Your bag is currently empty</h2>
        <Link href="/shop" className="text-xs text-[#C6A46C] underline font-semibold">
          Return to catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#C6A46C]/30 pb-4">
        <h1 className="font-serif text-3xl font-bold text-[#102C29]">
          Secure Checkout
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          256-bit SSL encrypted transaction with Pan-India insured delivery
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        
        {/* Left 2 Cols: Shipping & Payment Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Shipping Address */}
          <div className="bg-white border border-[#C6A46C]/30 rounded p-6 sm:p-8 space-y-5 shadow-xs">
            <h3 className="font-serif text-lg font-bold text-[#102C29] flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#C6A46C]" /> Shipping & Delivery Address
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 bg-gray-50 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-[#C6A46C]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-700">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 bg-gray-50 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-[#C6A46C]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-700">Phone Number (For Courier OTP & Tracking) *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 bg-gray-50 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-[#C6A46C]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-700">Address Line 1 (Flat/House No, Building) *</label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 bg-gray-50 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-[#C6A46C]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-700">Address Line 2 (Area, Landmark)</label>
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 bg-gray-50 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-[#C6A46C]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-700">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 bg-gray-50 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-[#C6A46C]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-700">State *</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 bg-gray-50 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-[#C6A46C]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-700">PIN Code *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 bg-gray-50 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-[#C6A46C]"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="bg-white border border-[#C6A46C]/30 rounded p-6 sm:p-8 space-y-4 shadow-xs">
            <h3 className="font-serif text-lg font-bold text-[#102C29] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#C6A46C]" /> Select Payment Method
            </h3>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-3 p-4 rounded border cursor-pointer transition-all ${
                  paymentMethod === "RAZORPAY"
                    ? "border-[#102C29] bg-[#F5F0E7]/40 ring-1 ring-[#C6A46C]"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "RAZORPAY"}
                  onChange={() => setPaymentMethod("RAZORPAY")}
                  className="mt-1 text-[#102C29] focus:ring-[#C6A46C]"
                />
                <div className="space-y-1">
                  <span className="font-bold text-xs text-[#102C29] flex items-center gap-2">
                    <span>Razorpay Online Gateway (UPI, Cards, NetBanking, Wallets)</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.2 rounded">Recommended</span>
                  </span>
                  <p className="text-[11px] text-gray-500">
                    Pay securely using Google Pay, PhonePe, Paytm, Credit/Debit cards, or Net Banking with instant payment confirmation.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded border cursor-pointer transition-all ${
                  paymentMethod === "COD"
                    ? "border-[#102C29] bg-[#F5F0E7]/40 ring-1 ring-[#C6A46C]"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                  className="mt-1 text-[#102C29] focus:ring-[#C6A46C]"
                />
                <div className="space-y-1">
                  <span className="font-bold text-xs text-[#102C29]">
                    Cash on Delivery (COD)
                  </span>
                  <p className="text-[11px] text-gray-500">
                    Pay in cash or UPI to the courier delivery associate at your doorstep upon receiving your parcel.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Summary & Place Order Button */}
        <div className="space-y-6">
          <div className="bg-white border border-[#C6A46C]/30 rounded p-6 space-y-5 shadow-xs">
            <h3 className="font-serif text-lg font-bold text-[#102C29] border-b border-gray-100 pb-3">
              Order Details
            </h3>

            {hasSilver && (
              <div className="p-3 bg-[#102C29] text-[#F5F0E7] rounded text-xs space-y-1">
                <p className="font-bold text-[#C6A46C] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> 925 Hallmark Certificate Included
                </p>
                <p className="text-[11px] text-[#BFC3C5]">
                  Official tamper-proof purity certificate will be issued under your name.
                </p>
              </div>
            )}

            {/* Items snippet */}
            <div className="divide-y divide-gray-100 max-h-56 overflow-y-auto">
              {items.map((i) => (
                <div key={i.id} className="py-2 flex justify-between items-center text-xs">
                  <div className="pr-2">
                    <p className="font-semibold text-gray-900 line-clamp-1">{i.name}</p>
                    <p className="text-[11px] text-gray-500">Qty: {i.quantity}</p>
                  </div>
                  <span className="font-medium text-gray-800">{formatPrice(i.price * i.quantity)}</span>
                </div>
              ))}
            </div>

            {/* Cost breakdown */}
            <div className="space-y-2 text-xs text-gray-600 border-t border-gray-100 pt-3">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Coupon Discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Insured Shipping</span>
                <span>{shippingCharge === 0 ? <strong className="text-emerald-700">FREE</strong> : formatPrice(shippingCharge)}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated 3% GST</span>
                <span>{formatPrice(Math.round(grandTotal * 0.03 * 100) / 100)}</span>
              </div>
              <div className="border-t border-gray-200 pt-3 flex justify-between text-base font-serif font-bold text-[#102C29]">
                <span>Total Payable</span>
                <span>{formatPrice(grandTotal)}</span>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#C6A46C] text-[#102C29] font-serif font-bold text-xs uppercase tracking-wider rounded hover:bg-[#d4b884] shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{loading ? "Securing Order..." : `Confirm Order • ${formatPrice(grandTotal)}`}</span>
            </button>

            <p className="text-[10px] text-gray-400 text-center leading-tight">
              By confirming your order, you accept the SM Jewellers Sales Terms, 7-Day Return Policy, and Purity Certification Terms.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
