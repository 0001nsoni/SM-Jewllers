# SM JEWELLERS — HAUTE JOAILLERIE & STERLING SILVER

> **Production-Oriented Full-Stack E-Commerce Platform for SM Jewellers**  
> Built with Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Prisma ORM (SQLite / PostgreSQL), NextAuth.js, Razorpay, Cloudflare Turnstile, Brevo, MSG91, Nebula Metals, and Automated Purity Certification.

---

## 💎 1. Project Overview

**SM JEWELLERS** is a premier luxury jewellery atelier and e-commerce platform designed specifically for the discerning Indian market. The brand balances timeless heritage with cutting-edge digital craftsmanship, offering authentic jewellery across two strictly segregated departments:

1. **Category A: Artificial & Fashion Jewellery**
   - High-fashion statement necklaces, bridal sets, Austrian crystal chokers, temple jhumkas, and daily wear accessories.
   - Handcrafted with hypoallergenic, skin-safe brass and copper alloys with micron gold and rhodium polish.
   - *Statutory Rule:* Never advertised as precious metal and strictly prohibited from receiving silver purity certificates (HSN `71171990`).

2. **Category B: 92.5 Sterling Silver Jewellery**
   - Hallmarked solitaire rings, chains, necklaces, pendants, kada bracelets, anklets, and bespoke gifting items.
   - Guaranteed minimum 92.5% elemental silver content (`925` hallmark).
   - **Exclusive Digital Purity Certificate Engine**: Every individual item purchased generates a unique, verifiable SM Jewellers Purity Certificate featuring an encrypted QR code linking to public verification (`/verify-certificate/[certificateNumber]`) and downloadable print-ready vector PDF certificates.
   - Dynamic live bullion price calculation referenced against the Jaipur bullion market (`GET https://workspace.nebulaapi.com/silver_price?city=Jaipur`).

### Brand Identity & Design System
- **Primary Emerald:** `#102C29` (Deep, opulent jewellery box aesthetic)
- **Champagne Gold:** `#C6A46C` (Warm metallic gold accents & luxury CTAs)
- **Warm Ivory:** `#F5F0E7` (Soft, elegant canvas background)
- **Sterling Silver:** `#BFC3C5` (Cool metallic hallmark tone)
- **Dark Text:** `#202020` (Sharp readable luxury typography)
- **Typography:** Playfair Display (Serif headings) & Montserrat (Clean modern sans-serif body)

---

## 📊 2. Current Project Status

The following matrix documents the exact verified state of each feature in the codebase:

