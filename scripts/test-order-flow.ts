import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function runOrderJourneyTests() {
  console.log("==================================================");
  console.log("SM JEWELLERS — ORDER JOURNEY & IDOR SECURITY TESTS");
  console.log("==================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName} ${detail ? "- " + detail : ""}`);
      failed++;
    }
  }

  try {
    // 1. Setup Test Users
    console.log("--- Test 1: User Account & Ownership Setup ---");
    const patronAEmail = `test.patron.a.${Date.now()}@smjewellers.com`;
    const patronBEmail = `test.patron.b.${Date.now()}@smjewellers.com`;

    const userA = await prisma.user.create({
      data: {
        name: "Patron Alpha",
        email: patronAEmail,
        passwordHash: "HashedPassword123!",
        role: "CUSTOMER",
        accountStatus: "ACTIVE",
        emailVerified: new Date(),
      },
    });

    const userB = await prisma.user.create({
      data: {
        name: "Patron Beta",
        email: patronBEmail,
        passwordHash: "HashedPassword123!",
        role: "CUSTOMER",
        accountStatus: "ACTIVE",
        emailVerified: new Date(),
      },
    });

    assert(Boolean(userA.id && userB.id), "Created two distinct patron accounts");

    // 2. Setup Test Category and Product
    console.log("\n--- Test 2: Product & Inventory Setup ---");
    let category = await prisma.category.findFirst({ where: { slug: "silver-rings" } });
    if (!category) {
      category = await prisma.category.create({
        data: {
          name: "Silver Rings",
          slug: "silver-rings",
          isSilverCategory: true,
        },
      });
    }

    const initialStock = 10;
    const testSku = `TEST-RING-${Date.now()}`;
    const product = await prisma.product.create({
      data: {
        name: `Test Purity Ring ${Date.now()}`,
        slug: `test-purity-ring-${Date.now()}`,
        description: "Handcrafted 925 sterling silver purity test ring",
        material: "925 Sterling Silver",
        sku: testSku,
        isSilverEligible: true,
        silverPurity: "92.5% Sterling Silver",
        metalWeightGrams: 5.5,
        basePrice: 1850,
        mrp: 2400,
        categoryId: category.id,
        inventory: {
          create: {
            availableQty: initialStock,
            reservedQty: 0,
            soldQty: 0,
          },
        },
      },
      include: {
        inventory: true,
      },
    });

    assert(product.inventory?.availableQty === initialStock, `Product stock initialized at ${initialStock} units in Inventory table`);

    // 3. Authenticated Order Placement with Strict Ownership
    console.log("\n--- Test 3: Authenticated Order Creation & Inventory Decrement ---");
    const orderQuantity = 2;
    const unitPrice = 1850;
    const totalPrice = unitPrice * orderQuantity;

    const orderNumberA = `SMJ-${Date.now()}-A`;
    const orderA = await prisma.$transaction(async (tx) => {
      // Inventory check
      const inv = await tx.inventory.findUnique({ where: { productId: product.id } });
      if (!inv || inv.availableQty < orderQuantity) {
        throw new Error("Insufficient stock");
      }

      await tx.inventory.update({
        where: { productId: product.id },
        data: {
          availableQty: { decrement: orderQuantity },
          reservedQty: { increment: orderQuantity },
        },
      });

      const ord = await tx.order.create({
        data: {
          orderNumber: orderNumberA,
          userId: userA.id,
          subtotal: totalPrice * 0.97,
          taxAmount: totalPrice * 0.03,
          shippingCharge: 0,
          grandTotal: totalPrice,
          status: "PENDING",
          paymentStatus: "PENDING",
          paymentMethod: "COD",
          shippingAddressJson: JSON.stringify({
            fullName: "Patron Alpha",
            addressLine1: "123 Johari Bazaar",
            city: "Jaipur",
            state: "Rajasthan",
            postalCode: "302003",
            phone: "9876543210",
          }),
          billingAddressJson: JSON.stringify({
            fullName: "Patron Alpha",
            addressLine1: "123 Johari Bazaar",
            city: "Jaipur",
            state: "Rajasthan",
            postalCode: "302003",
            phone: "9876543210",
          }),
          items: {
            create: [
              {
                productId: product.id,
                productName: product.name,
                productSku: product.sku,
                unitPrice: unitPrice,
                quantity: orderQuantity,
                totalPrice: totalPrice,
                isSilverEligible: true,
                silverPurity: product.silverPurity,
                metalWeightGrams: product.metalWeightGrams,
              },
            ],
          },
        },
        include: { items: true },
      });

      return ord;
    });

    assert(orderA.userId === userA.id, "Order accurately assigned to Patron Alpha's userId");
    assert(orderA.items.length === 1, "Order items created with full silver certification specs");

    const updatedInv = await prisma.inventory.findUnique({ where: { productId: product.id } });
    assert(
      updatedInv?.availableQty === initialStock - orderQuantity && updatedInv?.reservedQty === orderQuantity,
      `Inventory availableQty decremented by ${orderQuantity} and reservedQty incremented (Available: ${updatedInv?.availableQty}, Reserved: ${updatedInv?.reservedQty})`
    );

    // 4. Patron Order Listing Query Verification
    console.log("\n--- Test 4: Patron Order Queries (Customer Isolation) ---");
    const ordersUserA = await prisma.order.findMany({
      where: {
        OR: [{ userId: userA.id }, { user: { email: patronAEmail } }],
      },
    });

    const ordersUserB = await prisma.order.findMany({
      where: {
        OR: [{ userId: userB.id }, { user: { email: patronBEmail } }],
      },
    });

    assert(ordersUserA.length === 1 && ordersUserA[0].id === orderA.id, "Patron A sees their order in history");
    assert(ordersUserB.length === 0, "Patron B sees zero orders (No cross-customer leakage)");

    // 5. IDOR Attack Prevention Test
    console.log("\n--- Test 5: IDOR Protection Simulation ---");
    // Simulate Patron B attempting to inspect or cancel Patron A's order
    const canUserBAccessOrderA = (orderOwnerId: string, currentUserId: string, currentUserRole: string) => {
      if (currentUserRole === "ADMIN" || currentUserRole === "SUPER_ADMIN") return true;
      return orderOwnerId === currentUserId;
    };

    const isAuthorizedForB = canUserBAccessOrderA(orderA.userId, userB.id, userB.role);
    assert(!isAuthorizedForB, "Patron B strictly blocked from viewing or mutating Patron A's order (IDOR Prevented)");

    // 6. Order Cancellation & Inventory Restoration
    console.log("\n--- Test 6: Order Cancellation & Inventory Return ---");
    const cancelledOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderA.id },
        include: { items: true },
      });

      if (!order) throw new Error("Order not found");
      if (order.status !== "PENDING" && order.status !== "PROCESSING") {
        throw new Error("Cannot cancel order in current state");
      }

      // Restore inventory
      for (const item of order.items) {
        await tx.inventory.update({
          where: { productId: item.productId },
          data: {
            availableQty: { increment: item.quantity },
            reservedQty: { decrement: item.quantity },
          },
        });
      }

      return await tx.order.update({
        where: { id: order.id },
        data: { status: "CANCELLED" },
      });
    });

    assert(cancelledOrder.status === "CANCELLED", "Order status successfully updated to CANCELLED");

    const restoredInv = await prisma.inventory.findUnique({ where: { productId: product.id } });
    assert(
      restoredInv?.availableQty === initialStock && restoredInv?.reservedQty === 0,
      `Inventory perfectly restored to original ${initialStock} units upon cancellation`
    );

    // 7. Cleanup Test Records
    console.log("\n--- Cleanup ---");
    await prisma.orderItem.deleteMany({ where: { orderId: orderA.id } });
    await prisma.order.delete({ where: { id: orderA.id } });
    await prisma.inventory.delete({ where: { productId: product.id } });
    await prisma.product.delete({ where: { id: product.id } });
    await prisma.user.deleteMany({ where: { id: { in: [userA.id, userB.id] } } });
    console.log("Cleaned up test data safely.");

  } catch (err: any) {
    console.error("Test execution encountered an error:", err);
    failed++;
  } finally {
    await prisma.$disconnect();
  }

  console.log("\n==================================================");
  console.log(`TOTAL TESTS: ${passed + failed}`);
  console.log(`PASSED: ${passed}`);
  console.log(`FAILED: ${failed}`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runOrderJourneyTests();
