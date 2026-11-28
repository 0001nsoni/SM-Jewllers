import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      city,
      fallbackBaseRate,
      maxRateAgeMinutes,
      makingChargeType,
      defaultMakingCharge,
      defaultWastagePercent,
    } = body;

    const existing = await prisma.silverPriceSettings.findFirst();

    let updated;
    if (existing) {
      updated = await prisma.silverPriceSettings.update({
        where: { id: existing.id },
        data: {
          city: city || existing.city,
          fallbackBaseRate: fallbackBaseRate ? Number(fallbackBaseRate) : existing.fallbackBaseRate,
          maxRateAgeMinutes: maxRateAgeMinutes ? Number(maxRateAgeMinutes) : existing.maxRateAgeMinutes,
          makingChargeType: makingChargeType || existing.makingChargeType,
          defaultMakingCharge: defaultMakingCharge ? Number(defaultMakingCharge) : existing.defaultMakingCharge,
          defaultWastagePercent: defaultWastagePercent !== undefined ? Number(defaultWastagePercent) : existing.defaultWastagePercent,
        },
      });
    } else {
      updated = await prisma.silverPriceSettings.create({
        data: {
          id: "default",
          city: city || "Jaipur",
          provider: "Nebula Metals",
          isEnabled: true,
          defaultPurity: "92.5% Sterling Silver",
          fallbackBaseRate: fallbackBaseRate ? Number(fallbackBaseRate) : 92.0,
          maxRateAgeMinutes: maxRateAgeMinutes ? Number(maxRateAgeMinutes) : 60,
          makingChargeType: makingChargeType || "PER_GRAM",
          defaultMakingCharge: defaultMakingCharge ? Number(defaultMakingCharge) : 45.0,
          defaultWastagePercent: defaultWastagePercent !== undefined ? Number(defaultWastagePercent) : 0.0,
          autoRepriceProducts: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      settings: updated,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
