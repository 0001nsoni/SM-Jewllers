import React from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, Download, Truck, ArrowRight, Package } from "lucide-react";

interface SuccessPageProps {
  searchParams: {
    orderNumber?: string;
    method?: string;
  };
}

export default function OrderSuccessPage({ searchParams }: SuccessPageProps) {
  const orderNumber = searchParams.orderNumber || "SMJ-2026-CONFIRMED";
  const method = searchParams.method || "ONLINE";

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-8 animate-fade-in">
      <div className="w-16 h-16 rounded-full bg-[#102C29] text-[#C6A46C] border-2 border-[#C6A46C] flex items-center justify-center mx-auto shadow-lg">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <span className="text-xs uppercase font-mono font-bold text-[#C6A46C] tracking-widest">
          ORDER CONFIRMED & REGISTERED
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#102C29]">
          Thank You for Patronizing SM JEWELLERS
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
          Your order has been recorded into our atelier production queue. A confirmation email and tracking link have been dispatched.
        </p>
      </div>

      {/* Order Info Card */}
      <div className="bg-white border border-[#C6A46C]/40 rounded p-6 space-y-4 max-w-lg mx-auto shadow-sm text-left">
        <div className="flex justify-between items-center pb-3 border-b border-gray-100 text-xs">
          <span className="text-gray-500">Order Reference:</span>
          <span className="font-mono font-bold text-[#102C29] text-sm">{orderNumber}</span>
        </div>

        <div className="flex justify-between items-center pb-3 border-b border-gray-100 text-xs">
          <span className="text-gray-500">Payment Status:</span>
          <span className="font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
            {method === "COD" ? "Cash on Delivery (Pending Doorstep)" : "Paid via Razorpay"}
          </span>
        </div>

        <div className="flex justify-between items-center text-xs">
          <span className="text-gray-500">Logistics Partner:</span>
          <span className="font-medium text-gray-900 flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-[#C6A46C]" /> Ecom Express Pan-India
          </span>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <Link
          href={`/track-order?tracking=${orderNumber}`}
          className="w-full sm:w-auto px-6 py-3 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase tracking-wider rounded hover:bg-[#18423e] flex items-center justify-center gap-2"
        >
          <Truck className="w-4 h-4 text-[#C6A46C]" />
          <span>Track Order Status</span>
        </Link>

        <Link
          href="/account/orders"
          className="w-full sm:w-auto px-6 py-3 border border-[#102C29] text-[#102C29] text-xs font-serif font-bold uppercase tracking-wider rounded hover:bg-[#F5F0E7] flex items-center justify-center gap-2"
        >
          <Package className="w-4 h-4" />
          <span>View In Order History</span>
        </Link>
      </div>
    </div>
  );
}
