import React from "react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { formatPrice, formatDate } from "@/lib/utils";
import Link from "next/link";
import { ShieldCheck, Download, Truck, ExternalLink } from "lucide-react";

export default async function OrdersHistoryPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");

  const orders = await prisma.order.findMany({
    where: { user: { email: session.user.email } },
    include: {
      items: true,
      silverCertificates: true,
      invoice: true,
      shipment: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[#C6A46C]/30 pb-4">
        <h1 className="font-serif text-2xl font-bold text-[#102C29]">
          My Orders & Invoices
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Complete purchase history with download links for invoices and 92.5 silver certificates
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12 text-xs text-gray-500">
          No orders found. Explore our fine jewellery collections to place your first order.
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="border border-[#C6A46C]/30 rounded p-6 space-y-4 bg-white shadow-xs">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-3 border-b border-gray-100 gap-2">
                <div>
                  <span className="text-xs font-mono font-bold text-[#102C29]">{order.orderNumber}</span>
                  <p className="text-[11px] text-gray-400">Placed on {formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-serif font-bold text-[#102C29]">
                    {formatPrice(order.grandTotal)}
                  </span>
                  <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2.5 py-0.5 rounded border border-emerald-200">
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div className="divide-y divide-gray-100">
                {order.items.map((item) => (
                  <div key={item.id} className="py-2.5 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-semibold text-gray-900">{item.productName}</p>
                      <p className="text-[11px] text-gray-500 font-mono">Qty: {item.quantity} • SKU: {item.productSku}</p>
                      {item.isSilverEligible && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 font-bold mt-0.5">
                          <ShieldCheck className="w-3 h-3 text-[#C6A46C]" /> Certified 92.5 Sterling Silver
                        </span>
                      )}
                    </div>
                    <span className="font-medium text-gray-800">{formatPrice(item.totalPrice)}</span>
                  </div>
                ))}
              </div>

              {/* Action Toolbar */}
              <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  {order.awbNumber && (
                    <Link
                      href={`/track-order?tracking=${order.orderNumber}`}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded flex items-center gap-1.5"
                    >
                      <Truck className="w-3.5 h-3.5 text-[#C6A46C]" /> Track Courier
                    </Link>
                  )}
                  {order.invoice && (
                    <a
                      href={`/api/invoices/download/${order.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 border border-[#C6A46C] text-[#102C29] hover:bg-[#F5F0E7] font-semibold rounded flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF Invoice
                    </a>
                  )}
                </div>

                {/* Silver Certificate Download button if eligible */}
                {order.silverCertificates.length > 0 && (
                  <div className="flex gap-2">
                    {order.silverCertificates.map((cert) => (
                      <Link
                        key={cert.id}
                        href={`/verify-certificate/${cert.certificateNumber}`}
                        className="px-3 py-1.5 bg-[#102C29] text-[#C6A46C] hover:bg-[#18423e] font-bold rounded flex items-center gap-1.5 text-[11px]"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#C6A46C]" />
                        <span>Verify Certificate ({cert.certificateNumber})</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
