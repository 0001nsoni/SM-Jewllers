import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SilverPricingService } from "@/lib/silver-pricing/pricing-service";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const service = SilverPricingService.getInstance();
    // Force refresh bypassing cache
    const fresh = await service.getLatestRate(true);

    return NextResponse.json({
      success: true,
      message: "Silver rates refreshed successfully from live provider",
      rate: fresh,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
