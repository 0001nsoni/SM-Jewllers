import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { formatPrice, formatDate } from "./utils";

export interface CertificatePDFData {
  certificateNumber: string;
  customerName: string;
  orderNumber: string;
  productName: string;
  productSku: string;
  silverPurity: string;
  metalWeightGrams: number | null;
  issueDate: Date | string;
  purchaseDate: Date | string;
  verificationUrl: string;
  status: string;
}

export async function generateSilverCertificatePDF(data: CertificatePDFData): Promise<Buffer> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const qrDataUrl = await QRCode.toDataURL(data.verificationUrl, {
    width: 250,
    margin: 1,
    color: {
      dark: "#102C29",
      light: "#FFFFFF",
    },
  });

  // Background Ivory
  doc.setFillColor(245, 240, 231);
  doc.rect(0, 0, 210, 297, "F");

  // Outer Gold Border
  doc.setDrawColor(198, 164, 108);
  doc.setLineWidth(1.5);
  doc.rect(10, 10, 190, 277);

  // Inner Fine Border
  doc.setLineWidth(0.5);
  doc.rect(13, 13, 184, 271);

  // Brand Header
  doc.setTextColor(16, 44, 41); // Emerald
  doc.setFont("times", "bold");
  doc.setFontSize(26);
  doc.text("SM JEWELLERS", 105, 32, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(198, 164, 108); // Gold
  doc.text("HAUTE JOAILLERIE & STERLING SILVER ATELIER", 105, 38, { align: "center" });

  doc.setFont("times", "italic");
  doc.setFontSize(16);
  doc.setTextColor(16, 44, 41);
  doc.text("Certificate of Authenticity & Purity", 105, 52, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`CERTIFICATE NUMBER: ${data.certificateNumber}`, 105, 60, { align: "center" });

  // Purity Guarantee Banner
  doc.setFillColor(16, 44, 41);
  doc.rect(25, 68, 160, 12, "F");
  doc.setTextColor(245, 240, 231);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("GUARANTEED 92.5% HALLMARKED STERLING SILVER", 105, 76, { align: "center" });

  // Specification Details Box
  doc.setDrawColor(198, 164, 108);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(25, 88, 160, 115, 3, 3, "FD");

  doc.setTextColor(50, 50, 50);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  const startY = 102;
  const lineGap = 11;

  const rows = [
    ["Issued To (Patron):", data.customerName],
    ["Order Reference:", data.orderNumber],
    ["Jewellery Piece:", data.productName],
    ["Product SKU:", data.productSku],
    ["Certified Metal Purity:", data.silverPurity || "92.5% Sterling Silver"],
    ["Net Precious Weight:", data.metalWeightGrams ? `${data.metalWeightGrams} Grams` : "Standard Hallmark"],
    ["Purchase Date:", formatDate(data.purchaseDate)],
    ["Certificate Issue Date:", formatDate(data.issueDate)],
    ["Registry Status:", data.status.toUpperCase()],
  ];

  rows.forEach((r, idx) => {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(16, 44, 41);
    doc.text(r[0], 35, startY + idx * lineGap);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(50, 50, 50);
    doc.text(String(r[1]), 95, startY + idx * lineGap);
  });

  // QR Verification Code
  doc.addImage(qrDataUrl, "PNG", 35, 215, 38, 38);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(16, 44, 41);
  doc.text("INSTANT DIGITAL VERIFICATION", 82, 224);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text(
    "Scan this security code with any smartphone to inspect\nthe cryptographic purity ledger and certificate record.",
    82,
    230
  );

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(120, 120, 120);
  doc.text(`Direct link: ${data.verificationUrl}`, 82, 244);

  // Signatures
  doc.setDrawColor(198, 164, 108);
  doc.line(145, 245, 185, 245);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(16, 44, 41);
  doc.text("SM JEWELLERS ATELIER", 145, 249);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.text("Authorized Assayer & Gemologist", 145, 253);

  // Footer
  doc.setFontSize(7);
  doc.setTextColor(120, 120, 120);
  doc.text("SM JEWELLERS ATELIER • COMMERCIAL STREET, BENGALURU • PURITY VERIFIED", 105, 274, {
    align: "center",
  });

  return Buffer.from(doc.output("arraybuffer"));
}

