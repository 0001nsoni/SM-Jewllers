import React from "react";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { 
  ShieldCheck, 
  Download, 
  Award, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowLeft,
  Calendar,
  User,
  Package,
  Layers,
  Scale
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import QRCode from "qrcode";
import Image from "next/image";

interface CertificateVerifyProps {
  params: {
    certificateNumber: string;
  };
}

export default async function CertificateVerificationPage({ params }: CertificateVerifyProps) {
  const { certificateNumber } = params;

  const cert = await prisma.silverCertificate.findUnique({
    where: { certificateNumber },
    include: {
      order: true,
      product: { include: { images: true } },
    },
  });

  if (!cert) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 border border-red-300 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-[#102C29]">
          Certificate Record Not Found
        </h2>
        <p className="text-xs text-gray-600">
          No active hallmark purity certificate was found matching &ldquo;{certificateNumber}&rdquo;.
          Please confirm the Certificate ID printed on your physical document or receipt.
        </p>
        <Link
          href="/verify-certificate"
          className="inline-block px-5 py-2.5 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase rounded mt-2"
        >
          Try Another Certificate
        </Link>
      </div>
    );
  }

  // Generate live QR code for verification URL
  const qrDataUrl = await QRCode.toDataURL(cert.verificationUrl, {
    width: 200,
    margin: 1,
    color: { dark: "#102C29", light: "#FFFFFF" },
  });

  const isIssued = cert.status === "ISSUED";
  const isRevoked = cert.status === "REVOKED";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-fade-in">
      <Link
        href="/verify-certificate"
        className="text-xs font-semibold text-gray-500 hover:text-[#102C29] flex items-center gap-1.5"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Certificate Search
      </Link>

      {/* Official Certificate Presentation Card */}
      <div className="bg-[#F5F0E7]/60 border-2 border-[#C6A46C] rounded p-6 sm:p-12 shadow-xl space-y-8 relative overflow-hidden">
        {/* Watermark / Seal Background */}
        <div className="absolute right-0 bottom-0 -mr-16 -mb-16 w-64 h-64 rounded-full bg-[#C6A46C]/10 blur-2xl pointer-events-none" />

        {/* Certificate Header */}
        <div className="text-center space-y-2 border-b-2 border-[#C6A46C]/40 pb-6">
          <p className="font-serif text-2xl sm:text-3xl font-bold tracking-[0.25em] text-[#102C29]">
            SM JEWELLERS
          </p>
          <p className="text-[10px] tracking-[0.3em] uppercase text-[#C6A46C] font-semibold">
            Bureau of Quality Hallmark & Precious Metals
          </p>
          <h1 className="font-serif text-xl sm:text-2xl font-bold italic text-[#102C29] pt-1">
            Certificate of Authenticity & Purity
          </h1>
        </div>

        {/* Status Callout Banner */}
        <div className={`p-4 rounded text-center flex items-center justify-center gap-2 ${
          isIssued
            ? "bg-[#102C29] text-[#F5F0E7] border border-[#C6A46C]"
            : "bg-red-50 text-red-800 border border-red-200"
        }`}>
          {isIssued ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-[#C6A46C]" />
              <span className="font-serif font-bold text-sm tracking-wide">
                AUTHENTICATED & VERIFIED: 92.5% STERLING SILVER
              </span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span className="font-serif font-bold text-sm tracking-wide">
                CERTIFICATE STATUS: {cert.status} {cert.revokedReason ? `(${cert.revokedReason})` : ""}
              </span>
            </>
          )}
        </div>

        {/* Detailed Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-white p-6 rounded border border-[#C6A46C]/30 shadow-xs">
          
          <div className="space-y-4 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#C6A46C] font-mono">Certificate Identifier</span>
              <p className="font-mono text-base font-bold text-[#102C29]">{cert.certificateNumber}</p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400">Creation / Jewel Name</span>
              <p className="font-serif text-sm font-bold text-gray-900">{cert.productName}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                  <Layers className="w-3 h-3 text-[#C6A46C]" /> Purity
                </span>
                <p className="font-semibold text-emerald-800">{cert.silverPurity}</p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                  <Scale className="w-3 h-3 text-[#C6A46C]" /> Net Metal Weight
                </span>
                <p className="font-semibold text-gray-900">
                  {cert.metalWeightGrams ? `${cert.metalWeightGrams} Grams` : "Standard Hallmark"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                  <User className="w-3 h-3 text-[#C6A46C]" /> Issued To
                </span>
                <p className="font-medium text-gray-900">{cert.customerName}</p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                  <Package className="w-3 h-3 text-[#C6A46C]" /> Order No
                </span>
                <p className="font-mono font-medium text-gray-900">{cert.order.orderNumber}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-[#C6A46C]" /> Issue Date
                </span>
                <p className="font-medium text-gray-900">{formatDate(cert.issueDate)}</p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400">Item SKU</span>
                <p className="font-mono font-medium text-gray-900">{cert.productSku}</p>
              </div>
            </div>
          </div>

          {/* QR Code & Hallmark Seal */}
          <div className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded border border-gray-200 text-center space-y-3">
            <div className="p-2 bg-white rounded border border-gray-300 shadow-xs">
              <Image src={qrDataUrl} alt="Certificate QR Code" width={140} height={140} />
            </div>
            <div>
              <p className="font-serif font-bold text-xs text-[#102C29]">Scan to Verify Authenticity</p>
              <p className="text-[10px] text-gray-500 max-w-xs mt-0.5">
                Official digital hallmark cryptographic seal generated by SM Jewellers Atelier.
              </p>
            </div>
          </div>
        </div>

        {/* Certificate Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#C6A46C]/30">
          <p className="text-[11px] text-gray-500 italic">
            This certificate is tamper-proof and officially recognized for insurance and purity assessment.
          </p>

          <a
            href={`/api/certificates/download/${cert.certificateNumber}`}
            target="_blank"
            rel="noreferrer"
            className="w-full sm:w-auto px-6 py-3 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase tracking-wider rounded hover:bg-[#18423e] flex items-center justify-center gap-2 shadow"
          >
            <Download className="w-4 h-4 text-[#C6A46C]" />
            <span>Download Official PDF Certificate</span>
          </a>
        </div>
      </div>
    </div>
  );
}
