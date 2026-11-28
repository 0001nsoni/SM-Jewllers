import React from "react";
import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Star, ShieldCheck, Check, X } from "lucide-react";

export default async function AdminReviewsPage() {
  const reviews = await prisma.review.findMany({
    include: {
      product: true,
      user: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-[#102C29]">
          Product Reviews & Patron Testimonials Moderation
        </h1>
        <p className="text-xs text-gray-500">
          Moderate customer reviews, inspect verified purchase status, and curate featured ratings
        </p>
      </div>

      <div className="bg-white rounded border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase font-bold text-[10px] tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Review Content</th>
                <th className="py-3 px-4">Verified Purchase?</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reviews.map((rev) => (
                <tr key={rev.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 font-semibold text-gray-900 max-w-[150px] truncate">
                    {rev.product.name}
                  </td>
                  <td className="py-3 px-4">{rev.user.name}</td>
                  <td className="py-3 px-4">
                    <div className="flex text-[#C6A46C]">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4 max-w-sm">
                    <p className="font-bold text-gray-800">{rev.title}</p>
                    <p className="text-gray-500 line-clamp-2">{rev.comment}</p>
                  </td>
                  <td className="py-3 px-4">
                    {rev.isVerifiedPurchase ? (
                      <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1 w-fit">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-400">Standard</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      rev.status === "APPROVED" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"
                    }`}>
                      {rev.status}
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
