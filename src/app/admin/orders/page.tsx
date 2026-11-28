import React from "react";
import prisma from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import Link from "next/link";
import { ShoppingBag, Truck, ShieldCheck, Download } from "lucide-react";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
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
      <div className="flex justify-between items-center border-b border-gray-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            Customer Orders & Fulfilment
          </h1>
          <p className="text-xs text-gray-500">
            Track order status, verify payment receipts, and review silver certificate dispatches
          </p>
        </div>
      </div>

      <div className="bg-white rounded border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase font-bold text-[10px] tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Order Ref</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Patron Details</th>
                <th className="py-3 px-4">Grand Total</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Fulfilment Status</th>
                <th className="py-3 px-4">Certificates</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((o) => {
                const addr = JSON.parse(o.shippingAddressJson || "{}");
                return (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono font-bold text-[#102C29]">{o.orderNumber}</td>
                    <td className="py-3 px-4">{formatDate(o.createdAt)}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-gray-900">{addr.fullName || "Patron"}</p>
                      <p className="text-[11px] text-gray-400">{addr.city || ""}, {addr.state || ""}</p>
                    </td>
                    <td className="py-3 px-4 font-serif font-bold text-[#102C29]">{formatPrice(o.grandTotal)}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        o.paymentStatus === "PAID" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"
                      }`}>
                        {o.paymentStatus} ({o.paymentMethod})
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-gray-100 text-gray-800 font-bold px-2 py-0.5 rounded text-[10px]">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {o.silverCertificates.length > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                          <ShieldCheck className="w-3 h-3 text-[#C6A46C]" /> {o.silverCertificates.length} Issued
                        </span>
                      ) : (
                        <span className="text-[10px] text-gray-400">None</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <a
                        href={`/api/invoices/download/${o.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#102C29] hover:underline font-bold inline-block text-[11px]"
                      >
                        Invoice PDF
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
