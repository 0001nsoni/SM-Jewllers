import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/orders/[id]
 * Retrieves single order details ensuring strict IDOR protection
 */
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required to view order details." },
        { status: 401 }
      );
    }

    const { id } = params;
    const email = session.user.email.toLowerCase().trim();
    const role = (session.user as any)?.role;
    const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

    // Query order by id OR orderNumber
    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderNumber: id }],
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
        items: true,
        invoice: true,
        silverCertificates: true,
        shipment: {
          include: {
            events: {
              orderBy: { eventTime: "desc" },
            },
          },
        },
        payments: true,
        returnRequests: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // IDOR Protection: customer must own the order unless admin
    const shipping = JSON.parse(order.shippingAddressJson || "{}");
    const isOwner =
      order.user?.email?.toLowerCase() === email ||
      shipping?.email?.toLowerCase() === email;

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "Forbidden: You are not authorized to view this order." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error: any) {
    console.error("[GET /api/orders/[id] Error]:", error);
    return NextResponse.json(
      { error: "Failed to fetch order details." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/orders/[id]
 * Allows patron to request cancellation or initiate a return
 */
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json();
    const { action, reason, explanation, orderItemId } = body;
    const email = session.user.email.toLowerCase().trim();

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderNumber: id }],
      },
      include: { user: true, items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const shipping = JSON.parse(order.shippingAddressJson || "{}");
    const isOwner =
      order.user?.email?.toLowerCase() === email ||
      shipping?.email?.toLowerCase() === email;

    if (!isOwner) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    // 1. Order Cancellation (Allowed only if PENDING or PAYMENT_CONFIRMED)
    if (action === "CANCEL") {
      const cancellableStatuses = ["PENDING", "PAYMENT_CONFIRMED", "PROCESSING"];
      if (!cancellableStatuses.includes(order.status)) {
        return NextResponse.json(
          {
            error: `Order cannot be cancelled in status '${order.status}'. Please contact customer support.`,
          },
          { status: 400 }
        );
      }

      await prisma.$transaction(async (tx) => {
        // Update Order
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: "CANCELLED",
          },
        });

        // Release inventory reservation
        for (const item of order.items) {
          const inv = await tx.inventory.findUnique({
            where: { productId: item.productId },
          });
          if (inv) {
            await tx.inventory.update({
              where: { id: inv.id },
              data: {
                availableQty: { increment: item.quantity },
                reservedQty: { decrement: Math.min(inv.reservedQty, item.quantity) },
              },
            });
            await tx.inventoryTransaction.create({
              data: {
                inventoryId: inv.id,
                type: "CANCELLATION",
                quantity: item.quantity,
                previousQty: inv.availableQty,
                newQty: inv.availableQty + item.quantity,
                reason: `Order cancelled by patron: ${order.orderNumber} - Reason: ${reason || "Patron request"}`,
                referenceId: order.id,
                performedByUserId: order.userId,
              },
            });
          }
        }
      });

      return NextResponse.json({
        success: true,
        message: "Order has been cancelled successfully. Any reservation has been released.",
      });
    }

    // 2. Return Request (Allowed if DELIVERED)
    if (action === "RETURN") {
      if (order.status !== "DELIVERED") {
        return NextResponse.json(
          { error: "Returns can only be requested after an order is marked DELIVERED." },
          { status: 400 }
        );
      }

      if (!orderItemId) {
        return NextResponse.json({ error: "Please specify the item for return." }, { status: 400 });
      }

      const returnReq = await prisma.returnRequest.create({
        data: {
          orderId: order.id,
          orderItemId,
          userId: order.userId,
          reason: reason || "CUSTOMER_RETURN",
          explanation: explanation || "Return requested through patron dashboard",
          status: "PENDING",
        },
      });

      return NextResponse.json({
        success: true,
        message: "Return request submitted. Our atelier team will review within 24 hours.",
        returnRequestId: returnReq.id,
      });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (error: any) {
    console.error("[POST /api/orders/[id] Error]:", error);
    return NextResponse.json(
      { error: "Failed to process order action." },
      { status: 500 }
    );
  }
}
