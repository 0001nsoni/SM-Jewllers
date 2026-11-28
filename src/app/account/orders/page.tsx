"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { formatPrice, formatDate } from "@/lib/utils";
import { 
  Package, 
  ShieldCheck, 
  Download, 
  Truck, 
  ExternalLink, 
  AlertCircle, 
  RefreshCw,
  ShoppingBag,
  ArrowRight,
  Sparkles
} from "lucide-react";

export default function OrdersHistoryPage() {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (res.ok) {
        setOrders(data.orders || []);
      } else {
        setError(data.error || "Failed to load orders");
      }
    } catch {
      setError("Network error loading orders. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchOrders();
    } else if (status === "unauthenticated") {
      setLoading(false);
    }
  }, [status]);

  if (status === "unauthenticated") {
    return (
      <div className="text-center py-16 bg-white border border-[#C6A46C]/30 rounded-lg p-8 space-y-4 shadow-xs">
        <Package className="w-12 h-12 text-[#C6A46C] mx-auto" />
        <h2 className="font-serif text-2xl font-bold text-[#102C29]">Sign In to View Orders</h2>
        <p className="text-xs text-gray-500 max-w-sm mx-auto">
          Please log into your patron account to inspect order history, tax invoices, and official silver certificates.
        </p>
        <div className="pt-2">
          <Link
            href="/login?callbackUrl=/account/orders"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#102C29] text-[#F5F0E7] text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#1a4440]"
          >
            Sign In Now <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-gray-500 flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-6 h-6 animate-spin text-[#C6A46C]" />
        <span>Retrieving your patron order ledger...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#C6A46C]/30 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            My Orders & Invoices
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Track deliveries, download official GST tax invoices, and inspect 92.5 purity hallmark certificates.
          </p>
        </div>
        <button
          onClick={fetchOrders}
          className="text-xs font-semibold text-[#102C29] hover:text-[#C6A46C] flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Orders
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs rounded flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {orders.length === 0 ? (
        /* Empty State */
        <div className="text-center py-20 bg-white border border-[#C6A46C]/30 rounded-lg p-8 space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-full bg-[#F5F0E7] text-[#C6A46C] mx-auto flex items-center justify-center border border-[#C6A46C]/40">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#102C29]">
            Your jewellery journey starts here.
          </h2>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            You haven't placed any orders yet. Discover our handcrafted sterling silver pieces and royal bridal collections.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <Link
              href="/category/925-sterling-silver"
              className="px-5 py-2.5 bg-[#102C29] text-[#F5F0E7] text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#1a4440] transition"
            >
              Shop Sterling Silver
            </Link>
            <Link
              href="/shop"
              className="px-5 py-2.5 border border-[#C6A46C] text-[#102C29] text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#F5F0E7] transition"
            >
              Explore All Jewellery
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const hasSilver = order.items.some((i: any) => i.isSilverEligible);
            return (
              <div
                key={order.id}
                className="border border-[#C6A46C]/30 rounded-lg p-6 space-y-5 bg-white shadow-xs hover:border-[#C6A46C] transition"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-3 border-b border-gray-100 gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#102C29]">
                        Order #{order.orderNumber}
                      </span>
                      {order.paymentMethod === "COD" ? (
                        <span className="text-[10px] bg-amber-50 text-amber-800 font-mono font-bold px-2 py-0.5 rounded border border-amber-200">
                          COD
                        </span>
                      ) : (
                        <span className="text-[10px] bg-blue-50 text-blue-800 font-mono font-bold px-2 py-0.5 rounded border border-blue-200">
                          ONLINE PREPAID
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Placed on {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-serif font-bold text-[#102C29]">
                      {formatPrice(order.grandTotal)}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded border ${
                        order.status === "DELIVERED"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : order.status === "CANCELLED"
                          ? "bg-rose-50 text-rose-800 border-rose-200"
                          : "bg-[#F5F0E7] text-[#102C29] border-[#C6A46C]/40"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Items List */}
                <div className="divide-y divide-gray-100">
                  {order.items.map((item: any) => (
                    <div key={item.id} className="py-3 flex justify-between items-center text-xs gap-3">
                      <div className="flex items-center gap-3">
                        {item.productImage ? (
                          <div className="w-12 h-12 rounded bg-[#F5F0E7] shrink-0 overflow-hidden relative border border-[#C6A46C]/20">
                            <Image src={item.productImage} alt={item.productName} fill className="object-cover" />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded bg-[#F5F0E7] shrink-0 flex items-center justify-center border border-[#C6A46C]/20">
                            <ShoppingBag className="w-5 h-5 text-[#C6A46C]" />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-900">{item.productName}</p>
                          <p className="text-[11px] text-gray-500 font-mono">
                            Qty: {item.quantity} • Unit: {formatPrice(item.unitPrice)} • SKU: {item.productSku}
                          </p>
                          {item.isSilverEligible && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 font-bold mt-0.5">
                              <ShieldCheck className="w-3 h-3 text-[#C6A46C]" /> Certified 92.5 Purity Hallmark
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="font-serif font-bold text-gray-900 shrink-0">
                        {formatPrice(item.totalPrice)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Action Toolbar */}
                <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/account/orders/${order.id}`}
                      className="px-3.5 py-1.5 bg-[#102C29] text-[#F5F0E7] font-semibold rounded hover:bg-[#1a4440] transition flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#C6A46C]" /> View Order Details
                    </Link>

                    {order.invoice && (
                      <a
                        href={`/api/invoices/download/${order.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 border border-[#C6A46C] text-[#102C29] hover:bg-[#F5F0E7] font-semibold rounded flex items-center gap-1.5 transition"
                      >
                        <Download className="w-3.5 h-3.5 text-[#C6A46C]" /> Download Tax Invoice
                      </a>
                    )}

                    {order.awbNumber && (
                      <Link
                        href={`/track-order?tracking=${order.orderNumber}`}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded flex items-center gap-1.5 transition"
                      >
                        <Truck className="w-3.5 h-3.5 text-[#C6A46C]" /> Track Courier
                      </Link>
                    )}
                  </div>

                  {hasSilver && (
                    <Link
                      href="/account/certificates"
                      className="text-[11px] text-[#C6A46C] font-semibold hover:underline flex items-center gap-1"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" /> Purity Certificate Ready
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
