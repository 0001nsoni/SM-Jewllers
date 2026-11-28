import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;

    if (!["SUPER_ADMIN", "ADMIN", "INVENTORY_MANAGER"].includes(role)) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const body = await req.json();
    const {
      name,
      slug,
      basePrice,
      mrp,
      isSilverEligible,
      silverPurity,
      metalWeightGrams,
      material,
      dimensions,
      sku,
      stockQuantity,
      description,
      images = [],
      // Pricing engine fields
      pricingMode = isSilverEligible ? "AUTOMATIC" : "MANUAL",
      makingChargeType = "PER_GRAM",
      makingChargeValue = 45.0,
      wastagePercent = 0.0,
      gstRate = 3.0,
      hsnCode = isSilverEligible ? "71131120" : "71171990",
    } = body;

    // Find appropriate category
    const firstCat = await prisma.category.findFirst({
      where: isSilverEligible ? { isSilverCategory: true } : { isSilverCategory: false },
    });

    const categoryId = firstCat?.id || (await prisma.category.findFirst())?.id!;
    const parsedBasePrice = parseFloat(basePrice);
    const parsedMrp = parseFloat(mrp);
    const parsedWeight = metalWeightGrams ? parseFloat(metalWeightGrams) : 0;

    const newProduct = await prisma.product.create({
      data: {
        name,
        slug,
        categoryId,
        basePrice: parsedBasePrice,
        mrp: parsedMrp,
        discountPercent: parsedMrp > parsedBasePrice ? Math.round(((parsedMrp - parsedBasePrice) / parsedMrp) * 100) : 0,
        isSilverEligible: !!isSilverEligible,
        silverPurity: isSilverEligible ? silverPurity || "92.5% Sterling Silver" : null,
        metalWeightGrams: parsedWeight,
        material,
        dimensions: dimensions || null,
        sku,
        description,
        images: {
          create: images.map((img: any, idx: number) => ({
            url: img.url,
            publicId: img.publicId || null,
            format: img.format || "webp",
            width: img.width || null,
            height: img.height || null,
            bytes: img.bytes || null,
            isPrimary: img.isPrimary ?? (idx === 0),
            displayOrder: idx,
          })),
        },
        inventory: {
          create: {
            availableQty: parseInt(stockQuantity) || 20,
            reservedQty: 0,
            soldQty: 0,
            lowStockThreshold: 5,
          },
        },
        pricing: {
          create: {
            pricingMode,
            weightGrams: parsedWeight,
            silverPurity: silverPurity || "92.5% Sterling Silver",
            makingChargeType,
            makingChargeValue: parseFloat(makingChargeValue) || 45.0,
            wastagePercent: parseFloat(wastagePercent) || 0.0,
            gstRate: parseFloat(gstRate) || 3.0,
            hsnCode,
            calculatedFinalPrice: parsedBasePrice,
          },
        },
      },
    });

    return NextResponse.json({ success: true, product: newProduct }, { status: 201 });
  } catch (error: any) {
    console.error("Admin product create error:", error);
    return NextResponse.json({ error: error.message || "Failed to create product" }, { status: 500 });
  }
}
