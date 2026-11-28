import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateOrderNumber, generateInvoiceNumber, generateCertificateNumber } from "@/lib/utils";
import { SilverPricingService } from "@/lib/silver-pricing/pricing-service";
import Razorpay from "razorpay";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();

    const {
      items,
      shippingAddress,
      paymentMethod, // "RAZORPAY" | "COD"
      couponCode,
      acceptPriceUpdates, // Client can indicate user accepted updated prices
    } = body;

    if (!items || items.length === 0 || !shippingAddress || !paymentMethod) {
      return NextResponse.json({ error: "Missing required checkout parameters" }, { status: 400 });
    }

    // 1. Strict Authentication Requirement for Order Placement
    if (!session?.user?.email) {
      return NextResponse.json(
        {
          error: "Authentication required to place an order. Please sign in or create an account.",
          requireAuth: true,
        },
        { status: 401 }
      );
    }

    let userId = "";
    const sessionEmail = session.user.email.toLowerCase().trim();
    let user = await prisma.user.findUnique({
      where: { email: sessionEmail },
    });

    if (!user) {
      // If session exists (e.g. Google OAuth initial login), create/link account
      user = await prisma.user.create({
        data: {
          name: session.user.name || shippingAddress.fullName,
          email: sessionEmail,
          phone: shippingAddress.phone,
          role: "CUSTOMER",
          accountStatus: "ACTIVE",
        },
      });
    }

    // Verify account status
    if (user.accountStatus === "SUSPENDED" || user.accountStatus === "BLOCKED") {
      return NextResponse.json(
        { error: "Your account is barred from creating orders. Please contact support." },
        { status: 403 }
      );
    }

    userId = user.id;

    // 2. Fetch live silver pricing for dynamic items & Cart Price Protection Check
    const silverPricingService = SilverPricingService.getInstance();
    const liveSilverData = await silverPricingService.getLatestRate(false);
    const currentBase999Rate = liveSilverData.rate.baseRatePerGram;

    let calculatedSubtotal = 0;
    const validatedItems: Array<{
      product: any;
      pricingConfig: any;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
      calculatedBreakdown?: any;
    }> = [];

    const priceDiscrepancies: Array<{
      productId: string;
      productName: string;
      cartPrice: number;
      currentPrice: number;
    }> = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { inventory: true, pricing: true },
      });

      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: `Product ${item.name || "selected"} is no longer available` },
          { status: 400 }
        );
      }

      if (product.inventory && product.inventory.availableQty < item.quantity) {
        return NextResponse.json(
          {
            error: `Only ${product.inventory.availableQty} units available for "${product.name}". Please adjust quantity.`,
          },
          { status: 400 }
        );
      }

      // Determine real-time selling price
      let unitPrice = product.basePrice;
      let calculatedBreakdown: any = null;

      const productWeight = product.metalWeightGrams || (product.pricing ? product.pricing.weightGrams : 0) || 0;

      if (product.pricing && product.pricing.pricingMode === "AUTOMATIC" && productWeight > 0) {
        calculatedBreakdown = silverPricingService.calculateJewelleryPrice({
          weightInGrams: productWeight,
          base999RatePerGram: currentBase999Rate,
          makingChargeType: product.pricing.makingChargeType as any,
          makingChargeValue: product.pricing.makingChargeValue,
          wastagePercent: product.pricing.wastagePercent,
          additionalCharges: product.pricing.additionalCharges,
          gstRate: product.pricing.gstRate > 1 ? product.pricing.gstRate / 100 : product.pricing.gstRate,
        });
        unitPrice = calculatedBreakdown.finalPrice;
      }

      // Cart protection: check if cart price submitted by client differs from live current price
      if (item.price !== undefined && Math.abs(Number(item.price) - unitPrice) > 1) {
        priceDiscrepancies.push({
          productId: product.id,
          productName: product.name,
          cartPrice: Number(item.price),
          currentPrice: unitPrice,
        });
      }

      const itemTotal = unitPrice * item.quantity;
      calculatedSubtotal += itemTotal;

      validatedItems.push({
        product,
        pricingConfig: product.pricing,
        quantity: item.quantity,
        unitPrice,
        totalPrice: itemTotal,
        calculatedBreakdown,
      });
    }

    // If silver prices moved and customer has not explicitly consented to refreshed pricing
    if (priceDiscrepancies.length > 0 && !acceptPriceUpdates) {
      return NextResponse.json(
        {
          priceChanged: true,
          error: "Silver market rates have changed since adding items to your cart. Please review the updated prices before proceeding.",
          updatedItems: priceDiscrepancies,
        },
        { status: 409 }
      );
    }

    // 3. Coupon calculation server-side
    let discountAmount = 0;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.trim().toUpperCase() },
      });
      if (coupon && coupon.isActive && calculatedSubtotal >= coupon.minOrderValue) {
        if (coupon.discountType === "PERCENTAGE") {
          discountAmount = Math.round((calculatedSubtotal * coupon.discountValue) / 100);
          if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
            discountAmount = coupon.maxDiscountAmount;
          }
        } else {
          discountAmount = coupon.discountValue;
        }
      }
    }

    // 4. Shipping & GST
    const shippingCharge = calculatedSubtotal >= 1999 ? 0 : 99;
    const grandTotal = Math.max(0, calculatedSubtotal - discountAmount + shippingCharge);
    const taxAmount = Math.round(grandTotal * 0.03 * 100) / 100; // 3% GST on jewellery

    const orderNumber = generateOrderNumber();

    // Determine state for IGST vs CGST/SGST (Jaipur, Rajasthan base: state code RJ or Rajasthan)
    const customerState = (shippingAddress.state || "").trim().toLowerCase();
    const isInterState = !["rajasthan", "rj"].includes(customerState);

    // 5. Database transaction for Order Creation, Snapshots & Inventory Reservation
    const newOrder = await prisma.$transaction(async (tx) => {
      // Create order
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: paymentMethod === "COD" ? "PAYMENT_CONFIRMED" : "PENDING",
          paymentMethod,
          paymentStatus: paymentMethod === "COD" ? "PENDING" : "PENDING",
          subtotal: calculatedSubtotal,
          discountAmount,
          shippingCharge,
          taxAmount,
          grandTotal,
          couponCode: couponCode || null,
          shippingAddressJson: JSON.stringify(shippingAddress),
          billingAddressJson: JSON.stringify(shippingAddress),
          items: {
            create: validatedItems.map((vi) => ({
              productId: vi.product.id,
              productName: vi.product.name,
              productSku: vi.product.sku,
              unitPrice: vi.unitPrice,
              quantity: vi.quantity,
              totalPrice: vi.totalPrice,
              isSilverEligible: vi.product.isSilverEligible,
              silverPurity: vi.product.silverPurity,
              metalWeightGrams: vi.product.metalWeightGrams,
            })),
          },
        },
        include: { items: true },
      });

      // Create immutable ProductPriceSnapshot records for audit and exact recalculation
      for (const itemRecord of order.items) {
        const vi = validatedItems.find((v) => v.product.id === itemRecord.productId);
        if (vi) {
          const breakdown = vi.calculatedBreakdown;
          const pWeight = vi.product.metalWeightGrams || (vi.pricingConfig ? vi.pricingConfig.weightGrams : 0) || 0;
          await tx.productPriceSnapshot.create({
            data: {
              orderId: order.id,
              orderItemId: itemRecord.id,
              productId: vi.product.id,
              productName: vi.product.name,
              productSku: vi.product.sku,
              silverRateUsed: breakdown ? breakdown.base999RatePerGram : currentBase999Rate,
              purity: vi.product.silverPurity || "92.5% Sterling Silver",
              weightGrams: pWeight,
              makingChargeType: vi.pricingConfig ? vi.pricingConfig.makingChargeType : "NONE",
              makingChargeValue: vi.pricingConfig ? vi.pricingConfig.makingChargeValue : 0,
              makingCharges: breakdown ? breakdown.makingCharges : 0,
              wastage: breakdown ? breakdown.wastageAmount : 0,
              taxableAmount: breakdown ? breakdown.taxableValue : vi.unitPrice,
              gstRate: 3.0,
              gstAmount: breakdown ? breakdown.gstAmount : Number((vi.unitPrice * 0.03).toFixed(2)),
              finalUnitPrice: vi.unitPrice,
            },
          });
        }
      }

      // Deduct available stock & reserve
      for (const vi of validatedItems) {
        if (vi.product.inventory) {
          const prev = vi.product.inventory.availableQty;
          const next = Math.max(0, prev - vi.quantity);

          await tx.inventory.update({
            where: { productId: vi.product.id },
            data: {
              availableQty: next,
              reservedQty: { increment: vi.quantity },
            },
          });

          await tx.inventoryTransaction.create({
            data: {
              inventoryId: vi.product.inventory.id,
              type: "RESERVATION",
              quantity: vi.quantity,
              previousQty: prev,
              newQty: next,
              reason: `Order placed: ${orderNumber}`,
              referenceId: order.id,
              performedByUserId: userId,
            },
          });
        }
      }

      // If COD, generate complete tax invoice & certificates
      if (paymentMethod === "COD") {
        const totalGst = taxAmount;
        const cgstAmount = isInterState ? 0 : Number((totalGst / 2).toFixed(2));
        const sgstAmount = isInterState ? 0 : Number((totalGst / 2).toFixed(2));
        const igstAmount = isInterState ? totalGst : 0;

        const invoice = await tx.invoice.create({
          data: {
            invoiceNumber: generateInvoiceNumber(),
            orderId: order.id,
            subtotal: calculatedSubtotal,
            discountAmount,
            shippingCharge,
            taxAmount,
            grandTotal,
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
                const vi = validatedItems.find((v) => v.product.id === item.productId);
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
                  makingCharges: vi?.calculatedBreakdown?.makingCharges || 0,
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
        });

        // Log generation
        await tx.invoiceGenerationLog.create({
          data: {
            invoiceId: invoice.id,
            orderId: order.id,
            status: "SUCCESS",
            attemptNumber: 1,
            errorMessage: null,
          },
        });

        // Generate silver certificates for eligible items
        for (const item of order.items) {
          if (item.isSilverEligible) {
            const certNo = generateCertificateNumber();
            await tx.silverCertificate.create({
              data: {
                certificateNumber: certNo,
                orderId: order.id,
                orderItemId: item.id,
                productId: item.productId,
                customerName: shippingAddress.fullName,
                productName: item.productName,
                productSku: item.productSku,
                silverPurity: item.silverPurity || "92.5% Sterling Silver",
                metalWeightGrams: item.metalWeightGrams,
                purchaseDate: new Date(),
                verificationUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/verify-certificate/${certNo}`,
                status: "ISSUED",
              },
            });
          }
        }
      }

      return order;
    });

    // 6. If Razorpay, initialize gateway order
    let razorpayOrderId = null;
    let razorpayKeyId = process.env.RAZORPAY_KEY_ID || "rzp_test_sample_key_id";

    if (paymentMethod === "RAZORPAY") {
      try {
        if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
          const rzp = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
          });

          const rzpOrder = await rzp.orders.create({
            amount: Math.round(grandTotal * 100), // in paise
            currency: "INR",
            receipt: newOrder.orderNumber,
            notes: { orderId: newOrder.id },
          });

          razorpayOrderId = rzpOrder.id;
        } else {
          razorpayOrderId = `order_sim_${Date.now()}`;
        }

        // Create Payment record
        await prisma.payment.create({
          data: {
            orderId: newOrder.id,
            paymentMethod: "RAZORPAY",
            status: "PENDING",
            amount: grandTotal,
            currency: "INR",
            razorpayOrderId,
          },
        });
      } catch (rzpErr) {
        console.error("Razorpay order creation error:", rzpErr);
        razorpayOrderId = `order_sim_${Date.now()}`;
      }
    }

    return NextResponse.json({
      success: true,
      orderId: newOrder.id,
      orderNumber: newOrder.orderNumber,
      paymentMethod,
      grandTotal,
      razorpayOrderId,
      razorpayKeyId,
      customer: {
        name: shippingAddress.fullName,
        email: shippingAddress.email,
        phone: shippingAddress.phone,
      },
    });
  } catch (error: any) {
    console.error("Order creation error:", error);
    return NextResponse.json({ error: error.message || "Failed to create order" }, { status: 500 });
  }
}
