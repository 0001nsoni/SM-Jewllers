import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { cloudinaryService } from "@/lib/cloudinary";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;

    if (!["SUPER_ADMIN", "ADMIN", "INVENTORY_MANAGER"].includes(role)) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { isSilver = false, categorySlug = "general", customFolder } = await req.json();

    const folder = customFolder || cloudinaryService.resolveProductFolder(isSilver, categorySlug);
    const signData = cloudinaryService.generateSignedUpload(folder);

    return NextResponse.json({
      success: true,
      ...signData,
    });
  } catch (error: any) {
    console.error("Cloudinary sign error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate signed upload parameters" },
      { status: 500 }
    );
  }
}
