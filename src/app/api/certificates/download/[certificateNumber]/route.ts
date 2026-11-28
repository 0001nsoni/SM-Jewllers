import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateSilverCertificatePDF } from "@/lib/pdf-generator";

export async function GET(
  req: Request,
  { params }: { params: { certificateNumber: string } }
) {
  try {
    const certNumber = params.certificateNumber;

    const cert = await prisma.silverCertificate.findUnique({
      where: { certificateNumber: certNumber },
      include: {
        order: true,
        product: true,
      },
    });

    if (!cert) {
      return new NextResponse("Certificate not found in registry", { status: 404 });
    }

    const pdfBuffer = await generateSilverCertificatePDF({
      certificateNumber: cert.certificateNumber,
      customerName: cert.customerName,
      orderNumber: cert.order.orderNumber,
      productName: cert.productName,
      productSku: cert.productSku,
      silverPurity: cert.silverPurity,
      metalWeightGrams: cert.metalWeightGrams,
      issueDate: cert.issueDate,
      purchaseDate: cert.purchaseDate,
      verificationUrl: cert.verificationUrl,
      status: cert.status,
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="SMJ_Certificate_${cert.certificateNumber}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Certificate download error:", error);
    return new NextResponse("Failed to generate certificate PDF", { status: 500 });
  }
}
