import { PrismaClient } from "@prisma/client";
import bcryptjs from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting SM Jewellers database seed...");

  // 1. Clean existing records if any
  await prisma.auditLog.deleteMany();
  await prisma.supportMessage.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.reviewImage.deleteMany();
  await prisma.review.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.returnRequest.deleteMany();
  await prisma.shipmentEvent.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.silverCertificate.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.inventoryTransaction.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.couponUsage.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();
  await prisma.siteSetting.deleteMany();

  // 2. Admin & Demo Customer Users
  const adminPasswordHash = await bcryptjs.hash("Admin@SMJewellers2026!", 10);
  const adminUser = await prisma.user.create({
    data: {
      name: "SM Jewellers Super Admin",
      email: "admin@smjewellers.com",
      passwordHash: adminPasswordHash,
      phone: "+91 98765 43210",
      role: "SUPER_ADMIN",
    },
  });

  const customerPasswordHash = await bcryptjs.hash("Customer@123", 10);
  const demoCustomer = await prisma.user.create({
    data: {
      name: "Priya Sharma",
      email: "priya.sharma@example.com",
      passwordHash: customerPasswordHash,
      phone: "+91 98111 22334",
      role: "CUSTOMER",
      addresses: {
        create: [
          {
            type: "SHIPPING",
            fullName: "Priya Sharma",
            phone: "+91 98111 22334",
            addressLine1: "A-402, Royal Palms Residency",
            addressLine2: "Off MG Road, Indiranagar",
            landmark: "Near Metro Station",
            city: "Bengaluru",
            state: "Karnataka",
            postalCode: "560038",
            country: "India",
            isDefault: true,
          },
        ],
      },
    },
  });

  console.log("Users created: admin@smjewellers.com, priya.sharma@example.com");

  // 3. Categories
  const catArtificial = await prisma.category.create({
    data: {
      name: "Artificial Jewellery",
      slug: "artificial-jewellery",
      description: "Handcrafted fashion jewellery, bridal necklaces, party wear and statement accessories.",
      image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop",
      isSilverCategory: false,
      displayOrder: 1,
    },
  });

  const catSilver = await prisma.category.create({
    data: {
      name: "92.5 Sterling Silver",
      slug: "925-sterling-silver",
      description: "Authentic hallmarked 925 sterling silver jewellery certified for ultimate purity and durability.",
      image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=800&auto=format&fit=crop",
      isSilverCategory: true,
      displayOrder: 2,
    },
  });

  // Subcategories
  const subArtificialNecklace = await prisma.category.create({
    data: {
      name: "Necklaces & Chokers",
      slug: "artificial-necklaces",
      parentId: catArtificial.id,
      isSilverCategory: false,
      displayOrder: 1,
    },
  });

  const subArtificialEarrings = await prisma.category.create({
    data: {
      name: "Earrings & Jhumkas",
      slug: "artificial-earrings",
      parentId: catArtificial.id,
      isSilverCategory: false,
      displayOrder: 2,
    },
  });

  const subArtificialBridal = await prisma.category.create({
    data: {
      name: "Bridal Jewellery Sets",
      slug: "bridal-sets",
      parentId: catArtificial.id,
      isSilverCategory: false,
      displayOrder: 3,
    },
  });

  const subSilverRings = await prisma.category.create({
    data: {
      name: "925 Silver Rings",
      slug: "925-silver-rings",
      parentId: catSilver.id,
      isSilverCategory: true,
      displayOrder: 1,
    },
  });

  const subSilverNecklaces = await prisma.category.create({
    data: {
      name: "925 Silver Necklaces & Chains",
      slug: "925-silver-necklaces",
      parentId: catSilver.id,
      isSilverCategory: true,
      displayOrder: 2,
    },
  });

  const subSilverBracelets = await prisma.category.create({
    data: {
      name: "925 Silver Bracelets & Anklets",
      slug: "925-silver-bracelets",
      parentId: catSilver.id,
      isSilverCategory: true,
      displayOrder: 3,
    },
  });

  // 4. Products
  const productsData = [
    // 925 Silver Products
    {
      name: "Royal Solitaire 925 Sterling Silver Ring",
      slug: "royal-solitaire-925-sterling-silver-ring",
      description: "Exquisite AAA grade cubic zirconia solitaire mounted on authentic 92.5% sterling silver band. Rhodium plated for lifelong brilliance, tarnish resistance, and hypoallergenic comfort. Accompanied by official SM Jewellers certificate of purity.",
      shortDescription: "Certified 92.5 Sterling Silver with brilliant cut solitaire stone.",
      categoryId: subSilverRings.id,
      basePrice: 2899,
      mrp: 4499,
      discountPercent: 35,
      isSilverEligible: true,
      silverPurity: "92.5% Sterling Silver",
      metalWeightGrams: 4.8,
      material: "925 Sterling Silver, Cubic Zirconia",
      dimensions: "Band width: 2mm, Crown: 7mm",
      sku: "SMJ-SIL-RNG-001",
      barcode: "890123456701",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      stock: 45,
      images: [
        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=800&auto=format&fit=crop",
      ],
    },
    {
      name: "Celestial Moon Drop 925 Silver Necklace",
      slug: "celestial-moon-drop-925-silver-necklace",
      description: "Delicate crescent pendant sculpted in genuine 92.5 hallmark sterling silver with micro-pave crystals on an adjustable 16-18 inch cable chain. Hand-finished with anti-tarnish coating. Comes with purity certificate.",
      shortDescription: "Hallmarked 92.5 Silver crescent pendant with shimmering pave crystals.",
      categoryId: subSilverNecklaces.id,
      basePrice: 3499,
      mrp: 5499,
      discountPercent: 36,
      isSilverEligible: true,
      silverPurity: "92.5% Sterling Silver",
      metalWeightGrams: 7.2,
      material: "925 Sterling Silver",
      dimensions: "Chain length: 42cm + 5cm extension",
      sku: "SMJ-SIL-NCK-002",
      barcode: "890123456702",
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: true,
      stock: 30,
      images: [
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop",
      ],
    },
    {
      name: "Eternal Infinity 925 Silver Tennis Bracelet",
      slug: "eternal-infinity-925-silver-tennis-bracelet",
      description: "A continuous strand of claw-set sparkling simulated diamonds set in heavy 925 sterling silver. Features double safety clasp for security and luxurious everyday elegance.",
      shortDescription: "Certified 92.5 Sterling Silver tennis bracelet with double safety lock.",
      categoryId: subSilverBracelets.id,
      basePrice: 5999,
      mrp: 8999,
      discountPercent: 33,
      isSilverEligible: true,
      silverPurity: "92.5% Sterling Silver",
      metalWeightGrams: 14.5,
      material: "925 Sterling Silver",
      dimensions: "Length: 7.2 inches (18.3 cm)",
      sku: "SMJ-SIL-BRC-003",
      barcode: "890123456703",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      stock: 18,
      images: [
        "https://images.unsplash.com/photo-1611591475870-1369c0d38e78?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=800&auto=format&fit=crop",
      ],
    },
    {
      name: "Imperial Filigree 925 Silver Cocktail Ring",
      slug: "imperial-filigree-925-silver-cocktail-ring",
      description: "Vintage handcrafted statement ring in pure 925 sterling silver with intricate Indian filigree craftsmanship and bezel set emerald green cubic zirconia center stone.",
      shortDescription: "Heritage handcrafted filigree cocktail ring in 925 silver.",
      categoryId: subSilverRings.id,
      basePrice: 4299,
      mrp: 6499,
      discountPercent: 33,
      isSilverEligible: true,
      silverPurity: "92.5% Sterling Silver",
      metalWeightGrams: 9.8,
      material: "925 Sterling Silver, Emerald CZ",
      dimensions: "Motif size: 22mm x 18mm",
      sku: "SMJ-SIL-RNG-004",
      barcode: "890123456704",
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: false,
      stock: 22,
      images: [
        "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=800&auto=format&fit=crop",
      ],
    },
    // Artificial Jewellery Products
    {
      name: "Maharani Kundan & Pearl Choker Set",
      slug: "maharani-kundan-and-pearl-choker-set",
      description: "Opulent regal bridal choker necklace handcrafted with high-grade Kundan stones, emerald meenakari enamel work, and cascading freshwater shell pearls. Includes matching heavy jhumka earrings and maang tikka.",
      shortDescription: "Royal Kundan bridal choker set with earrings and maang tikka.",
      categoryId: subArtificialBridal.id,
      basePrice: 4999,
      mrp: 8999,
      discountPercent: 44,
      isSilverEligible: false, // NOT eligible for silver certificate
      material: "Brass Alloy, Polki Kundan, Shell Pearls, 22K Gold Plated",
      dimensions: "Choker width: 4.5cm, Earring length: 7cm",
      sku: "SMJ-ART-BDL-001",
      barcode: "890123456705",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      stock: 35,
      images: [
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800&auto=format&fit=crop",
      ],
    },
    {
      name: "Nawabi Temple Jhumka Earrings",
      slug: "nawabi-temple-jhumka-earrings",
      description: "Intricate South Indian temple style jhumkas featuring goddess Lakshmi motif, ruby red beads and bell droplets with antique matte gold finish. Lightweight alloy designed for day-long festive wear.",
      shortDescription: "Traditional antique gold finish temple jhumkas with ruby accents.",
      categoryId: subArtificialEarrings.id,
      basePrice: 1499,
      mrp: 2999,
      discountPercent: 50,
      isSilverEligible: false,
      material: "Copper-Brass Alloy, Antique Gold Micron Polish",
      dimensions: "Length: 6.5cm, Weight: 26g per pair",
      sku: "SMJ-ART-EAR-002",
      barcode: "890123456706",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      stock: 60,
      images: [
        "https://images.unsplash.com/photo-1630019852942-f89202989a59?q=80&w=800&auto=format&fit=crop",
      ],
    },
    {
      name: "Gulmohar Meenakari Choker Necklace",
      slug: "gulmohar-meenakari-choker-necklace",
      description: "Vibrant Jaipur floral meenakari artwork on premium alloy base, laced with pastel green beads and uncut glass stones. An essential centrepiece for sangeet and festive occasions.",
      shortDescription: "Artisanal hand-painted Meenakari floral choker necklace.",
      categoryId: subArtificialNecklace.id,
      basePrice: 2299,
      mrp: 3999,
      discountPercent: 42,
      isSilverEligible: false,
      material: "Hand-painted Meenakari Enamel, Gold Plated Alloy",
      dimensions: "Adjustable dori thread fits all neck sizes",
      sku: "SMJ-ART-NCK-003",
      barcode: "890123456707",
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      stock: 25,
      images: [
        "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?q=80&w=800&auto=format&fit=crop",
      ],
    },
    {
      name: "Gleaming Zirconia Statement Tennis Choker",
      slug: "gleaming-zirconia-statement-tennis-choker",
      description: "Modern high-glam party wear necklace featuring multi-row prong-set Austrian crystals with silver-tone rhodium polish. Designed to dazzle under cocktail lighting.",
      shortDescription: "Ultra-sparkle party wear crystal tennis choker necklace.",
      categoryId: subArtificialNecklace.id,
      basePrice: 1999,
      mrp: 3499,
      discountPercent: 43,
      isSilverEligible: false,
      material: "Rhodium Plated Brass, Austrian Crystals",
      dimensions: "Length: 35cm + 7cm adjustable",
      sku: "SMJ-ART-NCK-004",
      barcode: "890123456708",
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: false,
      stock: 40,
      images: [
        "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop",
      ],
    },
  ];

  let seededProducts = [];

  for (const item of productsData) {
    const { images, stock, ...productFields } = item;

    const product = await prisma.product.create({
      data: {
        ...productFields,
        images: {
          create: images.map((url, idx) => ({
            url,
            altText: `${item.name} view ${idx + 1}`,
            isPrimary: idx === 0,
            displayOrder: idx,
          })),
        },
        inventory: {
          create: {
            availableQty: stock,
            reservedQty: 0,
            soldQty: 5,
            returnedQty: 0,
            damagedQty: 0,
            lowStockThreshold: 5,
          },
        },
      },
    });

    // Log initial inventory transaction
    const inv = await prisma.inventory.findUnique({ where: { productId: product.id } });
    if (inv) {
      await prisma.inventoryTransaction.create({
        data: {
          inventoryId: inv.id,
          type: "PURCHASE",
          quantity: stock + 5,
          previousQty: 0,
          newQty: stock,
          reason: "Initial warehouse stock receipt",
          referenceId: "PO-SMJ-INITIAL",
          performedByUserId: adminUser.id,
        },
      });
    }

    seededProducts.push(product);
  }

  console.log(`Created ${seededProducts.length} jewellery products.`);

  // 5. Coupons
  await prisma.coupon.createMany({
    data: [
      {
        code: "SMFIRST10",
        discountType: "PERCENTAGE",
        discountValue: 10,
        minOrderValue: 1499,
        maxDiscountAmount: 1000,
        isFirstOrderOnly: true,
        isActive: true,
      },
      {
        code: "SILVER500",
        discountType: "FIXED",
        discountValue: 500,
        minOrderValue: 2999,
        isFirstOrderOnly: false,
        isActive: true,
      },
      {
        code: "WELCOME",
        discountType: "FIXED",
        discountValue: 200,
        minOrderValue: 999,
        isFirstOrderOnly: false,
        isActive: true,
      },
    ],
  });

  // 6. Site Settings
  const settings = [
    { key: "BUSINESS_NAME", value: "SM JEWELLERS", description: "Official Business Name" },
    { key: "FREE_SHIPPING_THRESHOLD", value: "1999", description: "Free shipping threshold in INR" },
    { key: "STANDARD_SHIPPING_CHARGE", value: "99", description: "Standard courier delivery fee in INR" },
    { key: "RETURN_WINDOW_DAYS", value: "7", description: "Allowable return request days post delivery" },
    { key: "SUPPORT_EMAIL", value: "support@smjewellers.com", description: "Customer care email" },
    { key: "SUPPORT_PHONE", value: "+91 98765 43210", description: "Customer care phone / WhatsApp" },
    { key: "GSTIN", value: "29AAAAA0000A1Z5", description: "GST Identification Number" },
  ];

  for (const s of settings) {
    await prisma.siteSetting.create({ data: s });
  }

  // 7. Seed Sample Order with 925 Silver product + Issued Purity Certificate
  const silverRingProduct = seededProducts.find((p) => p.sku === "SMJ-SIL-RNG-001")!;
  const sampleOrderNumber = "SMJ-2026-88192";
  const sampleCertNumber = "SMJ-CERT-2026-88192";
  const sampleInvoiceNumber = "INV-SMJ-2026-88192";

  const order = await prisma.order.create({
    data: {
      orderNumber: sampleOrderNumber,
      userId: demoCustomer.id,
      status: "DELIVERED",
      paymentMethod: "RAZORPAY",
      paymentStatus: "PAID",
      subtotal: 2899,
      discountAmount: 200,
      shippingCharge: 0,
      taxAmount: 80.97, // 3% GST standard on jewellery
      grandTotal: 2779.97,
      couponCode: "WELCOME",
      shippingAddressJson: JSON.stringify({
        fullName: "Priya Sharma",
        phone: "+91 98111 22334",
        addressLine1: "A-402, Royal Palms Residency",
        addressLine2: "Off MG Road, Indiranagar",
        landmark: "Near Metro Station",
        city: "Bengaluru",
        state: "Karnataka",
        postalCode: "560038",
        country: "India",
      }),
      billingAddressJson: JSON.stringify({
        fullName: "Priya Sharma",
        phone: "+91 98111 22334",
        addressLine1: "A-402, Royal Palms Residency",
        addressLine2: "Off MG Road, Indiranagar",
        landmark: "Near Metro Station",
        city: "Bengaluru",
        state: "Karnataka",
        postalCode: "560038",
        country: "India",
      }),
      awbNumber: "ECOM991028374",
      courierName: "Ecom Express",
      trackingUrl: "https://ecomexpress.in/tracking/?awb=ECOM991028374",
      items: {
        create: [
          {
            productId: silverRingProduct.id,
            productName: silverRingProduct.name,
            productSku: silverRingProduct.sku,
            productImage: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=800&auto=format&fit=crop",
            unitPrice: 2899,
            quantity: 1,
            totalPrice: 2899,
            isSilverEligible: true,
            silverPurity: "92.5% Sterling Silver",
            metalWeightGrams: 4.8,
          },
        ],
      },
    },
    include: { items: true },
  });

  // Create payment record
  await prisma.payment.create({
    data: {
      orderId: order.id,
      paymentMethod: "RAZORPAY",
      status: "SUCCESS",
      amount: 2779.97,
      currency: "INR",
      razorpayOrderId: "order_mock_rzp_99210",
      razorpayPaymentId: "pay_mock_rzp_99210",
      razorpaySignature: "mock_signature_verified_ok",
    },
  });

  // Create Invoice
  await prisma.invoice.create({
    data: {
      invoiceNumber: sampleInvoiceNumber,
      orderId: order.id,
      subtotal: 2899,
      discountAmount: 200,
      shippingCharge: 0,
      taxAmount: 80.97,
      grandTotal: 2779.97,
      status: "ISSUED",
    },
  });

  // Create 925 Silver Certificate for the eligible item
  const orderItem = order.items[0];
  await prisma.silverCertificate.create({
    data: {
      certificateNumber: sampleCertNumber,
      orderId: order.id,
      orderItemId: orderItem.id,
      productId: silverRingProduct.id,
      customerName: "Priya Sharma",
      productName: silverRingProduct.name,
      productSku: silverRingProduct.sku,
      silverPurity: "92.5% Sterling Silver",
      metalWeightGrams: 4.8,
      purchaseDate: new Date(),
      verificationUrl: `http://localhost:3000/verify-certificate/${sampleCertNumber}`,
      status: "ISSUED",
      issuedByUserId: adminUser.id,
    },
  });

  // Shipment & Events
  const shipment = await prisma.shipment.create({
    data: {
      orderId: order.id,
      courierPartner: "ECOM_EXPRESS",
      awbNumber: "ECOM991028374",
      trackingNumber: "ECOM991028374",
      status: "DELIVERED",
      currentLocation: "Bengaluru Hub",
      events: {
        create: [
          {
            status: "MANIFESTED",
            location: "SM Jewellers Warehouse, Mumbai",
            description: "Shipment manifested and ready for pickup",
            eventTime: new Date(Date.now() - 3 * 86400000),
          },
          {
            status: "IN_TRANSIT",
            location: "Pune Sorting Center",
            description: "Package forwarded to destination hub",
            eventTime: new Date(Date.now() - 2 * 86400000),
          },
          {
            status: "OUT_FOR_DELIVERY",
            location: "Bengaluru Indiranagar Facility",
            description: "Out for delivery with courier associate",
            eventTime: new Date(Date.now() - 86400000),
          },
          {
            status: "DELIVERED",
            location: "Customer Doorstep, Bengaluru",
            description: "Delivered to recipient with digital signature",
            eventTime: new Date(Date.now() - 10000000),
          },
        ],
      },
    },
  });

  // Sample Review
  await prisma.review.create({
    data: {
      productId: silverRingProduct.id,
      userId: demoCustomer.id,
      orderId: order.id,
      rating: 5,
      title: "Breathtaking sparkle and genuine 925 silver certificate!",
      comment: "The ring exceeded all my expectations. The 92.5 hallmark certificate QR code scanned instantly and verified on the SM Jewellers website. Packaging is worthy of an international luxury brand.",
      isVerifiedPurchase: true,
      status: "APPROVED",
    },
  });

  console.log("Database seeded successfully with realistic products, certificate, order and reviews.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
