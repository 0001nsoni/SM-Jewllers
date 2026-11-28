import React from "react";
import prisma from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import { Tag, Plus, CheckCircle2, Clock } from "lucide-react";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-gray-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            Privilege Coupons & Promotions
          </h1>
          <p className="text-xs text-gray-500">
            Configure percentage and flat discount codes, minimum basket values, and usage limits
          </p>
        </div>
      </div>

      <div className="bg-white rounded border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase font-bold text-[10px] tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Coupon Code</th>
                <th className="py-3 px-4">Discount Type</th>
                <th className="py-3 px-4">Value</th>
                <th className="py-3 px-4">Min Order Value</th>
                <th className="py-3 px-4">Max Cap</th>
                <th className="py-3 px-4">First Order Only</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 font-mono font-bold text-[#102C29] text-sm">
                    {c.code}
                  </td>
                  <td className="py-3 px-4">{c.discountType}</td>
                  <td className="py-3 px-4 font-bold text-gray-900">
                    {c.discountType === "PERCENTAGE" ? `${c.discountValue}%` : formatPrice(c.discountValue)}
                  </td>
                  <td className="py-3 px-4">{formatPrice(c.minOrderValue)}</td>
                  <td className="py-3 px-4">{c.maxDiscountAmount ? formatPrice(c.maxDiscountAmount) : "None"}</td>
                  <td className="py-3 px-4">{c.isFirstOrderOnly ? "Yes" : "No"}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      c.isActive ? "bg-emerald-50 text-emerald-800" : "bg-gray-100 text-gray-600"
                    }`}>
                      {c.isActive ? "ACTIVE" : "DISABLED"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
