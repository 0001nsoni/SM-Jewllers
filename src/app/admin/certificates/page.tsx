import React from "react";
import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { Award, ShieldCheck, Download, AlertTriangle, ExternalLink } from "lucide-react";

export default async function AdminCertificatesPage() {
  const certificates = await prisma.silverCertificate.findMany({
    include: {
      order: true,
      product: true,
    },
    orderBy: { issueDate: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <div className="flex items-center gap-2">
          <Award className="w-6 h-6 text-[#C6A46C]" />
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            92.5 Sterling Silver Certificate Registry
          </h1>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Monitor all issued purity certificates, manage verification QR codes, and audit certificate revocations
        </p>
      </div>

      <div className="bg-white rounded border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase font-bold text-[10px] tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Certificate ID</th>
                <th className="py-3 px-4">Creation Name</th>
                <th className="py-3 px-4">Patron Name</th>
                <th className="py-3 px-4">Order Ref</th>
                <th className="py-3 px-4">Purity & Weight</th>
                <th className="py-3 px-4">Issue Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {certificates.map((cert) => (
                <tr key={cert.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 font-mono font-bold text-[#102C29]">
                    {cert.certificateNumber}
                  </td>
                  <td className="py-3 px-4 font-semibold text-gray-900">{cert.productName}</td>
                  <td className="py-3 px-4">{cert.customerName}</td>
                  <td className="py-3 px-4 font-mono">{cert.order.orderNumber}</td>
                  <td className="py-3 px-4 font-mono">
                    <span className="text-emerald-800 font-bold">{cert.silverPurity}</span>
                    {cert.metalWeightGrams && <span> • {cert.metalWeightGrams}g</span>}
                  </td>
                  <td className="py-3 px-4 text-gray-400">{formatDate(cert.issueDate)}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      cert.status === "ISSUED" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"
                    }`}>
                      {cert.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <Link
                      href={`/verify-certificate/${cert.certificateNumber}`}
                      target="_blank"
                      className="text-[#102C29] hover:underline font-bold inline-block text-[11px]"
                    >
                      Verify Page
                    </Link>
                    <span>•</span>
                    <a
                      href={`/api/certificates/download/${cert.certificateNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#C6A46C] hover:underline font-bold inline-block text-[11px]"
                    >
                      PDF
                    </a>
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
