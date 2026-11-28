import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const trackingQuery = searchParams.get("tracking")?.trim();

    if (!trackingQuery) {
      return NextResponse.json({ error: "Missing tracking query parameter" }, { status: 400 });
    }

    // Query Order or Shipment
    const order = await prisma.order.findFirst({
      where: {
        OR: [
          { orderNumber: trackingQuery },
          { awbNumber: trackingQuery },
        ],
      },
      include: {
        shipment: {
          include: {
            events: { orderBy: { eventTime: "desc" } },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: `No shipment found matching "${trackingQuery}". Please check your order or AWB number.` },
        { status: 404 }
      );
    }

    const events = order.shipment?.events?.length
      ? order.shipment.events
      : [
          {
            status: order.status,
            location: "SM Jewellers Atelier",
            description: `Order current state: ${order.status}`,
            eventTime: order.updatedAt,
          },
        ];

    return NextResponse.json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        awbNumber: order.awbNumber || order.shipment?.awbNumber,
        courierName: order.courierName || order.shipment?.courierPartner || "Ecom Express",
        status: order.status,
        events,
      },
    });
  } catch (error) {
    console.error("Tracking API error:", error);
    return NextResponse.json({ error: "Server error querying shipment tracking" }, { status: 500 });
  }
}
