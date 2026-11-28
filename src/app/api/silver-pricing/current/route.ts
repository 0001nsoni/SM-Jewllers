import { NextResponse } from "next/server";
import { SilverPricingService } from "@/lib/silver-pricing/pricing-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const service = SilverPricingService.getInstance();
    const rateData = await service.getLatestRate(false);

    return NextResponse.json({
      city: rateData.rate.city,
      purity999BaseRate: rateData.rate.baseRatePerGram,
      rate925PerGram: rateData.rate925PerGram,
      ratePerKg: rateData.rate.ratePerKg,
      gstRate: rateData.rate.gstRate,
      isStale: rateData.isStale,
      isOverridden: rateData.isOverridden,
      lastUpdated: rateData.lastUpdated,
      disclaimer: "Rates are based on current Jaipur bullion market bullion rates and update dynamically. Product prices are calculated based on weight, 92.5% purity conversion, crafting charges, and applicable statutory taxes.",
    });
  } catch (error: any) {
    console.error("[API Silver Current Error]:", error);
    return NextResponse.json(
      { error: "Failed to fetch live silver rate", details: error.message },
      { status: 500 }
    );
  }
}