| Feature / Module | Status | Implementation Details | Remaining Work / Blockers |
|---|---|---|---|
| **Homepage (`/`)** | **Completed** | Hero campaign, category showcases, silver spotlight, bestsellers, customer reviews, dynamic announcement bar, newsletter subscription. | Connect newsletter form to marketing list (Brevo/Mailchimp). |
| **Navigation & Header** | **Completed** | Responsive header, search bar, category navigation, Cart count, Wishlist count, Account menu. | Add mega-menu dropdown for multi-level subcategories. |
| **Product Catalog (`/shop`, `/category/[slug]`)** | **Completed** | Server-side category querying, subcategory pills, responsive grid, dynamic badges. | Add faceted sidebar filters (price slider, metal purity, in-stock only). |
| **Product Details (`/product/[slug]`)** | **Completed** | Image gallery with thumbnail preview, stock status, weight specifications, purity hallmark callouts, live silver rate banner, customer reviews. | Variant selector (sizes/colors) connected to dynamic SKU inventory. |
| **Search & Filtering** | **Partial** | Search bar redirects to `/shop?q=...` with server filtering by title and description. | Full-text search indexing, auto-suggestions, fuzzy search. |
| **Cart Module (`/cart`)** | **Completed** | Client context persisted via `localStorage`, quantity adjust, price recalculation, free shipping progress bar, promo code input. | Sync anonymous cart items with user database cart upon login. |
| **Checkout (`/checkout`)** | **Completed** | Strict unauthenticated checkout barrier displaying luxury *"Sign in to complete your order"* modal; preserves cart and shipping draft (`smj_checkout_draft`) across auth redirect (`callbackUrl=/checkout`); atomic order creation with stock reservation. | Saved address quick-selector for returning patrons. |
| **Cart Price Protection** | **Completed** | Checks submitted cart item prices against current live bullion prices on order creation; rejects with `409 Conflict` if rate shifted by >₹1. | Frontend prompt modal to auto-accept updated prices without emptying cart. |
| **Authentication (`/login`, `/register`)** | **Completed** | NextAuth JWT strategy, bcryptjs password hashing (cost factor 12), dual login (email or mobile), lockout after 5 failed attempts (15 mins), password strength meter. | Argon2id migration (currently bcryptjs). |
| **Google OAuth** | **Completed** | NextAuth `GoogleProvider` configured. Auto-verifies email and safely links patron accounts. | Requires production `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. |
| **Email OTP Verification** | **Completed** | Brevo v3 SMTP API provider abstraction, 6-digit cryptographic OTP, HMAC-SHA256 hashed storage, 5-min expiry, 60s cooldown, single-use consumption. | Requires production `BREVO_API_KEY` (runs in simulation mode if missing). |
| **Mobile SMS OTP Verification** | **Completed** | MSG91 v5 OTP API abstraction, E.164 phone normalization (`+91XXXXXXXXXX`), SMS bombing rate limiting, attempt tracking, single-use invalidation. | Requires production `MSG91_AUTH_KEY` (runs in simulation mode if missing). |
| **Cloudflare Turnstile CAPTCHA** | **Completed** | Turnstile widget on frontend, server-side validation against `challenges.cloudflare.com/turnstile/v0/siteverify`. Never trusts frontend checks. | Production `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` configuration. |
| **Forgot Password (`/forgot-password`)** | **Completed** | Step wizard (Request OTP $\to$ Verify $\to$ Set New Password), enumeration protection (identical messages for existing/non-existing users). | Automated password change confirmation email. |
| **Customer Dashboard (`/account`)** | **Completed** | Patron profile, verification status badges, recent orders table, silver certificate download links. | Edit profile & change password forms. |
| **Saved Addresses (`/account/addresses`)** | **Completed** | Address book UI with default shipping address indicator. | Add/Edit address modal connected to API. |
| **Wishlist (`/wishlist`)** | **Completed** | Client context stored in `localStorage`, heart button on product cards, quick add-to-cart. | Database sync for logged-in patrons. |
| **Order History (`/account/orders`)** | **Completed** | Connected to real backend (`/api/orders`), patron isolation (IDOR protected), order status badges, itemized line items, invoice download button, live tracking links. | Date range and order status filter pills. |
| **Order Details (`/account/orders/[id]`)** | **Completed** | Real-time order details (`/api/orders/[id]`), interactive order progression timeline, itemized prices, delivery address, cancellation modal with atomic inventory restocking, invoice & certificate actions. | Real-time chat with support ticket direct link. |
| **Order Tracking (`/track-order`)** | **Completed** | Lookup by order number and phone/email, displays shipment status and courier partner. | Real-time Courier tracking webhook sync. |
| **Review Moderation (`/admin/reviews`)** | **Completed** | Admin interface to inspect, approve, or reject customer product reviews. | Frontend review submission modal with verified buyer check. |
| **Support Tickets (`/admin/support`, `/account/support`)** | **Completed** | Ticket creation, priority management, admin responses, status updates (OPEN, RESOLVED, CLOSED). | Live chat or attachment uploads. |
| **Admin Dashboard (`/admin`)** | **Completed** | High-level metrics (total sales, orders, pending deliveries, low stock warnings), navigation sidebar with RBAC enforcement. | Date range picker and revenue trend graphs. |
| **Admin Products (`/admin/products`, `/new`)** | **Completed** | Product listing, create product form with Category selection, pricing mode (AUTOMATIC / MANUAL), making charges, metal weight, Cloudinary drag-and-drop uploader. | Bulk CSV import/export. |
| **Cloudinary Image Storage** | **Completed** | Server-signed upload parameters (`/api/admin/cloudinary/sign`), folder structure (`sm-jewellers/products/...`), reference-counted safe deletion (`/api/admin/cloudinary/delete`). | Webhook listener for background video/image transformations. |
| **Live Jaipur Silver Price API** | **Completed** | Nebula Metals adapter, 10-minute DB caching, stale rate alarm, automatic repricing of `AUTOMATIC` products, fallback market baseline. | Active production `SILVER_PRICE_API_KEY`. |
| **Admin Silver Pricing (`/admin/silver-pricing`)** | **Completed** | Current bullion rates, 999 to 925 conversion display, manual rate override with audit log, engine settings panel, historical rates table. | Historical silver rate line chart (Chart.js / Recharts). |
| **Storefront Silver Banner** | **Completed** | `JaipurSilverRateBanner` on `/category/925-sterling-silver` and 925 product pages showing live 999 and 925 rates with disclaimer. | Expandable making charge breakdown tooltip. |
| **925 Silver Certificates (`/verify-certificate/[num]`)** | **Completed** | Cryptographic certificate generation, unique certificate numbers, QR code linking to verification page, high-resolution vector PDF generator (`generateSilverCertificatePDF`). | Batch certificate PDF download for dispatch department. |
| **Compliant GST Tax Invoices** | **Completed** | Vector PDF generator (`generateInvoicePDF`) with Johari Bazaar seller GSTIN, HSN codes (`71131120`, `71171990`), CGST/SGST/IGST split, customer session IDOR protection. | E-Way Bill number generation for orders >₹50,000. |
| **Courier Webhook (`/api/shipping/webhook`)** | **Completed** | Idempotent webhook receiver for Ecom Express/courier partners, updates order to `DELIVERED`, confirms invoice generation and logs event. | Automated SMS/WhatsApp delivery notification. |
| **Inventory Management (`/admin/inventory`)** | **Completed** | Available/reserved/sold quantities, transaction history log (`InventoryTransaction`), stock adjustment modal. | Multi-warehouse inventory allocation. |
| **Coupons Engine (`/admin/coupons`, `/api/coupons/validate`)** | **Completed** | Percentage & flat discounts, minimum order value barriers, usage limits, active date range validation. | First-order-only customer coupon rule. |
| **Database Architecture** | **Completed** | Dual schema (SQLite `prisma/schema.prisma` & PostgreSQL `prisma/schema.postgresql.prisma`), 22 relational models with cascades and indexes. | Automated daily backup cron job. |
| **Test Suites** | **Completed** | 24-test baseline suite (`npm test`), 20-scenario silver & module suite (`npm run test:modules`), 20-scenario auth & OTP suite (`npm run test:auth`), 10-scenario order flow & IDOR suite (`npm run test:orders`). Total: 74 passing tests. | Playwright end-to-end browser tests. |

---

## 🛠️ 3. Tech Stack & Dependencies

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Framework** | Next.js (App Router) | `^14.2.20` | Server-side rendering, React Server Components, Route Handlers |
| **UI Library** | React & React DOM | `^18.3.1` | Declarative UI component architecture |
| **Language** | TypeScript | `^5.7.2` | End-to-end strict static type safety |
| **Database** | SQLite (dev) / PostgreSQL (prod) | — | Relational database storage |
| **ORM** | Prisma ORM | `^5.22.0` | Schema migrations, type-safe queries, connection management |
| **Authentication** | NextAuth.js | `^4.24.10` | JWT session management, RBAC, Credentials & Google OAuth |
| **Styling** | Tailwind CSS | `^3.4.16` | Utility-first luxury design system |
| **Icons** | Lucide React | `^0.468.0` | Minimal, high-resolution vector UI icons |
| **Validation** | Zod | `^3.23.8` | Server-side API payload & schema validation |
| **Security** | bcryptjs | `^2.4.3` | Cost-factor 12 salt & password hashing |
| **PDF Generation** | jsPDF | `^2.5.2` | Vector PDF certificate and tax invoice creation |
| **QR Code** | qrcode | `^1.5.4` | Certificate verification QR data generation |
| **Payment Gateway** | Razorpay SDK | `^2.9.5` | Indian card, UPI, netbanking payment processing |
| **CAPTCHA** | Cloudflare Turnstile | Client API v0 | Bot protection on register, login, and OTP |
| **Transactional Email** | Brevo (Sendinblue) | v3 REST API | Branded HTML OTP and order confirmation delivery |
| **SMS Gateway** | MSG91 | v5 OTP API | Indian E.164 SMS OTP delivery with DLT templates |
| **Bullion Rates API** | Nebula Metals | REST API | Jaipur live silver rate feeds |
| **Media Storage** | Cloudinary | REST API | Signed uploads and responsive product photography |
| **Test Runner** | ts-node / Custom Suites | `^10.9.2` | 64 automated integration and compliance tests |

---

## 📂 4. Project Architecture

```
SMJewllers/
├── prisma/
│   ├── dev.db                          # Local zero-dependency SQLite database
│   ├── schema.prisma                   # Active SQLite Prisma schema
│   ├── schema.postgresql.prisma        # Production PostgreSQL Prisma schema
│   └── seed.ts                         # Initial database seeder (Admin, Categories, Products)
├── public/                             # Static brand assets & photography
├── scripts/
│   ├── run-tests.ts                    # Core 24-test system verification suite
│   ├── test-modules.ts                 # 20-scenario silver pricing & invoice test suite
│   ├── test-auth-security.ts           # 20-scenario OTP, CAPTCHA & auth test suite
│   └── test-order-flow.ts              # 10-scenario order flow, inventory & IDOR suite
├── src/
│   ├── app/
│   │   ├── (storefront pages)          # Home, About, Contact, FAQs, Policies, Shop
│   │   ├── account/                    # Patron dashboard, orders, certificates, support
│   │   ├── admin/                      # Secure admin portal (Products, Orders, Silver, Auth)
│   │   ├── api/                        # REST API Route Handlers
│   │   │   ├── admin/                  # Admin-only mutations (Cloudinary, Silver, Settings)
│   │   │   ├── auth/                   # Registration, NextAuth, OTP, Password Reset
│   │   │   ├── certificates/           # Public & secure certificate downloads
│   │   │   ├── coupons/                # Coupon validation
│   │   │   ├── invoices/               # Tax invoice PDF downloads
│   │   │   ├── orders/                 # Order creation & Razorpay verification
│   │   │   ├── shipping/               # Courier tracking & delivery webhooks
│   │   │   └── silver-pricing/         # Public live Jaipur bullion rates
│   │   ├── cart/                       # Shopping bag & price recalculation
│   │   ├── category/[slug]/            # Category catalog with live silver banner
│   │   ├── checkout/                   # Checkout flow & order placement
│   │   ├── login/                      # Patron sign-in with Google OAuth & CAPTCHA
│   │   ├── product/[slug]/             # Product details, hallmarks & reviews
│   │   ├── register/                   # Patron registration with OTP & Turnstile
│   │   ├── verify-certificate/[num]/   # Public digital authenticity certificate viewer
│   │   └── wishlist/                   # Saved jewellery items
│   ├── components/
│   │   ├── admin/                      # Admin components (CloudinaryImageUploader)
│   │   ├── layout/                     # Header, Navigation, Footer, Announcements
│   │   ├── product/                    # ProductDetailsClient, Gallery, Reviews
│   │   ├── providers/                  # NextAuth SessionProvider wrapper
│   │   ├── security/                   # TurnstileCaptcha, OtpVerificationScreen
│   │   ├── silver/                     # JaipurSilverRateBanner
│   │   └── ui/                         # Reusable ProductCard, CertificateBadge
│   ├── lib/
│   │   ├── auth.ts                     # NextAuth options, credentials authorize & RBAC
│   │   ├── cart-context.tsx            # Client cart state & persistence
│   │   ├── cloudinary.ts               # Cloudinary signed uploads & safe deletion
│   │   ├── pdf-generator.ts            # High-resolution vector PDF certificate & invoice
│   │   ├── prisma.ts                   # Global Prisma client singleton
│   │   ├── security/                   # OTP service, Brevo, MSG91, Turnstile
│   │   ├── shipping/                   # Ecom Express courier adapter
│   │   ├── silver-pricing/             # Nebula Metals adapter & pricing calculation
│   │   ├── utils.ts                    # Formatting helpers (INR formatPrice, dates, IDs)
│   │   └── wishlist-context.tsx        # Client wishlist state
│   └── types/                          # Shared TypeScript interfaces
├── .env.example                        # Verified template for all environment keys
├── AGENTS.md                           # Strict AI Agent operating instructions
├── package.json                        # Scripts and dependencies
└── tailwind.config.ts                  # Brand colors and design tokens
```

---

## ⚡ 5. Installation & Local Development

### Prerequisites
- **Node.js**: `v18.17.0` or higher (verified on Node.js `v22.x`)
- **Package Manager**: `npm` (v9 or v10)
- **Git**

### Step-by-Step Setup

1. **Clone and enter repository:**
   ```bash
   git clone <repository_url> SMJewllers
   cd SMJewllers
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy the example environment file and configure your local settings:
   ```bash
   copy .env.example .env
   ```

