import React from "react";
import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { LifeBuoy, Clock, CheckCircle2 } from "lucide-react";

export default async function AdminSupportPage() {
  const tickets = await prisma.supportTicket.findMany({
    include: {
      user: true,
      order: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-[#102C29]">
          Customer Support Case Management
        </h1>
        <p className="text-xs text-gray-500">
          Manage complaints, returns, refund approvals, and 925 certificate queries
        </p>
      </div>

      <div className="bg-white rounded border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase font-bold text-[10px] tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Ticket ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Subject & Description</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tickets.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 font-mono font-bold text-[#102C29]">{t.ticketId}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-gray-900">{t.user.name}</p>
                    <p className="text-[11px] text-gray-400">{t.user.email}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-gray-700">{t.category.replace(/_/g, " ")}</td>
                  <td className="py-3 px-4 max-w-sm">
                    <p className="font-bold text-gray-800">{t.subject}</p>
                    <p className="text-gray-500 line-clamp-1">{t.description}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-[10px] px-2 py-0.5 rounded bg-gray-100 text-gray-800">
                      {t.priority}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      t.status === "RESOLVED" ? "bg-emerald-50 text-emerald-800" : "bg-blue-50 text-blue-800"
                    }`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-400">{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
