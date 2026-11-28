import React from "react";
import prisma from "@/lib/prisma";
import { Settings, Save, ShieldCheck } from "lucide-react";

export default async function AdminSettingsPage() {
  const settings = await prisma.siteSetting.findMany();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-[#102C29]">
          Store & Enterprise Settings
        </h1>
        <p className="text-xs text-gray-500">
          Configure business details, GSTIN, free shipping thresholds, and certificate parameters
        </p>
      </div>

      <div className="bg-white rounded border border-gray-200 shadow-xs p-6 space-y-4 text-xs">
        <div className="divide-y divide-gray-100">
          {settings.map((s) => (
            <div key={s.id} className="py-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <p className="font-bold font-mono text-gray-800">{s.key}</p>
                <p className="text-[11px] text-gray-500">{s.description}</p>
              </div>
              <span className="font-semibold text-gray-900 bg-gray-50 px-3 py-1.5 rounded border border-gray-200 font-mono">
                {s.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
