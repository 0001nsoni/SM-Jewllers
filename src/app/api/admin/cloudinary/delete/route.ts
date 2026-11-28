import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { cloudinaryService } from "@/lib/cloudinary";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;

    if (!["SUPER_ADMIN", "ADMIN", "INVENTORY_MANAGER"].includes(role)) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { publicId, imageId } = await req.json();

    if (!publicId && !imageId) {
      return NextResponse.json({ error: "Missing asset identifier" }, { status: 400 });
    }

    let targetPublicId = publicId;

    if (imageId && !targetPublicId) {
      const img = await prisma.productImage.findUnique({ where: { id: imageId } });
      if (img?.publicId) targetPublicId = img.publicId;
    }

    // Safely delete from Cloudinary only if not referenced elsewhere
    const cloudResult = await cloudinaryService.safeDeleteAsset(targetPublicId);

    // Delete database record if imageId provided
    if (imageId) {
      await prisma.productImage.delete({ where: { id: imageId } });
    }

    return NextResponse.json({
      success: true,
      message: "Asset processed successfully",
      cloudResult,
    });
  } catch (error: any) {
    console.error("Cloudinary delete error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete Cloudinary asset" },
      { status: 500 }
    );
  }
}
