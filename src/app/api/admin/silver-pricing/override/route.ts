import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SilverPricingService } from "@/lib/silver-pricing/pricing-service";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { action, overrideRate, reason } = body;
    const service = SilverPricingService.getInstance();

    if (action === "CLEAR") {
      await service.clearManualOverride();
      return NextResponse.json({
        success: true,
        message: "Manual override cleared. Reverted to live rate.",
      });
    }

    if (!overrideRate || overrideRate <= 0) {
      return NextResponse.json(
        { error: "Please provide a valid positive override rate" },
        { status: 400 }
      );
    }

    const adminId = (session.user as any)?.id || "admin";
    const override = await service.setManualOverride(
      Number(overrideRate),
      adminId,
      reason || "Manual admin adjustment"
    );

    return NextResponse.json({
      success: true,
      message: `Manual rate of ₹${overrideRate}/g applied successfully`,
      override,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
