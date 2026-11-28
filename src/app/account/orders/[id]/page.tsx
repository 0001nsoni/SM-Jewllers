"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { formatPrice, formatDate } from "@/lib/utils";
import {
  ArrowLeft,
  Package,
  ShieldCheck,
  Download,
  Truck,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  CornerDownLeft,
  Phone,
  Mail,
  MapPin,
  ShoppingBag
} from "lucide-react";

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const orderId = params?.id as string;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Modal states for Cancel and Return
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchOrderDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      const data = await res.json();
      if (res.ok) {
        setOrder(data.order);
      } else {
        setError(data.error || "Failed to load order details");
      }
    } catch {
      setError("Network error fetching order record");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated" && orderId) {
      fetchOrderDetails();
    } else if (status === "unauthenticated") {
      setLoading(false);
    }
  }, [status, orderId]);

  const handleCancelOrder = async () => {
    setActionLoading(true);
    setActionMessage(null);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CANCEL",
          reason: cancelReason,
        }),
      });
      const data = await res.json();
      setActionLoading(false);
      setShowCancelModal(false);

      if (res.ok) {
        setActionMessage({ type: "success", text: data.message });
        await fetchOrderDetails();
      } else {
        setActionMessage({ type: "error", text: data.error || "Cancellation failed" });
      }
    } catch {
      setActionLoading(false);
      setActionMessage({ type: "error", text: "Network error during cancellation request" });
    }
  };

  if (status === "unauthenticated") {
    return (
      <div className="text-center py-16 bg-white border border-[#C6A46C]/30 rounded-lg p-8 space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#102C29]">Authentication Required</h2>
        <p className="text-xs text-gray-500">Please sign in to inspect this order's vault record.</p>
        <Link
          href={`/login?callbackUrl=/account/orders/${orderId}`}
          className="inline-block px-6 py-2.5 bg-[#102C29] text-white text-xs font-semibold uppercase rounded"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-gray-500 flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-6 h-6 animate-spin text-[#C6A46C]" />
        <span>Loading order details...</span>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="p-8 bg-red-50 border border-red-200 text-red-800 text-xs rounded space-y-3">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span className="font-bold">{error || "Order not found"}</span>
        </div>
        <Link href="/account/orders" className="text-xs text-[#102C29] underline font-semibold flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Return to My Orders
        </Link>
      </div>
    );
  }

  const shipping = JSON.parse(order.shippingAddressJson || "{}");
  const cancellable = ["PENDING", "PAYMENT_CONFIRMED", "PROCESSING"].includes(order.status);

  // Status timeline steps
  const steps = [
    { label: "Order Placed", done: true },
    { label: "Payment Confirmed", done: order.paymentStatus === "PAID" || order.status === "PAYMENT_CONFIRMED" || order.paymentMethod === "COD" },
    { label: "Processing & QC", done: ["PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"].includes(order.status) },
    { label: "Shipped & In Transit", done: ["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"].includes(order.status) },
    { label: "Delivered", done: order.status === "DELIVERED" },
  ];

  return (
    <div className="space-y-6">
      {/* Cancellation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#C6A46C] rounded-lg max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-serif text-lg font-bold text-[#102C29]">Cancel Order #{order.orderNumber}</h3>
            <p className="text-xs text-gray-600">
              Are you sure you wish to cancel this order? Any reserved inventory will be restored immediately.
            </p>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Reason for Cancellation</label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Changed delivery address / Ordered alternative piece"
                className="w-full text-xs p-2.5 border rounded focus:outline-none focus:border-[#C6A46C]"
                rows={3}
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleCancelOrder}
                disabled={actionLoading}
                className="flex-1 py-2 bg-rose-800 text-white text-xs font-semibold rounded hover:bg-rose-900 transition disabled:opacity-50"
              >
                {actionLoading ? "Processing..." : "Confirm Cancellation"}
              </button>
              <button
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 border rounded text-xs font-semibold text-gray-700"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between pb-4 border-b border-[#C6A46C]/30">
        <Link href="/account/orders" className="text-xs text-gray-500 hover:text-[#102C29] flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to All Orders
        </Link>
        <span className="text-xs font-mono font-bold text-[#102C29]">
          Order Reference: {order.orderNumber}
        </span>
      </div>

      {actionMessage && (
        <div
          className={`p-3 rounded text-xs flex items-center gap-2 ${
            actionMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {actionMessage.type === "success" ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Order Status Banner */}
      <div className="bg-[#102C29] text-white p-6 rounded-lg border border-[#C6A46C]/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-2xl font-bold text-[#F5F0E7]">
              Order #{order.orderNumber}
            </h1>
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded border uppercase ${
                order.status === "DELIVERED"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : order.status === "CANCELLED"
                  ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                  : "bg-[#C6A46C]/20 text-[#C6A46C] border-[#C6A46C]/40"
              }`}
            >
              {order.status}
            </span>
          </div>
          <p className="text-xs text-gray-300 mt-1">
            Placed on {formatDate(order.createdAt)} • Payment Method: {order.paymentMethod} ({order.paymentStatus})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {order.invoice && (
            <a
              href={`/api/invoices/download/${order.id}`}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-[#C6A46C] text-[#102C29] text-xs font-bold rounded hover:bg-[#b5935b] transition flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Official Tax Invoice
            </a>
          )}
          {cancellable && (
            <button
              onClick={() => setShowCancelModal(true)}
              className="px-4 py-2 border border-rose-400/40 text-rose-300 text-xs font-semibold rounded hover:bg-rose-500/10 transition"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Real Timeline Visualizer */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
        <h3 className="font-serif text-sm font-bold text-[#102C29] flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#C6A46C]" /> Fulfilment & Delivery Progression
        </h3>

        {order.status === "CANCELLED" ? (
          <div className="p-3 bg-rose-50 text-rose-800 text-xs rounded border border-rose-200 flex items-center gap-2">
            <XCircle className="w-4 h-4 text-rose-600" />
            <span>This order was cancelled on {formatDate(order.updatedAt)}. No transit in progress.</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
            {steps.map((st, i) => (
              <div key={i} className="text-center sm:text-left space-y-1.5">
                <div className={`h-1.5 rounded-full ${st.done ? "bg-emerald-600" : "bg-gray-200"}`} />
                <p className={`text-[11px] font-semibold ${st.done ? "text-[#102C29]" : "text-gray-400"}`}>
                  {st.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Grid: Line Items + Pricing Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Items list */}
        <div className="lg:col-span-8 bg-white border border-gray-200 rounded-lg p-6 space-y-4">
          <h3 className="font-serif text-base font-bold text-[#102C29] pb-3 border-b border-gray-100">
            Purchased Jewellery Pieces ({order.items.length})
          </h3>

          <div className="divide-y divide-gray-100">
            {order.items.map((item: any) => (
              <div key={item.id} className="py-3.5 flex justify-between items-center gap-4 text-xs">
                <div className="flex items-center gap-3">
                  {item.productImage ? (
                    <div className="w-14 h-14 rounded bg-[#F5F0E7] shrink-0 overflow-hidden relative border border-[#C6A46C]/20">
                      <Image src={item.productImage} alt={item.productName} fill className="object-cover" />
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded bg-[#F5F0E7] shrink-0 flex items-center justify-center border border-[#C6A46C]/20">
                      <ShoppingBag className="w-6 h-6 text-[#C6A46C]" />
                    </div>
                  )}
                  <div className="space-y-0.5">
                    <p className="font-bold text-gray-900">{item.productName}</p>
                    <p className="text-[11px] text-gray-500 font-mono">
                      SKU: {item.productSku} • Qty: {item.quantity} • Unit Price: {formatPrice(item.unitPrice)}
                    </p>
                    {item.isSilverEligible && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 font-bold">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#C6A46C]" /> 92.5 Sterling Silver Authenticity Guaranteed
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-serif font-bold text-gray-900 text-sm">
                    {formatPrice(item.totalPrice)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Pricing Summary & Address */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-3 text-xs">
            <h4 className="font-serif font-bold text-sm text-[#102C29] border-b pb-2">
              Financial Summary
            </h4>
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span className="font-semibold text-gray-900">{formatPrice(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Coupon Discount</span>
                <span>-{formatPrice(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>Insured Shipping</span>
              <span className="font-semibold text-gray-900">
                {order.shippingCharge === 0 ? "FREE" : formatPrice(order.shippingCharge)}
              </span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Jewellery GST (3%)</span>
              <span className="font-semibold text-gray-900">{formatPrice(order.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-base font-serif font-bold text-[#102C29] pt-2 border-t">
              <span>Grand Total</span>
              <span className="text-[#C6A46C]">{formatPrice(order.grandTotal)}</span>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-2 text-xs">
            <h4 className="font-serif font-bold text-sm text-[#102C29] border-b pb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C6A46C]" /> Insured Delivery Address
            </h4>
            <p className="font-semibold text-gray-900">{shipping.fullName || order.user?.name}</p>
            <p className="text-gray-600">{shipping.addressLine1}</p>
            {shipping.addressLine2 && <p className="text-gray-600">{shipping.addressLine2}</p>}
            <p className="text-gray-600">
              {shipping.city}, {shipping.state} - {shipping.postalCode}
            </p>
            <p className="text-gray-500 font-mono pt-1">Phone: {shipping.phone || order.user?.phone}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
