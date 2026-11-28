import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateInvoicePDF } from "@/lib/pdf-generator";

export async function GET(
  req: Request,
  { params }: { params: { orderId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const orderId = params.orderId;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        invoice: {
          include: {
            invoiceItems: true,
          },
        },
      },
    });

    if (!order) {
      return new NextResponse("Order not found", { status: 404 });
    }

    // Customer Session & IDOR Protection Check:
    // Allow if user is admin OR if the order belongs to the authenticated user
    const userRole = (session?.user as any)?.role;
    const userEmail = session?.user?.email;

    if (userRole !== "ADMIN") {
      let isOwner = false;
      if (session?.user && order.userId) {
        const orderUser = await prisma.user.findUnique({ where: { id: order.userId } });
        if (orderUser && orderUser.email === userEmail) {
          isOwner = true;
        }
      }

      // If user is guest, check matching guest email from order shipping address
      if (!isOwner && userEmail) {
        const shipping = JSON.parse(order.shippingAddressJson || "{}");
        if (shipping.email && shipping.email.toLowerCase() === userEmail.toLowerCase()) {
          isOwner = true;
        }
      }

      if (!isOwner) {
        return new NextResponse("Forbidden: You do not have permission to access this invoice", {
          status: 403,
        });
      }
    }

    const shippingAddress = JSON.parse(order.shippingAddressJson || "{}");

    // Format invoice items
    const invoiceItems = order.invoice?.invoiceItems && order.invoice.invoiceItems.length > 0
      ? order.invoice.invoiceItems.map((i) => ({
          name: i.productName,
          sku: i.productSku,
          hsnCode: i.hsnCode,
          metalWeightGrams: i.weightGrams,
          silverPurity: i.purity,
          makingCharges: i.makingCharges,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          taxableAmount: i.taxableAmount,
          gstRate: i.gstRate,
          cgst: i.cgstAmount,
          sgst: i.sgstAmount,
          igst: i.igstAmount,
          totalPrice: i.totalAmount,
        }))
      : order.items.map((i) => ({
          name: i.productName,
          sku: i.productSku,
          hsnCode: i.isSilverEligible ? "71131120" : "71171990",
          metalWeightGrams: i.metalWeightGrams,
          silverPurity: i.silverPurity,
          makingCharges: 0,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          taxableAmount: i.totalPrice,
          gstRate: 0.03,
          cgst: (order.invoice?.isInterState ?? true) ? 0 : Number(((i.totalPrice * 0.03) / 2).toFixed(2)),
          sgst: (order.invoice?.isInterState ?? true) ? 0 : Number(((i.totalPrice * 0.03) / 2).toFixed(2)),
          igst: (order.invoice?.isInterState ?? true) ? Number((i.totalPrice * 0.03).toFixed(2)) : 0,
          totalPrice: i.totalPrice,
        }));

    const pdfBuffer = generateInvoicePDF({
      invoiceNumber: order.invoice?.invoiceNumber || `INV-${order.orderNumber}`,
      orderNumber: order.orderNumber,
      orderDate: order.createdAt,
      customerName: shippingAddress.fullName || "Valued Patron",
      shippingAddress,
      items: invoiceItems,
      subtotal: order.subtotal,
      discountAmount: order.discountAmount,
      shippingCharge: order.shippingCharge,
      taxAmount: order.taxAmount,
      grandTotal: order.grandTotal,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      isInterState: order.invoice?.isInterState ?? true,
      cgstAmount: order.invoice?.cgstAmount ?? 0,
      sgstAmount: order.invoice?.sgstAmount ?? 0,
      igstAmount: order.invoice?.igstAmount ?? order.taxAmount,
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Invoice_${order.orderNumber}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Invoice download error:", error);
    return new NextResponse("Failed to generate invoice PDF", { status: 500 });
  }
}
