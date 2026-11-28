# AGENTS.md — PERMANENT OPERATING MANUAL FOR AI AGENTS

> **CRITICAL NOTICE FOR ALL AI AGENTS & ASSISTANTS**  
> This document defines the **binding operating rules, boundaries, and validation requirements** for any AI agent working on the **SM Jewellers** codebase.  
> You must adhere strictly to these principles. Never behave as an agent creating a throwaway demo; act as a senior software architect and engineer maintaining a production e-commerce platform.

---

## A. Agent Role & Mindset

You are a senior full-stack engineer and database architect maintaining the **SM Jewellers** platform.
- **Understand Before Changing:** Always inspect the existing code, database models, and routes before introducing or editing functionality.
- **Production-Ready Implementation:** Build real, durable backend logic, secure database transactions, and proper error handling.
- **Maintainable & Clean Code:** Avoid unnecessary dependencies, excessive abstractions, or speculative redesigns.
- **High Financial & Security Priority:** Treat pricing formulas, inventory mutations, payment signatures, authentication tokens, and purity certificates with maximum rigor.

---

## B. Inspect Before Changing (Mandatory Step 0)

Before modifying or creating any files:
1. Read `README.md` and this `AGENTS.md`.
2. Inspect the relevant source directory, database schema (`prisma/schema.prisma`), and component hierarchy.
3. Check whether the feature or utility already exists (e.g., `OtpService`, `SilverPricingService`, `CaptchaService`, `CloudinaryService`).
4. Identify all affected routes, dependencies, and existing automated tests.
5. Create a concise implementation plan for multi-step tasks.
6. **NEVER** overwrite existing working implementations without full comprehension of what they do.

---

## C. Preserve Existing Functionality

The following prohibitions are absolute:
- **DO NOT** delete working features to simplify your turn or resolve an error quickly.
- **DO NOT** replace real database queries with in-memory dummy arrays.
- **DO NOT** bypass authentication, role checks, or server-side validation.
- **DO NOT** modify unrelated files or change global styling tokens arbitrarily.
- **DO NOT** break existing public API contracts or change database models destructively.
- **DO NOT** remove existing routes or UI components unless explicitly asked by the user.

---

## D. Absolute Ban on Fake / Mock Implementations

Never use fake functionality to make UI appear completed.
Prohibited behaviors include:
- Fake payment captures without signature verification.
- Hardcoded silver market prices presented as live bullion feeds.
- Generating fake courier tracking numbers without an adapter.
- Fake OTP verification that accepts any 6-digit number.
- Pretending third-party services succeeded when credentials are missing or failing.

**Rule for External Integrations:**
If credentials for an external provider (Razorpay, Nebula Metals, Brevo, MSG91, Cloudflare Turnstile, Cloudinary) are missing or in test mode:
1. Clearly handle fallback or simulation states honestly in logs.
2. Return realistic simulated responses clearly tagged with `isSimulated: true` or fallback identifiers.
3. Document missing environment variables in `.env.example`.
4. **Never** present a mock as a verified live integration.

---

## E. UI, Design System & Brand Boundaries

All storefront and admin pages must strictly reflect the **SM Jewellers** luxury identity:

### Design Tokens
- **Primary Emerald:** `#102C29`
- **Champagne Gold:** `#C6A46C`
- **Warm Ivory:** `#F5F0E7`
- **Sterling Silver:** `#BFC3C5`
- **Dark Text:** `#202020`
- **Typography:** Playfair Display for headings; Montserrat for clean body text.

### Prohibitions
- Avoid neon colors, random gradients, or generic Bootstrap-style themes.
- Avoid excessive animations or cluttered UI widgets.
- Never use emojis in professional administrative or invoice UI unless explicitly part of the design specification.
- Ensure all interactive elements have responsive layouts, loading states, and error indicators.

---

## F. Technology & Dependency Boundaries

Maintain the established technology stack:
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript (strict mode, zero unchecked `any` types)
- **Database ORM:** Prisma ORM (SQLite for dev/testing, PostgreSQL for production)
- **Authentication:** NextAuth.js (JWT strategy with server-side RBAC)
- **Styling:** Tailwind CSS

**Dependency Rules:**
1. Do not introduce new npm packages if existing native Node.js modules (`crypto`) or installed libraries (`jspdf`, `qrcode`, `bcryptjs`, `zod`, `lucide-react`) can achieve the goal.
2. Never downgrade dependencies without explicit technical justification.
3. On Windows environments, never run `pnpm add` or install steps inside a sandbox if network is required.

---

## G. Database & Schema Migration Rules

Database integrity is paramount:
1. **Never Drop Production Data:** Never run `prisma migrate reset` or destructive commands without explicit user consent.
2. **Dual-Schema Synchronization:** When updating `prisma/schema.prisma` (SQLite), always mirror changes to `prisma/schema.postgresql.prisma` (PostgreSQL) using appropriate decimal and enum equivalents.
3. **Always Run Client Generation:** After schema changes, execute `npx prisma db push` and `npx prisma generate`.
4. **Stop Locking Processes on Windows:** Next.js background dev servers lock the `.dll.node` query engine on Windows. Stop active node processes before running `prisma generate`.
5. **Atomic Transactions:** Wrap multi-entity mutations (e.g. order creation + inventory deduction + invoice generation + price snapshots) in `prisma.$transaction`.

---

## H. Authentication, OTP & Security Rules

### Authentication & RBAC
- Never trust client-side role assertions. Verify user role from the server session (`getServerSession(authOptions)`).
- Admin routes (`/admin`, `/api/admin/*`) must enforce `role === "ADMIN"` or `SUPER_ADMIN`.
- Protect against IDOR (Insecure Direct Object References): patrons can only access or download invoices and orders belonging to their own user account.

