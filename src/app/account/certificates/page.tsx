import React from "react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { ShieldCheck, Download, ExternalLink, Award } from "lucide-react";

export default async function SilverCertificatesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");

  // Fetch certificates issued to this customer's orders
  const certificates = await prisma.silverCertificate.findMany({
    where: { order: { user: { email: session.user.email } } },
    include: { order: true, product: true },
    orderBy: { issueDate: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[#C6A46C]/30 pb-4">
        <div className="flex items-center gap-2">
          <Award className="w-6 h-6 text-[#C6A46C]" />
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            My 92.5 Sterling Silver Certificates
          </h1>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Every hallmarked silver creation purchased carries an individual digital Certificate of Authenticity.
        </p>
      </div>

      {certificates.length === 0 ? (
        <div className="text-center py-16 bg-[#F5F0E7]/30 border border-[#C6A46C]/20 rounded p-8 space-y-3">
          <ShieldCheck className="w-10 h-10 text-[#C6A46C] mx-auto opacity-70" />
          <h3 className="font-serif text-base font-bold text-[#102C29]">No Silver Certificates Issued Yet</h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Certificates are automatically generated for all purchases under our 92.5 Sterling Silver collection upon order confirmation.
          </p>
          <Link
            href="/category/925-sterling-silver"
            className="inline-block px-5 py-2.5 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase rounded"
          >
            Explore 925 Silver
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="bg-white border-2 border-[#C6A46C]/50 rounded p-5 space-y-4 shadow-sm relative overflow-hidden"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-[#C6A46C] font-mono font-bold uppercase tracking-wider">
                    CERTIFICATE OF AUTHENTICITY
                  </span>
                  <h3 className="font-serif text-base font-bold text-[#102C29]">
                    {cert.certificateNumber}
                  </h3>
                  <p className="text-[11px] text-gray-500">Issued: {formatDate(cert.issueDate)}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  cert.status === "ISSUED" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                }`}>
                  {cert.status}
                </span>
              </div>

              <div className="p-3 bg-gray-50 rounded text-xs space-y-1">
                <p className="font-semibold text-gray-900 line-clamp-1">{cert.productName}</p>
                <div className="flex justify-between text-gray-600 pt-1">
                  <span>Purity: <strong>{cert.silverPurity}</strong></span>
                  {cert.metalWeightGrams && <span>Weight: <strong>{cert.metalWeightGrams}g</strong></span>}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <Link
                  href={`/verify-certificate/${cert.certificateNumber}`}
                  className="text-xs font-bold text-[#102C29] hover:text-[#C6A46C] flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Public Registry View</span>
                </Link>

                <a
                  href={`/api/certificates/download/${cert.certificateNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-[#102C29] text-[#F5F0E7] text-xs font-semibold rounded hover:bg-[#18423e] flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
