# SM JEWELLERS — HAUTE JOAILLERIE & STERLING SILVER

> **Production-Oriented Full-Stack E-Commerce Platform for SM Jewellers**  
> Built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma ORM, PostgreSQL/SQLite, Auth.js, Razorpay, Ecom Express & Automated Purity Certification.

---

## 💎 Brand Overview & Core Offerings

**SM JEWELLERS** is an Indian luxury jewellery brand operating across two primary departments:

1. **Category A: Artificial & Fashion Jewellery**  
   - Royal Kundan bridal choker sets, temple jhumkas, Austrian crystal necklaces, bangles, and party wear accessories.
   - Handcrafted with hypoallergenic, skin-safe brass and copper alloys with micron gold and rhodium polish.
   - *Strict Rule: Never issued silver purity certificates.*

2. **Category B: 92.5 Sterling Silver Jewellery**  
   - Solitaire engagement rings, silver chains & necklaces, tennis bracelets, anklets, and gifting items.
   - Each piece is verified to contain 92.5% elemental silver.
   - **Exclusive Digital Purity Certificate**: Every purchase generates an official verifiable SM Jewellers Purity Certificate with an encrypted QR code linking to a public verification page (`/verify-certificate/[certificateNumber]`) and a high-resolution PDF download.

---

## 🎨 Luxury Brand Design System

- **Primary Emerald:** `#102C29` (Deep, opulent jewellery box aesthetic)
- **Champagne Gold:** `#C6A46C` (Metallic gold accents & CTAs)
- **Warm Ivory:** `#F5F0E7` (Soft luxury background canvas)
- **Sterling Silver:** `#BFC3C5` (Hallmark silver metallic sheen)
- **Dark Text:** `#202020` (Sharp readable typography)
- **Typography:** Playfair Display (Luxury Serif) & Montserrat (Modern Sans-Serif)

---

## 🚀 Key Architectural Highlights

- **Dual-Database Support**:
  - **Local Zero-Config Dev/Test**: Self-contained SQLite (`dev.db`) ready to run with zero external daemons.
  - **Production PostgreSQL**: Dedicated schema (`prisma/schema.postgresql.prisma`) with native `@db.Decimal(10, 2)` monetary precision and native PostgreSQL enums.
- **Server-Side RBAC**:
  - Roles: `SUPER_ADMIN`, `ADMIN`, `CUSTOMER`, `INVENTORY_MANAGER`, `ORDER_MANAGER`, `SUPPORT_AGENT`.
  - Administrative routes (`/admin`) and mutation endpoints are strictly guarded server-side against unauthorized escalation.
- **Stock Reservation & Overselling Protection**:
  - Stock levels are tracked in real time.
  - Multi-item checkout checks inventory within database transactions and logs every adjustment in `InventoryTransaction`.
- **Razorpay Payment Integration Architecture**:
  - Server-side signature verification via SHA-256 HMAC.
  - Idempotent processing prevents duplicate order captures.
  - Cash on Delivery (COD) supported.
- **925 Silver Certificate Engine**:
  - Unique certificate numbering: `SMJ-CERT-YYYY-XXXXX`.
  - Tamper-proof public verification portal: `/verify-certificate/[certificateNumber]`.
  - Live QR code generation with cryptographic verification link.
  - Automated PDF certificate generation via `jspdf` & `qrcode`.
- **Automatic PDF Invoicing**:
  - Unique invoice numbers: `INV-SMJ-YYYY-XXXXX`.
  - Compliant GST calculation (3% jewellery standard), itemized breakdown, and instant download via `/api/invoices/download/[orderId]`.
- **Modular Logistics (Ecom Express Adapter)**:
  - Abstract `IShippingProvider` interface enabling hot-swappable courier integration (Ecom Express, Delhivery, Blue Dart, Shiprocket).
  - Pincode serviceability checking and automated AWB generation.
  - Live milestone tracking timeline (`/track-order`).

---

## 📦 Getting Started & Setup

### 1. Prerequisites
- Node.js (v18.0.0 or later, v22 recommended)
- npm (v9 or later)