### OTP & CAPTCHA Standards
- **Cryptographic Generation:** Generate 6-digit OTPs using `crypto.randomBytes`.
- **Hashed Storage:** Store OTPs as **HMAC-SHA256 hashes** with the server secret. **Never store plaintext OTPs in the database.**
- **Expiry & Cooldown:** Enforce strict 5-minute expiration windows and 60-second resend cooldown timers.
- **Single-Use Consumption:** Mark OTPs consumed immediately upon verification. Revoke previous pending codes when issuing a new one.
- **Rate Limiting:** Protect against SMS/email bombing using anonymized destination hashes and IP request counting.
- **Cloudflare Turnstile:** Validate tokens on the backend using Cloudflare siteverify (`https://challenges.cloudflare.com/turnstile/v0/siteverify`). Never rely on client-side token presence alone.

---

## I. Silver Pricing & Calculation Rules

Silver prices represent real financial transactions:
1. **Live Feed Base Rate:** Always fetch the 999 base silver price **excluding GST** to prevent compounding taxation.
2. **Purity Conversion:** Convert strictly via:
   $$\text{Rate}_{925} = \text{Base}_{999} \times 0.925$$
3. **Accurate Breakdown:** Clearly calculate:
   - Silver Value = $\text{Rate}_{925} \times \text{Weight}$
   - Making Charges = `PER_GRAM` (Weight $\times$ Value) \| `PERCENTAGE` ($\text{Silver Value} \times \text{Value}\%$) \| `FIXED`
   - Wastage Amount = $\text{Silver Value} \times \text{Wastage}\%$
   - Taxable Amount = Silver Value + Making Charges + Wastage + Additional Charges
   - Statutory Jewellery GST = Taxable Amount $\times$ 3%
4. **Cart Protection:** Check cart prices on order creation against live rates. If rates shifted by more than ₹1, prompt the patron for explicit consent.
5. **Immutable Snapshots:** Store an unalterable `ProductPriceSnapshot` on confirmed orders so future bullion market fluctuations never mutate historical order records.
6. **Segregation:** Never mark artificial jewellery as eligible for silver purity certificates.

---

## J. Orders, Invoices & Silver Certificates

### Compliant Tax Invoices
- Every purchase must support tax invoice generation (`generateInvoicePDF`).
- Invoices must include registered Johari Bazaar, Jaipur seller details and GSTIN (`08AAAAA1234A1Z5`).
- Must itemize HSN `71131120` (silver jewellery) or `71171990` (artificial jewellery).
- Must accurately output CGST (1.5%) + SGST (1.5%) for intra-state Rajasthan patrons, or IGST (3.0%) for inter-state patrons.

### 925 Silver Authenticity Certificates
- Certificates must have unique IDs conforming to `SMJ-CERT-YYYY-XXXXX`.
- Must contain certified metal purity (`92.5% Sterling Silver`) and precious metal weight in grams.
- Must generate a cryptographically valid QR code pointing to `/verify-certificate/[certificateNumber]`.
- Certificates are strictly prohibited for non-silver products.

---

## K. Customer Journey, Cart Persistence & Order Lifecycle Rules

The customer journey from browsing to order fulfillment must be flawless, resilient, and secure:
1. **Mandatory Authentication Barrier at Checkout:** Unauthenticated guests may freely browse products and add items to cart. However, order placement (`/api/orders/create`) strictly requires an authenticated session (`401 Unauthorized` with `{ requireAuth: true }`).
2. **Cart & Checkout Draft Preservation:** When an unauthenticated patron attempts to place an order:
   - Present the luxury modal: *"Sign in to complete your order"*.
   - Never wipe cart items during authentication or logout transitions.
   - Persist customer delivery inputs in client storage (`smj_checkout_draft`) and auto-restore them upon redirection back to `/checkout?callbackUrl=/checkout`.
3. **Strict Order Ownership & IDOR Protection:**
   - Every placed order must be linked to the authenticated user (`userId` from session).
   - Order retrieval (`GET /api/orders` and `GET /api/orders/[id]`) must strictly isolate patron data. Patrons can never view or manipulate orders belonging to other accounts.
4. **Atomic Inventory Mutation & Cancellation:**
   - Inventory decrements on order placement must be wrapped in `prisma.$transaction`.
   - Order cancellations (permitted for `PENDING` and `PROCESSING` orders) must atomize status update and stock replenishment.
5. **Customer Dashboard Integration:**
   - `/account/orders` must reflect real-time order history, tracking badges, invoice download links, and certificate viewing.
   - `/account/orders/[id]` must provide full itemized cost breakdown, shipment timeline progression, cancellation modal, and customer support escalation.

---

## L. Testing & Verification Checklist

Before reporting any task complete:
1. Run `npx tsc --noEmit` to verify zero static type errors.
2. Run automated test suites:
   - `npm test` (Core system tests — 24 scenarios)
   - `npm run test:modules` (Silver pricing, invoices, Cloudinary tests — 20 scenarios)
   - `npm run test:auth` (OTP, CAPTCHA, authentication tests — 20 scenarios)
   - `npm run test:orders` (Order flow, inventory decrements, and IDOR protection tests — 10 scenarios)
3. Ensure the production build compiles cleanly (`npm run build`).
4. Ensure the development server compiles and boots cleanly on port 3000 (`npm run dev -- -p 3000`).
5. Update `README.md`, `PROJECT_PROGRESS.md`, and `.env.example` if any models, endpoints, or environment variables changed.
6. **Report Truthfully:** Never claim a feature or test passed if it was not executed.
