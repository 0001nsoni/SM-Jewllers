import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/orders
 * Returns orders belonging strictly to the authenticated patron
 */
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required to view order history." },
        { status: 401 }
      );
    }

    const email = session.user.email.toLowerCase().trim();

    // Query user and their orders
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json({ orders: [] });
    }

    const orders = await prisma.order.findMany({
      where: {
        OR: [
          { userId: user.id },
          { user: { email } },
        ],
      },
      include: {
        items: true,
        invoice: {
          select: {
            id: true,
            invoiceNumber: true,
            status: true,
            grandTotal: true,
          },
        },
        silverCertificates: {
          select: {
            id: true,
            certificateNumber: true,
            silverPurity: true,
            metalWeightGrams: true,
            status: true,
          },
        },
        shipment: {
          select: {
            id: true,
            courierPartner: true,
            awbNumber: true,
            status: true,
            estimatedDelivery: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      orders,
    });
  } catch (error: any) {
    console.error("[GET /api/orders Error]:", error);
    return NextResponse.json(
      { error: "Failed to retrieve order history." },
      { status: 500 }
    );
  }
}
