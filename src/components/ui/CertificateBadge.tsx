import React from "react";
import { ShieldCheck, Sparkles, Award } from "lucide-react";

export function CertificateBadge({ 
  certificateNumber, 
  purity = "92.5% Sterling Silver",
  weightGrams 
}: { 
  certificateNumber?: string;
  purity?: string;
  weightGrams?: number | null;
}) {
  return (
    <div className="bg-[#102C29] text-[#F5F0E7] p-4 rounded-sm border-2 border-[#C6A46C]/60 shadow-md relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-6 -mt-6 w-20 h-20 rounded-full bg-[#C6A46C]/10 blur-xl pointer-events-none"></div>
      
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-[#18423e] border border-[#C6A46C] flex items-center justify-center shrink-0 text-[#C6A46C]">
          <Award className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="font-serif font-bold text-sm tracking-wide text-[#F5F0E7]">
              SM Jewellers Purity Guarantee
            </h4>
            <span className="text-[10px] bg-[#C6A46C] text-[#102C29] font-bold px-1.5 py-0.2 rounded uppercase">
              Hallmarked
            </span>
          </div>
          <p className="text-xs text-[#BFC3C5]">
            Certified <strong className="text-[#F5F0E7]">{purity}</strong>
            {weightGrams ? ` • Net Weight: ${weightGrams}g` : ""}
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-[#C6A46C] pt-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Includes official verifiable digital purity certificate with QR code</span>
          </div>
          {certificateNumber && (
            <p className="text-[10px] text-gray-400 font-mono mt-1">
              Certificate No: {certificateNumber}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
