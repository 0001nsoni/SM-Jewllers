import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SilverPricingService } from "@/lib/silver-pricing/pricing-service";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// GET: Current rate, settings, recent history, active overrides
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const service = SilverPricingService.getInstance();
    const rateData = await service.getLatestRate(false);

    const history = await prisma.silverPriceHistory.findMany({
      orderBy: { fetchedAt: "desc" },
      take: 25,
    });

    const overrides = await prisma.silverPriceOverride.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    const dynamicProductsCount = await prisma.productPricing.count({
      where: { pricingMode: "AUTOMATIC" },
    });

    return NextResponse.json({
      current: rateData,
      history,
      overrides,
      stats: {
        automaticProducts: dynamicProductsCount,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
