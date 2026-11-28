"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  ShoppingBag, 
  Trash2, 
  ShieldCheck, 
  ArrowRight, 
  Tag, 
  Truck, 
  AlertCircle,
  Check
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { 
    items, 
    removeItem, 
    updateQuantity, 
    totalItems, 
    subtotal, 
    discount, 
    shippingCharge, 
    grandTotal,
    couponCode,
    applyCoupon,
    removeCoupon
  } = useCart();

  const [inputCoupon, setInputCoupon] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;
    setIsApplying(true);
    setCouponMsg(null);
    const res = await applyCoupon(inputCoupon);
    setIsApplying(false);
    if (res.success) {
      setCouponMsg({ text: res.message, isError: false });
      setInputCoupon("");
    } else {
      setCouponMsg({ text: res.message, isError: true });
    }
  };

  const hasSilverItems = items.some((i) => i.isSilverEligible);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#C6A46C]/30 pb-4">
        <h1 className="font-serif text-3xl font-bold text-[#102C29]">
          Shopping Bag
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          {totalItems} {totalItems === 1 ? "creation" : "creations"} in your luxury order
        </p>
      </div>

      {items.length === 0 ? (
        <div className="py-20 text-center bg-white border border-[#C6A46C]/20 rounded p-8 space-y-4">
          <ShoppingBag className="w-12 h-12 text-[#C6A46C] mx-auto opacity-60" />
          <h3 className="font-serif text-xl font-bold text-[#102C29]">
            Your Bag is Empty
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Discover hallmarked 92.5 Sterling Silver jewellery and handcrafted bridal necklaces to add to your bag.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase tracking-wider rounded"
          >
            <span>Start Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Left: Items list */}
          <div className="lg:col-span-2 space-y-4">
            {hasSilverItems && (
              <div className="bg-[#102C29] text-[#F5F0E7] p-3.5 rounded border border-[#C6A46C]/40 text-xs flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#C6A46C] shrink-0" />
                <span>
                  Your order contains <strong>Certified 92.5 Sterling Silver</strong> pieces. Official SM Jewellers purity hallmark certificates will be generated with your invoice.
                </span>
              </div>
            )}

            <div className="bg-white border border-[#C6A46C]/25 rounded divide-y divide-gray-100">
              {items.map((item) => (
                <div key={item.id} className="p-4 sm:p-6 flex gap-4 sm:gap-6 items-center">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded bg-gray-50 overflow-hidden shrink-0 border border-gray-200">
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-serif text-sm font-bold text-[#102C29]">
                          {item.name}
                        </h4>
                        <p className="text-[11px] text-gray-500 font-mono">SKU: {item.sku}</p>
                      </div>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-gray-400 hover:text-red-500 p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {item.isSilverEligible && (
                      <span className="inline-flex items-center gap-1 text-[10px] bg-[#102C29]/10 text-[#102C29] font-bold px-2 py-0.5 rounded">
                        <ShieldCheck className="w-3 h-3 text-[#C6A46C]" /> 92.5 Silver Purity Certificate
                      </span>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center border border-gray-300 rounded text-xs">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="px-2.5 py-1 text-gray-600 hover:bg-gray-100"
                        >
                          -
                        </button>
                        <span className="px-3 py-1 font-bold text-[#102C29]">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="px-2.5 py-1 text-gray-600 hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="font-serif text-sm sm:text-base font-bold text-[#102C29]">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                        {item.mrp > item.price && (
                          <p className="text-[11px] text-gray-400 line-through">
                            {formatPrice(item.mrp * item.quantity)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center text-xs text-gray-500 pt-2">
              <Link href="/shop" className="text-[#102C29] font-semibold hover:underline">
                ← Continue Browsing Jewellery
              </Link>
            </div>
          </div>

          {/* Right: Order Summary & Coupon */}
          <div className="space-y-6">
            <div className="bg-white border border-[#C6A46C]/30 rounded p-6 space-y-5 shadow-sm">
              <h3 className="font-serif text-lg font-bold text-[#102C29] border-b border-gray-100 pb-3">
                Order Summary
              </h3>

              {/* Coupon Form */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#102C29] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#C6A46C]" /> Apply Privilege Coupon
                </label>
                {couponCode ? (
                  <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-300 rounded text-xs">
                    <span className="font-bold text-emerald-800 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Coupon &ldquo;{couponCode}&rdquo; Applied (-{formatPrice(discount)})
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-red-600 hover:underline text-[11px] font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. WELCOME, SILVER500"
                      value={inputCoupon}
                      onChange={(e) => setInputCoupon(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded text-xs uppercase focus:outline-none focus:ring-1 focus:ring-[#C6A46C]"
                    />
                    <button
                      type="submit"
                      disabled={isApplying}
                      className="px-4 py-2 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold tracking-wider rounded uppercase hover:bg-[#18423e] disabled:opacity-50"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponMsg && (
                  <p className={`text-[11px] font-medium ${couponMsg.isError ? "text-red-600" : "text-emerald-700"}`}>
                    {couponMsg.text}
                  </p>
                )}
              </div>

              {/* Breakdown */}
              <div className="space-y-2.5 text-xs text-gray-600 border-t border-gray-100 pt-4">
                <div className="flex justify-between">
                  <span>Bag Subtotal</span>
                  <span className="font-semibold text-gray-900">{formatPrice(subtotal)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Privilege Discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Insured Express Shipping</span>
                  <span>{shippingCharge === 0 ? <strong className="text-emerald-700">FREE</strong> : formatPrice(shippingCharge)}</span>
                </div>

                {subtotal < 1999 && (
                  <p className="text-[11px] text-amber-700 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Add {formatPrice(1999 - subtotal)} more for complimentary free shipping!
                  </p>
                )}

                <div className="border-t border-gray-200 pt-3 flex justify-between text-sm sm:text-base font-bold text-[#102C29]">
                  <span className="font-serif">Grand Total</span>
                  <span className="font-serif">{formatPrice(grandTotal)}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <Link
                href="/checkout"
                className="w-full py-3.5 px-6 bg-[#C6A46C] text-[#102C29] hover:bg-[#d4b884] rounded font-serif font-bold text-xs uppercase tracking-wider text-center block transition-all shadow hover:shadow-md"
              >
                Proceed to Checkout
              </Link>

              <div className="pt-2 text-[11px] text-gray-500 text-center flex items-center justify-center gap-2">
                <Truck className="w-3.5 h-3.5 text-[#C6A46C]" />
                <span>Pan-India Ecom Express Insured Delivery</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
