"use client";

import React, { useState, useEffect } from "react";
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
  Sparkles,
  User,
  X
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/utils";
import { useSession, signIn } from "next-auth/react";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { items, subtotal, discount, shippingCharge, grandTotal, couponCode, clearCart } = useCart();

  // Address and contact state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Rajasthan");
  const [postalCode, setPostalCode] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">("RAZORPAY");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Authentication barrier modal state
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Price change consent modal state
  const [priceChangeDetails, setPriceChangeDetails] = useState<any[] | null>(null);

  // Populate from session or local stored checkout state
  useEffect(() => {
    if (session?.user) {
      if (!fullName && session.user.name) setFullName(session.user.name);
      if (!email && session.user.email) setEmail(session.user.email);
    }

    // Restore any previously entered draft address from localStorage
    try {
      const saved = localStorage.getItem("smj_checkout_draft");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.fullName && !fullName) setFullName(parsed.fullName);
        if (parsed.phone && !phone) setPhone(parsed.phone);
        if (parsed.addressLine1 && !addressLine1) setAddressLine1(parsed.addressLine1);
        if (parsed.addressLine2 && !addressLine2) setAddressLine2(parsed.addressLine2);
        if (parsed.city && !city) setCity(parsed.city);
        if (parsed.state && !state) setState(parsed.state);
        if (parsed.postalCode && !postalCode) setPostalCode(parsed.postalCode);
      }
    } catch {}
  }, [session]);

  // Persist form inputs as user types to prevent loss on login redirect
  const saveDraftAddress = (updated: any) => {
    try {
      const draft = {
        fullName,
        email,
        phone,
        addressLine1,
        addressLine2,
        city,
        state,
        postalCode,
        ...updated,
      };
      localStorage.setItem("smj_checkout_draft", JSON.stringify(draft));
    } catch {}
  };

  const hasSilver = items.some((i) => i.isSilverEligible);

  const handlePlaceOrder = async (e?: React.FormEvent, acceptUpdatedPrices: boolean = false) => {
    if (e) e.preventDefault();
    if (items.length === 0) return;

    // 1. Unauthenticated Customer Barrier Check
    if (status !== "authenticated" || !session?.user) {
      saveDraftAddress({});
      setShowAuthModal(true);
      return;
    }

    setLoading(true);
    setError(null);
    setPriceChangeDetails(null);

    try {
      // Create order on backend
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          shippingAddress: {
            fullName: fullName || session.user.name || "Patron",
            email: email || session.user.email,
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
          acceptPriceUpdates: acceptUpdatedPrices,
        }),
      });

      const data = await res.json();

      // Check if silver prices changed during checkout
      if (res.status === 409 && data.priceChanged) {
        setPriceChangeDetails(data.updatedItems);
        setError(data.error);
        setLoading(false);
        return;
      }

      if (res.status === 401 && data.requireAuth) {
        setShowAuthModal(true);
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setError(data.error || "Failed to create order");
        setLoading(false);
        return;
      }

      // If COD, order is placed immediately
      if (paymentMethod === "COD") {
        clearCart();
        try { localStorage.removeItem("smj_checkout_draft"); } catch {}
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
        try { localStorage.removeItem("smj_checkout_draft"); } catch {}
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* AUTHENTICATION REQUIRED MODAL FOR UNAUTHENTICATED CUSTOMERS */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#C6A46C] rounded-lg max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#102C29] text-[#C6A46C] mx-auto flex items-center justify-center border border-[#C6A46C]/40">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#102C29]">
                Sign in to complete your order
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Your cart is saved. Sign in or create an account to continue securely with your purchase and receive your verified 925 silver certificate.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <Link
                href="/login?callbackUrl=/checkout"
                className="w-full py-2.5 bg-[#102C29] text-[#F5F0E7] text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#1a4440] transition flex items-center justify-center gap-2"
              >
                Sign In to Existing Account <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                href="/register?callbackUrl=/checkout"
                className="w-full py-2.5 border border-[#C6A46C] text-[#102C29] text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#F5F0E7] transition flex items-center justify-center gap-2"
              >
                Create New Account
              </Link>

              {/* Continue with Google */}
              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl: "/checkout" })}
                className="w-full py-2.5 border border-gray-300 rounded text-xs font-semibold text-gray-700 hover:bg-gray-50 transition flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                Continue with Google
              </button>
            </div>

            <div className="text-center pt-2">
              <Link href="/cart" className="text-xs text-gray-500 hover:text-gray-900 underline">
                Back to Cart
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* PRICE CHANGE ALERT MODAL */}
      {priceChangeDetails && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#C6A46C] rounded-lg max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-amber-700 font-serif font-bold text-lg">
              <Sparkles className="w-5 h-5 text-[#C6A46C]" />
              Live Bullion Price Update
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Silver bullion market rates updated since you added these items to your bag. Please review the updated prices:
            </p>
            <div className="divide-y divide-gray-100 text-xs border rounded p-2 bg-gray-50">
              {priceChangeDetails.map((it, idx) => (
                <div key={idx} className="py-1.5 flex justify-between">
                  <span className="font-medium text-gray-800">{it.productName}</span>
                  <span>
                    <span className="line-through text-gray-400 mr-2">{formatPrice(it.cartPrice)}</span>
                    <span className="font-bold text-[#102C29]">{formatPrice(it.currentPrice)}</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => handlePlaceOrder(undefined, true)}
                className="flex-1 py-2 bg-[#102C29] text-white text-xs font-semibold rounded hover:bg-[#1a4440]"
              >
                Accept & Proceed
              </button>
              <button
                type="button"
                onClick={() => setPriceChangeDetails(null)}
                className="px-4 py-2 border rounded text-xs font-semibold text-gray-700"
              >
                Review Bag
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="border-b border-[#C6A46C]/30 pb-4 mb-8">
        <h1 className="font-serif text-3xl font-bold text-[#102C29]">
          Bespoke Checkout
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Complimentary insured transit & authentic SM Jewellers purity certification
        </p>
      </div>

      {error && !priceChangeDetails && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 text-xs rounded flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Form Column */}
        <div className="lg:col-span-7 space-y-8">
          <form onSubmit={handlePlaceOrder} id="checkout-form" className="space-y-8">
            {/* Authenticated Patron Badge */}
            <div className="bg-[#F5F0E7]/60 border border-[#C6A46C]/30 rounded p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#102C29] text-[#C6A46C] flex items-center justify-center font-bold text-xs">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#102C29]">
                    {session?.user ? `Ordering as ${session.user.name || session.user.email}` : "Ordering as Guest / Patron"}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {session?.user ? session.user.email : "Sign in to save this order to your permanent patron vault"}
                  </p>
                </div>
              </div>
              {!session?.user && (
                <button
                  type="button"
                  onClick={() => setShowAuthModal(true)}
                  className="text-xs font-bold text-[#C6A46C] underline hover:text-[#102C29]"
                >
                  Sign In
                </button>
              )}
            </div>

            {/* Delivery Details */}
            <section className="bg-white border border-gray-200 rounded p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                <Truck className="w-4 h-4 text-[#C6A46C]" />
                <h2 className="font-serif text-base font-bold text-[#102C29]">
                  1. Insured Delivery Address
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => { setFullName(e.target.value); saveDraftAddress({ fullName: e.target.value }); }}
                    placeholder="Recipient's Name"
                    className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:border-[#C6A46C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Mobile Number (India)</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value); saveDraftAddress({ phone: e.target.value }); }}
                    placeholder="+91 98765 43210"
                    className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:border-[#C6A46C] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Email for Delivery Updates & Invoices</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); saveDraftAddress({ email: e.target.value }); }}
                  placeholder="patron@domain.com"
                  className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:border-[#C6A46C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Address Line 1</label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => { setAddressLine1(e.target.value); saveDraftAddress({ addressLine1: e.target.value }); }}
                  placeholder="House/Flat number, Building, Street"
                  className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:border-[#C6A46C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Address Line 2 (Optional)</label>
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => { setAddressLine2(e.target.value); saveDraftAddress({ addressLine2: e.target.value }); }}
                  placeholder="Landmark, Area"
                  className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:border-[#C6A46C] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => { setCity(e.target.value); saveDraftAddress({ city: e.target.value }); }}
                    placeholder="Jaipur / Bengaluru"
                    className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:border-[#C6A46C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => { setState(e.target.value); saveDraftAddress({ state: e.target.value }); }}
                    placeholder="Rajasthan"
                    className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:border-[#C6A46C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">PIN Code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={postalCode}
                    onChange={(e) => { setPostalCode(e.target.value); saveDraftAddress({ postalCode: e.target.value }); }}
                    placeholder="302003"
                    className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:border-[#C6A46C] focus:outline-none font-mono"
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="bg-white border border-gray-200 rounded p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                <CreditCard className="w-4 h-4 text-[#C6A46C]" />
                <h2 className="font-serif text-base font-bold text-[#102C29]">
                  2. Select Payment Atelier
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label
                  onClick={() => setPaymentMethod("RAZORPAY")}
                  className={`border rounded p-4 cursor-pointer flex flex-col justify-between space-y-3 transition ${
                    paymentMethod === "RAZORPAY"
                      ? "border-[#102C29] bg-[#F5F0E7]/40 ring-1 ring-[#102C29]"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#102C29] flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#C6A46C]" /> Instant Online Payment
                    </span>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "RAZORPAY"}
                      onChange={() => setPaymentMethod("RAZORPAY")}
                    />
                  </div>
                  <p className="text-[11px] text-gray-500">
                    UPI (Google Pay, PhonePe, Paytm), Credit/Debit Cards & Net Banking.
                  </p>
                </label>

                <label
                  onClick={() => setPaymentMethod("COD")}
                  className={`border rounded p-4 cursor-pointer flex flex-col justify-between space-y-3 transition ${
                    paymentMethod === "COD"
                      ? "border-[#102C29] bg-[#F5F0E7]/40 ring-1 ring-[#102C29]"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#102C29] flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-[#C6A46C]" /> Cash on Delivery (COD)
                    </span>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                    />
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Pay securely in cash or mobile UPI upon physical courier delivery.
                  </p>
                </label>
              </div>
            </section>
          </form>
        </div>

        {/* Right Summary Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#C6A46C]/30 rounded p-6 space-y-6 shadow-sm sticky top-24">
            <h3 className="font-serif text-lg font-bold text-[#102C29] border-b border-gray-100 pb-3">
              Order Summary ({items.length} items)
            </h3>

            {/* Line items thumbnail review */}
            <div className="divide-y divide-gray-100 max-h-60 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 truncate">
                    {item.image && (
                      <div className="w-10 h-10 rounded bg-[#F5F0E7] shrink-0 overflow-hidden relative border border-[#C6A46C]/20">
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                      </div>
                    )}
                    <div className="truncate">
                      <p className="font-semibold text-gray-900 truncate">{item.name}</p>
                      <p className="text-[10px] text-gray-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-serif font-bold text-gray-900 shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="space-y-2 text-xs border-t border-gray-100 pt-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">{formatPrice(subtotal)}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Privilege Discount ({couponCode})</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}

              <div className="flex justify-between text-gray-600">
                <span>Insured Transit</span>
                <span className="font-semibold text-gray-900">
                  {shippingCharge === 0 ? "FREE" : formatPrice(shippingCharge)}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Applicable Jewellery GST (3%)</span>
                <span className="text-[11px] text-gray-400">Included in prices</span>
              </div>

              <div className="flex justify-between text-base font-serif font-bold text-[#102C29] pt-3 border-t border-gray-200">
                <span>Total Payable</span>
                <span className="text-[#C6A46C]">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            {hasSilver && (
              <div className="p-3 bg-[#102C29] text-[#F5F0E7] rounded text-xs flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#C6A46C] shrink-0" />
                <span className="text-[11px] leading-tight">
                  Your order contains verified 92.5 Sterling Silver. An official cryptographic purity certificate will be generated.
                </span>
              </div>
            )}

            <button
              form="checkout-form"
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#102C29] text-[#F5F0E7] text-xs font-semibold tracking-widest uppercase rounded hover:bg-[#1a4440] transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs"
            >
              {loading ? "Securing Your Order..." : `Place Order • ${formatPrice(grandTotal)}`}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center">
              <p className="text-[10px] text-gray-400 flex items-center justify-center gap-1">
                <Lock className="w-3 h-3 text-[#C6A46C]" /> 256-bit SSL encrypted checkout
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
