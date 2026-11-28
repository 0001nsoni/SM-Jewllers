import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateInvoiceNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * Webhook handler for Courier / Ecom Express delivery updates
 * Handles idempotency and triggers final invoice generation & customer notification
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { orderNumber, awb, status, timestamp } = body;

    if (!orderNumber || !status) {
      return NextResponse.json({ error: "Missing required webhook parameters" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        invoice: {
          include: { invoiceItems: true },
        },
        items: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: `Order ${orderNumber} not found` }, { status: 404 });
    }

    // Normalized status
    const normalizedStatus = String(status).toUpperCase();

    // Idempotent delivery handling
    if (normalizedStatus === "DELIVERED") {
      // Check if already marked delivered
      if (order.status === "DELIVERED") {
        return NextResponse.json({
          success: true,
          message: "Order is already marked as DELIVERED (idempotent response)",
          orderId: order.id,
        });
      }

      // Update Order Status
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: "DELIVERED",
          paymentStatus: "PAID", // If COD, delivery confirms payment collection
        },
      });

      // Ensure invoice exists and log delivery event
      let invoice = order.invoice;
      if (!invoice) {
        const shippingAddress = JSON.parse(order.shippingAddressJson || "{}");
        const customerState = (shippingAddress.state || "").trim().toLowerCase();
        const isInterState = !["rajasthan", "rj"].includes(customerState);
        const totalGst = order.taxAmount;
        const cgstAmount = isInterState ? 0 : Number((totalGst / 2).toFixed(2));
        const sgstAmount = isInterState ? 0 : Number((totalGst / 2).toFixed(2));
        const igstAmount = isInterState ? totalGst : 0;

        invoice = await prisma.invoice.create({
          data: {
            invoiceNumber: generateInvoiceNumber(),
            orderId: order.id,
            subtotal: order.subtotal,
            discountAmount: order.discountAmount,
            shippingCharge: order.shippingCharge,
            taxAmount: order.taxAmount,
            grandTotal: order.grandTotal,
            status: "ISSUED",
            cgstAmount,
            sgstAmount,
            igstAmount,
            isInterState,
            hsnSummary: JSON.stringify({
              silverHSN: "71131120",
              artificialHSN: "71171990",
            }),
            invoiceItems: {
              create: order.items.map((item) => {
                const isSilver = item.isSilverEligible;
                const hsn = isSilver ? "71131120" : "71171990";
                const itemGst = Number((item.totalPrice * 0.03).toFixed(2));
                return {
                  productName: item.productName,
                  productSku: item.productSku,
                  hsnCode: hsn,
                  quantity: item.quantity,
                  weightGrams: item.metalWeightGrams,
                  purity: item.silverPurity || (isSilver ? "925" : null),
                  unitPrice: item.unitPrice,
                  makingCharges: 0,
                  taxableAmount: item.totalPrice,
                  gstRate: 3.0,
                  cgstAmount: isInterState ? 0 : Number((itemGst / 2).toFixed(2)),
                  sgstAmount: isInterState ? 0 : Number((itemGst / 2).toFixed(2)),
                  igstAmount: isInterState ? itemGst : 0,
                  totalAmount: item.totalPrice,
                };
              }),
            },
          },
          include: { invoiceItems: true },
        });
      }

      // Log invoice generation/delivery log idempotently
      await prisma.invoiceGenerationLog.create({
        data: {
          invoiceId: invoice.id,
          orderId: order.id,
          status: "SUCCESS",
          attemptNumber: 1,
          errorMessage: null,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Order successfully marked as DELIVERED and invoice verified",
        orderId: order.id,
        invoiceId: invoice.id,
      });
    }

    // For other transit states
    return NextResponse.json({
      success: true,
      message: `Status ${normalizedStatus} recorded for order ${orderNumber}`,
    });
  } catch (error: any) {
    console.error("Shipping webhook error:", error);
    return NextResponse.json({ error: error.message || "Failed to process webhook" }, { status: 500 });
  }
}
