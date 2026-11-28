import React from "react";
import prisma from "@/lib/prisma";
import { Truck, CheckCircle2, ShieldCheck, ExternalLink, AlertCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function AdminShippingPage() {
  const shipments = await prisma.shipment.findMany({
    include: {
      order: true,
      events: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const isConfigured = !!(process.env.ECOM_EXPRESS_USERNAME && process.env.ECOM_EXPRESS_PASSWORD);

  return (
    <div className="space-y-8">
      <div className="border-b border-gray-200 pb-4">
        <div className="flex items-center gap-2">
          <Truck className="w-6 h-6 text-[#C6A46C]" />
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            Logistics & Courier Partner Integration
          </h1>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Modular logistics interface managing Ecom Express, tracking webhooks, and AWB dispatch labels
        </p>
      </div>

      {/* Integration Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded border border-gray-200 shadow-xs space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-serif font-bold text-sm text-[#102C29]">Ecom Express</h3>
            <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200">
              Primary Courier
            </span>
          </div>
          <p className="text-xs text-gray-500">
            API Endpoints: Manifestation, AWB issuance, pincode serviceability, and reverse returns.
          </p>
          <div className="pt-2 text-xs text-gray-700 space-y-1">
            <p>User: <span className="font-mono">{process.env.ECOM_EXPRESS_USERNAME || "smjewellers_api_user"}</span></p>
            <p>API Host: <span className="font-mono text-gray-500">{process.env.ECOM_EXPRESS_API_URL || "https://clbeta.ecomexpress.in"}</span></p>
          </div>
        </div>

        <div className="bg-white p-6 rounded border border-gray-200 shadow-xs space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-serif font-bold text-sm text-[#102C29]">Delhivery Adapter</h3>
            <span className="text-[10px] bg-gray-100 text-gray-600 font-bold px-2 py-0.5 rounded">
              Ready / Standby
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Secondary courier plug-in supported via IShippingProvider adapter interface.
          </p>
        </div>

        <div className="bg-white p-6 rounded border border-gray-200 shadow-xs space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-serif font-bold text-sm text-[#102C29]">Blue Dart & Shiprocket</h3>
            <span className="text-[10px] bg-gray-100 text-gray-600 font-bold px-2 py-0.5 rounded">
              Pluggable
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Common interface ready for multi-carrier routing based on rate and pincode TAT.
          </p>
        </div>
      </div>

      {/* Shipments Log */}
      <div className="bg-white rounded border border-gray-200 shadow-xs overflow-hidden p-6 space-y-4">
        <h3 className="font-serif font-bold text-sm text-[#102C29]">
          Active Manifested Shipments
        </h3>

        {shipments.length === 0 ? (
          <p className="text-xs text-gray-500 py-4">No shipments currently manifested.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-600">
              <thead className="bg-gray-50 text-gray-700 uppercase font-bold text-[10px] tracking-wider border-y border-gray-200">
                <tr>
                  <th className="py-3 px-4">AWB Number</th>
                  <th className="py-3 px-4">Order Ref</th>
                  <th className="py-3 px-4">Courier</th>
                  <th className="py-3 px-4">Current Hub</th>
                  <th className="py-3 px-4">Shipment Status</th>
                  <th className="py-3 px-4">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {shipments.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono font-bold text-[#102C29]">{s.awbNumber}</td>
                    <td className="py-3 px-4 font-mono">{s.order.orderNumber}</td>
                    <td className="py-3 px-4 font-semibold text-gray-900">{s.courierPartner}</td>
                    <td className="py-3 px-4">{s.currentLocation || "En Route"}</td>
                    <td className="py-3 px-4">
                      <span className="bg-emerald-50 text-emerald-800 font-bold px-2.5 py-0.5 rounded text-[10px]">
                        {s.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-400">{formatDate(s.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