4. **Initialize Local Database & Seed Data:**
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
   *The seed script creates the default Super Admin account, categories, products, inventory, and sample coupons.*

5. **Run Test Suites:**
   Verify system integrity before starting the server:
   ```bash
   npm test               # 24 core system & security tests
   npm run test:modules   # 20 silver pricing, invoice & Cloudinary tests
   npm run test:auth      # 20 OTP, CAPTCHA & authentication security tests
   ```

6. **Start Development Server:**
   ```bash
   npm run dev -- -p 3000
   ```
   Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 🔐 6. Environment Variables

| Variable | Purpose | Required | Where to Obtain |
|---|---|:---:|---|
| `DATABASE_URL` | Prisma DB connection string (`file:./dev.db` or PostgreSQL URI) | **Yes** | Local file or PostgreSQL database provider |
| `NEXTAUTH_URL` | Canonical app URL for NextAuth callbacks (`http://localhost:3000`) | **Yes** | App deployment URL |
| `NEXTAUTH_SECRET` | Cryptographic secret for signing JWT sessions (32+ chars) | **Yes** | Generate via `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID for social login | Optional | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | Optional | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) |
| `RAZORPAY_KEY_ID` | Razorpay public key for client checkout | Optional | [Razorpay Dashboard](https://dashboard.razorpay.com/) |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key for server signature verification | Optional | [Razorpay Dashboard](https://dashboard.razorpay.com/) |
| `RAZORPAY_WEBHOOK_SECRET`| Secret to verify incoming payment webhooks | Optional | [Razorpay Webhooks](https://dashboard.razorpay.com/#/app/webhooks) |
| `CLOUDINARY_CLOUD_NAME`| Cloudinary cloud name for product imagery | Optional | [Cloudinary Console](https://cloudinary.com/console) |
| `CLOUDINARY_API_KEY` | Cloudinary public API key | Optional | [Cloudinary Console](https://cloudinary.com/console) |
| `CLOUDINARY_API_SECRET` | Cloudinary private secret for signed uploads | Optional | [Cloudinary Console](https://cloudinary.com/console) |
| `SILVER_PRICE_API_KEY` | API Key for Nebula Metals live Jaipur silver rates | Optional | [Nebula Metals API](https://metals.nebulaapi.com/) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile public site key | Optional | [Cloudflare Dashboard](https://dash.cloudflare.com/) |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile server verification secret | Optional | [Cloudflare Dashboard](https://dash.cloudflare.com/) |
| `BREVO_API_KEY` | Brevo v3 REST API key for transactional emails | Optional | [Brevo Settings](https://app.brevo.com/settings/keys/api) |
| `BREVO_SENDER_EMAIL` | Verified sender email address | Optional | Brevo verified sender domain |
| `BREVO_SENDER_NAME` | Display name for transactional emails | Optional | Defaults to `SM Jewellers Atelier` |
| `MSG91_AUTH_KEY` | MSG91 authentication key for SMS OTP delivery | Optional | [MSG91 Control Panel](https://control.msg91.com/) |
| `MSG91_TEMPLATE_ID` | Registered DLT Template ID for OTP SMS | Optional | MSG91 DLT Template Manager |
| `MSG91_SENDER_ID` | Registered 6-character sender ID (`SMJEWL`) | Optional | MSG91 Sender ID Manager |
| `ECOM_EXPRESS_USERNAME`| Ecom Express API user | Optional | Ecom Express Partner Portal |
| `ECOM_EXPRESS_PASSWORD`| Ecom Express API password | Optional | Ecom Express Partner Portal |

> [!CAUTION]
> Never commit `.env` or files containing production credentials to version control. Keep `.env.example` scrubbed of all secrets.

---

## 🧮 7. Business Logic & Critical Rules

### Jewellery Department Rules
1. **Purity Separation**: Products belong either to Artificial Jewellery or 925 Sterling Silver. Artificial items use HSN `71171990`. Silver items use HSN `71131120`.
2. **Purity Guarantee**: Silver products require explicit metal weight in grams and guaranteed `92.5% Sterling Silver` purity tagging.
3. **Purity Certificates**: Issued **strictly** for verified 925 silver products. Artificial jewellery items are blocked at the database and application level from receiving certificates.

### Silver Pricing Calculation Formula
Dynamic silver jewellery prices are calculated using high-precision arithmetic:

$$\text{Rate}_{925} = \text{Base}_{999} \times 0.925$$
$$\text{Silver Value} = \text{Rate}_{925} \times \text{Weight (grams)}$$
$$\text{Making Charges} = \begin{cases} \text{Fixed Amount} & (\text{FIXED}) \\ \text{Value per Gram} \times \text{Weight} & (\text{PER\_GRAM}) \\ \text{Silver Value} \times \frac{\text{Percent}}{100} & (\text{PERCENTAGE}) \end{cases}$$
$$\text{Taxable Value} = \text{Silver Value} + \text{Making Charges} + \left(\text{Silver Value} \times \frac{\text{Wastage \%}}{100}\right) + \text{Additional Charges}$$
$$\text{GST (3\%)} = \text{Taxable Value} \times 0.03$$
$$\text{Final Price} = \text{Round}(\text{Taxable Value} + \text{GST})$$

- **GST Base Rate Rule**: The live API rate is fetched **excluding GST** so that statutory jewellery GST is never compounded on top of bullion GST.
- **Cart Price Protection**: If market bullion rates fluctuate between when a patron adds an item to their cart and checkout, checkout warns the patron of the price change and requires explicit confirmation.
- **Order Snapshots**: When an order is confirmed, an immutable record is stored in `ProductPriceSnapshot` preserving the exact silver rate, weight, making charges, and taxes applied.

---

## 📡 8. API Reference

| Method | Endpoint | Purpose | Auth Required | Status |
|---|---|---|:---:|:---:|
| `POST` | `/api/auth/register` | Register patron account, verify Turnstile, dispatch OTP | No | Working |
| `POST` | `/api/auth/otp/verify` | Verify 6-digit OTP and activate account | No | Working |
| `POST` | `/api/auth/otp/resend` | Resend fresh OTP with 60s cooldown | No | Working |
| `POST` | `/api/auth/forgot-password` | Request password reset OTP & update password | No | Working |
| `POST` | `/api/auth/[...nextauth]` | NextAuth authentication handler | No | Working |
| `GET` | `/api/silver-pricing/current` | Public live Jaipur 999 & 925 silver bullion rate | No | Working |
| `POST` | `/api/orders/create` | Validate stock, check price protection, create order | Patron / Guest | Working |
| `POST` | `/api/orders/verify-payment` | Verify Razorpay SHA-256 signature, mark paid | Patron / Guest | Working |
| `POST` | `/api/coupons/validate` | Validate coupon code, discount & minimum order value | Patron / Guest | Working |
| `GET` | `/api/invoices/download/[orderId]` | Stream compliant vector tax invoice PDF | Order Owner / Admin | Working |
| `GET` | `/api/certificates/download/[num]` | Stream vector silver purity certificate PDF | Public / Patron | Working |
| `POST` | `/api/shipping/webhook` | Courier delivery update webhook (idempotent) | Courier Signature | Working |
| `GET` | `/api/shipping/track` | Live shipment status & milestone history | Public / Patron | Working |
| `GET` | `/api/admin/silver-pricing` | Admin live rates, history & override status | Admin only | Working |
| `POST` | `/api/admin/silver-pricing/refresh` | Force live rate fetch bypassing cache | Admin only | Working |
| `POST` | `/api/admin/silver-pricing/override`| Apply or clear manual bullion price override | Admin only | Working |
| `POST` | `/api/admin/silver-pricing/settings`| Update bullion cache and stale warning settings | Admin only | Working |
| `POST` | `/api/admin/products` | Create new product with dynamic pricing configuration | Admin only | Working |
| `POST` | `/api/admin/cloudinary/sign` | Generate signed upload parameters for Cloudinary | Admin only | Working |
| `POST` | `/api/admin/cloudinary/delete` | Safely delete Cloudinary asset with ref counting | Admin only | Working |
| `GET` | `/api/admin/settings/auth` | Fetch authentication security settings & audit logs | Admin only | Working |
| `POST` | `/api/admin/settings/auth` | Update OTP policies, lockouts, and CAPTCHA rules | Admin only | Working |

---

## 🧪 9. Testing & Quality Assurance

The codebase includes 4 dedicated automated test suites covering 74 critical scenarios:

```bash
# 1. Core System & Compliance Tests (24 Scenarios)
npm test