export interface InvoiceItemData {
  name: string;
  sku: string;
  hsnCode?: string;
  metalWeightGrams?: number | null;
  silverPurity?: string | null;
  makingCharges?: number;
  quantity: number;
  unitPrice: number;
  taxableAmount?: number;
  gstRate?: number;
  cgst?: number;
  sgst?: number;
  igst?: number;
  totalPrice: number;
}

export interface InvoicePDFData {
  invoiceNumber: string;
  orderNumber: string;
  orderDate: Date | string;
  customerName: string;
  shippingAddress: any;
  items: InvoiceItemData[];
  subtotal: number;
  discountAmount: number;
  shippingCharge: number;
  taxAmount: number;
  grandTotal: number;
  paymentMethod: string;
  paymentStatus: string;
  isInterState?: boolean;
  cgstAmount?: number;
  sgstAmount?: number;
  igstAmount?: number;
}

export function generateInvoicePDF(data: InvoicePDFData): Buffer {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Header Banner
  doc.setFillColor(16, 44, 41); // Emerald #102C29
  doc.rect(0, 0, 210, 36, "F");

  doc.setTextColor(245, 240, 231);
  doc.setFont("times", "bold");
  doc.setFontSize(22);
  doc.text("SM JEWELLERS", 15, 20);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(198, 164, 108); // Gold
  doc.text("TAX INVOICE & RETAIL COMPLIANCE STATEMENT", 15, 26);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(245, 240, 231);
  doc.text(`INVOICE: ${data.invoiceNumber}`, 195, 18, { align: "right" });

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(`DATE: ${formatDate(data.orderDate)}`, 195, 25, { align: "right" });

  // Seller Details
  doc.setTextColor(50, 50, 50);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("SOLD BY / REGISTERED ATELIER:", 15, 44);
  doc.setFont("helvetica", "normal");
  doc.text("SM JEWELLERS PVT. LTD.", 15, 49);
  doc.text("Johari Bazaar, Jaipur, Rajasthan - 302003, India", 15, 53);
  doc.text("GSTIN: 08AAAAA1234A1Z5 | PAN: AAAAA1234A", 15, 57);
  doc.text("State: Rajasthan (Code: 08) | Place of Supply: Inter/Intra State", 15, 61);

  // Customer Details
  doc.setFont("helvetica", "bold");
  doc.text("BILLED & SHIPPED TO:", 110, 44);
  doc.setFont("helvetica", "normal");
  doc.text(data.customerName, 110, 49);
  if (data.shippingAddress) {
    doc.text(data.shippingAddress.addressLine1 || "", 110, 53);
    doc.text(
      `${data.shippingAddress.city || ""}, ${data.shippingAddress.state || ""} - ${data.shippingAddress.postalCode || ""}`,
      110,
      57
    );
    doc.text(`Phone: ${data.shippingAddress.phone || ""}`, 110, 61);
  }

  // Items Table Header
  const tableY = 68;
  doc.setFillColor(245, 240, 231);
  doc.rect(15, tableY, 180, 8, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(16, 44, 41);
  doc.text("ITEM / SPECIFICATION", 18, tableY + 5.5);
  doc.text("HSN", 78, tableY + 5.5);
  doc.text("WEIGHT", 98, tableY + 5.5);
  doc.text("QTY", 122, tableY + 5.5, { align: "center" });
  doc.text("RATE (₹)", 148, tableY + 5.5, { align: "right" });
  doc.text("TOTAL (₹)", 190, tableY + 5.5, { align: "right" });

  let curY = tableY + 13;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(40, 40, 40);

  data.items.forEach((item) => {
    const isSilver = item.silverPurity || (item.hsnCode && item.hsnCode.startsWith("7113"));
    const hsn = item.hsnCode || (isSilver ? "71131120" : "71171990");
    const weightText = item.metalWeightGrams ? `${item.metalWeightGrams}g` : "-";

    doc.setFont("helvetica", "bold");
    doc.text(`${item.name}`, 18, curY);
    doc.setFont("helvetica", "normal");
    doc.text(`SKU: ${item.sku}`, 18, curY + 4);

    doc.text(hsn, 78, curY);
    doc.text(weightText, 98, curY);
    doc.text(String(item.quantity), 122, curY, { align: "center" });
    doc.text(formatPrice(item.unitPrice), 148, curY, { align: "right" });
    doc.text(formatPrice(item.totalPrice), 190, curY, { align: "right" });

    curY += 9;
  });

  // Totals Area
  curY = Math.max(curY + 4, 155);
  doc.setDrawColor(200, 200, 200);
  doc.line(15, curY, 195, curY);

  curY += 6;
  doc.setFontSize(8);
  doc.text("Taxable Jewellery Subtotal:", 135, curY);
  doc.text(formatPrice(data.subtotal), 190, curY, { align: "right" });

  if (data.discountAmount > 0) {
    curY += 5;
    doc.setTextColor(0, 128, 0);
    doc.text("Promotional Discount:", 135, curY);
    doc.text(`-${formatPrice(data.discountAmount)}`, 190, curY, { align: "right" });
    doc.setTextColor(40, 40, 40);
  }

  curY += 5;
  doc.text("Insured Express Shipping:", 135, curY);
  doc.text(data.shippingCharge === 0 ? "FREE" : formatPrice(data.shippingCharge), 190, curY, {
    align: "right",
  });

  // GST Breakdown
  const isInter = data.isInterState ?? true;
  if (isInter) {
    curY += 5;
    doc.text("IGST (3.0%):", 135, curY);
    doc.text(formatPrice(data.igstAmount ?? data.taxAmount), 190, curY, { align: "right" });
  } else {
    curY += 5;
    doc.text("CGST (1.5%):", 135, curY);
    doc.text(formatPrice(data.cgstAmount ?? (data.taxAmount / 2)), 190, curY, { align: "right" });

    curY += 5;
    doc.text("SGST (1.5%):", 135, curY);
    doc.text(formatPrice(data.sgstAmount ?? (data.taxAmount / 2)), 190, curY, { align: "right" });
  }

  curY += 7;
  doc.setFillColor(16, 44, 41);
  doc.rect(125, curY - 4.5, 70, 8.5, "F");
  doc.setTextColor(245, 240, 231);
  doc.setFont("helvetica", "bold");
  doc.text("TOTAL INVOICE AMOUNT:", 128, curY + 1);
  doc.text(formatPrice(data.grandTotal), 190, curY + 1, { align: "right" });

  // Payment Status Box
  doc.setTextColor(50, 50, 50);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.text(`Payment Method: ${data.paymentMethod}`, 15, curY - 5);
  doc.text(`Payment Status: ${data.paymentStatus}`, 15, curY);
  doc.text(`Order Reference: ${data.orderNumber}`, 15, curY + 5);

  // Statutory Disclosures & HSN Reference Box
  doc.setDrawColor(210, 210, 210);
  doc.rect(15, 230, 180, 28);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(16, 44, 41);
  doc.text("STATUTORY HSN & TAX CLASSIFICATION SUMMARY:", 18, 235);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(90, 90, 90);
  doc.text("• HSN 71131120: Articles of Jewellery and parts thereof, of Silver, whether or not plated or clad with other precious metal (GST: 3%).", 18, 240);
  doc.text("• HSN 71171990: Imitation and Artificial Jewellery of base metal, brass, or alloy, whether or not plated (GST: applicable rate).", 18, 245);
  doc.text("• Silver value is computed from live Jaipur bullion rates; pure silver content conforms to 92.5% purity hallmarking specifications.", 18, 250);
  doc.text("• This is an authentic computer-generated GST tax invoice and requires no physical signature under Indian Information Technology Act.", 18, 255);

  // Footer notes
  doc.setFontSize(7);
  doc.setTextColor(120, 120, 120);
  doc.text(
    "SM JEWELLERS ATELIER • JOHARI BAZAAR, JAIPUR, RAJASTHAN • PURITY VERIFIED",
    105,
    275,
    { align: "center" }
  );

  return Buffer.from(doc.output("arraybuffer"));
}