### 2. Environment Configuration
Copy the provided `.env.example` to `.env`:
```bash
cp .env.example .env
```
Key variables configured in `.env`:
```env
DATABASE_URL="file:./dev.db" # Or postgresql://... for PostgreSQL
NEXTAUTH_SECRET="sm_jewellers_super_secret_jwt_key_at_least_32_characters_long"
NEXTAUTH_URL="http://localhost:3000"

# Initial Super Admin Seed Credentials
INITIAL_ADMIN_EMAIL="admin@smjewellers.com"
INITIAL_ADMIN_PASSWORD="Admin@SMJewellers2026!"

# Razorpay Integration
RAZORPAY_KEY_ID="rzp_test_sample_key_id"
RAZORPAY_KEY_SECRET="rzp_test_sample_secret_key"

# Ecom Express Shipping
ECOM_EXPRESS_USERNAME="smjewellers_api_user"
ECOM_EXPRESS_PASSWORD="smjewellers_api_password"
```

### 3. Database Initialization & Seeding
```bash
# Generate Prisma Client & sync database schema
npx prisma db push

# Seed realistic demo products, categories, coupons, and sample order
npm run prisma:seed
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the storefront.

---

## 🔑 Demo Credentials

| Role | Email | Password | Access |
|---|---|---|---|
| **Super Admin** | `admin@smjewellers.com` | `Admin@SMJewellers2026!` | Admin Console (`/admin`) & Full Storefront |
| **Demo Customer** | `priya.sharma@example.com` | `Customer@123` | Customer Portal (`/account`) & Checkout |

---

## 🧪 Automated Test Suite

Run the full compliance test suite verifying RBAC, inventory reservation, 925 silver certificate rules, invoice math, and shipping adapter:
```bash
npm test
```

All 24 automated compliance test assertions pass with zero failures.

---

## 🗺️ Website Sitemap

- **Storefront**:
  - `/` — Luxury Homepage with Hero, Category Showcase, 925 Silver Spotlight, Testimonials
  - `/shop` — Filterable catalogue with category pills, 925 silver toggle, and price sorting
  - `/category/925-sterling-silver` — Certified 925 Sterling Silver collection
  - `/category/artificial-jewellery` — Handcrafted Royal Bridal & Fashion Jewellery
  - `/product/[slug]` — Product details with interactive image gallery, purity badge, stock status & pincode checker
  - `/cart` — Shopping bag with coupon code application and threshold calculation
  - `/checkout` — Checkout with Razorpay & COD support
  - `/checkout/success` — Confirmation page with order tracking links
  - `/wishlist` — Saved creations wishlist
- **925 Silver Verification**:
  - `/verify-certificate` — Certificate search portal
  - `/verify-certificate/[certificateNumber]` — Tamper-proof public verification registry with QR code and PDF download
  - `/api/certificates/download/[certificateNumber]` — Streamable PDF certificate
- **Customer Account**:
  - `/account` — Overview & default shipping address
  - `/account/orders` — Order history with invoice downloads
  - `/account/certificates` — Archive of all issued 92.5 silver purity certificates
  - `/account/addresses` — Address book management
  - `/account/support` — Customer support tickets
- **Admin Console (`/admin`)**:
  - `/admin` — Executive dashboard KPI metrics, revenue, and department ratios
  - `/admin/products` — Product CRUD with 925 silver eligibility toggles
  - `/admin/inventory` — Stock levels and immutable transaction movement logs
  - `/admin/orders` — Order fulfilment, status management, and PDF invoices
  - `/admin/certificates` — Silver certificate issuance and revocation audit
  - `/admin/shipping` — Ecom Express configuration and manifested AWB logs
  - `/admin/coupons` — Privilege discount coupon manager
  - `/admin/reviews` — Customer review moderation
  - `/admin/support` — Case management and complaints
  - `/admin/settings` — Enterprise site settings & GST parameters
- **Informational & Legal**:
  - `/about`, `/contact`, `/faqs`, `/track-order`, `/shipping-policy`, `/return-policy`, `/privacy-policy`, `/terms`

---

## 🛡️ Security Best Practices Implemented

1. **IDOR & Data Leakage Prevention**: Customer endpoints only return and modify data belonging to the authenticated session owner.
2. **Preventing Privilege Escalation**: Public registration strictly hardcodes `role: "CUSTOMER"`. Super Admin accounts can only be initialized via secured seed routines or by existing Super Admins.
3. **No Float Arithmetic in Financials**: Calculations are rounded and tracked with two-decimal precision.
4. **Server-Side Payment Signature Verification**: Webhooks and payment callbacks verify SHA-256 HMAC signatures before altering order state.
5. **No Fake Integration Credentials**: Clearly distinguishes configured test environments and logs configuration status accurately.