# 2. Silver Pricing, Cloudinary & Invoice Tests (20 Scenarios)
npm run test:modules

# 3. Authentication, OTP & Security Tests (20 Scenarios)
npm run test:auth

# 4. Customer Order Flow, Inventory & IDOR Security Tests (10 Scenarios)
npm run test:orders
```

All 74 scenarios currently pass with zero failures.

---

## 🗺️ 10. Prioritized Roadmap

### P0 — Critical Functionality & Security
- [x] Server-side RBAC and route protection.
- [x] Cryptographic 6-digit OTP verification with Brevo & MSG91.
- [x] Cloudflare Turnstile server-side CAPTCHA verification.
- [x] Account lockout protections against brute force.
- [x] Cart price protection against live bullion market movement.
- [x] Immutable `ProductPriceSnapshot` on order confirmation.

### P1 — Core E-Commerce Completion
- [x] Full customer registration, login, and forgot-password flows.
- [x] Product management with Cloudinary multi-image drag-and-drop upload.
- [x] Tax invoice PDF generation with statutory HSN and CGST/SGST/IGST breakdown.
- [ ] Connect production Razorpay account keys.
- [ ] Connect production Brevo & MSG91 gateway credentials.

### P2 — Business & Storefront Enhancements
- [x] Jaipur live silver rate banner on 925 category and product pages.
- [x] Digital authenticity certificate verification page with QR code.
- [ ] Variant selector for ring sizes and chain lengths.
- [ ] User address book modal in customer account dashboard.

---

## 🤝 11. Contributing & AI Agent Development

Before modifying this repository, **all developers and AI coding agents MUST read [`AGENTS.md`](./AGENTS.md)**. It outlines mandatory rules regarding:
- Preserving existing functionality and zero fake mocks.
- Mathematical precision in silver pricing and statutory taxes.
- Strict server-side authorization and RBAC verification.
- Testing and verification requirements prior to completing tasks.
