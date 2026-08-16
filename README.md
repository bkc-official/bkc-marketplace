# BKC Marketplace — Phase 1 MVP

A student-to-student marketplace pilot for Government Engineering College Palamu
(Hostel A + Hostel B). Verified students, BKC-mediated payments via UPI QR,
buyer protection, and manual admin verification for Phase 1.

## Site map & transaction flow

```mermaid
flowchart TD
    Start([Visitor]) --> Signup["/signup<br/>Name, phone, college, hostel, enrollment ID"]
    Signup --> Pending["Verification Pending"]
    Pending -->|Admin verifies| Verified["🟢 BKC Verified"]
    Verified --> Home["/  Home<br/>Search · Categories · Latest Listings"]

    Home --> Browse["/category/:slug<br/>Filtered listings"]
    Home --> Search["Search results"]
    Browse --> Product
    Search --> Product

    Product["/listing/:id<br/>Photos · Price · Description · Seller reputation"]
    Product --> Message["Message Seller<br/>/messages/:conversationId"]
    Product --> Buy["Buy through BKC"]

    Buy --> Order["Order created<br/>(price + commission snapshot)"]
    Order --> Pay["/orders/:id/pay<br/>BKC QR + UPI ID"]
    Pay --> UTR["Buyer submits UTR"]
    UTR --> AdminVerify{{"Admin: /admin/payments<br/>verify UTR manually"}}

    AdminVerify -->|Approved| Inspect["/orders/:id<br/>Inspection Pending"]
    AdminVerify -->|Rejected| Pay

    Inspect --> Accept["Buyer: Accept Item"]
    Inspect --> Dispute["Buyer: Raise Dispute"]

    Accept --> Completed["Order Completed"]
    Completed --> Settlement["Seller eligible for settlement"]
    Settlement --> AdminSettle{{"Admin: /admin/settlements<br/>mark settled"}}

    Dispute --> AdminDispute{{"Admin: /admin/disputes<br/>review evidence"}}
    AdminDispute -->|Approved| Refund["Refund Approved"]
    AdminDispute -->|Rejected| Inspect
    Refund --> AdminRefund{{"Admin: /admin/refunds<br/>process + record reference"}}

    Completed --> Review["Buyer rates seller<br/>1–5 stars"]

    Verified --> Sell["/sell<br/>10-step listing wizard"]
    Sell --> ListingPending["Listing: Pending Approval"]
    ListingPending --> AdminListing{{"Admin: /admin/listings<br/>approve or reject"}}
    AdminListing -->|Approved| Home
    AdminListing -->|Rejected| SellerNotified["Seller notified with reason"]

    subgraph Admin["Admin-only area"]
        AdminDashboard["/admin/dashboard<br/>Users · GMV · Revenue · Disputes"]
        AdminUsers["/admin/users<br/>verify / suspend"]
        AdminSettings["/admin/settings<br/>commission % · price cap · QR/UPI"]
        AdminListing
        AdminVerify
        AdminDispute
        AdminSettle
        AdminRefund
    end

    style Verified fill:#1a9e6b,color:#fff
    style AdminVerify fill:#e8940f,color:#fff
    style AdminDispute fill:#e8940f,color:#fff
    style AdminSettle fill:#e8940f,color:#fff
    style AdminRefund fill:#e8940f,color:#fff
    style AdminListing fill:#e8940f,color:#fff
```

This renders automatically on GitHub (no extra setup needed). The orange nodes
are admin-gated steps — every state change in the money flow (payment
verification, dispute resolution, settlement, refund) requires a manual
admin action in Phase 1, matching the spec's "no auto-verification" rule.

## What's included in this scaffold

This is a working **foundation**, not a finished, deployed app — it needs to be
run through `npm install` / connected to a real Supabase project / deployed by you.
It includes:

- **Full database schema** (`supabase/migrations/`) — every table from the spec,
  with foreign keys, indexes, RLS policies, triggers, and a public-safe view that
  guarantees seller phone/email/enrollment ID never leak to the client.
- **Centralized commission logic** (`src/lib/commission.ts`) — all money handled
  as integer paise to avoid float rounding bugs, commission % pulled from
  `system_settings`, never hard-coded.
- **Order state machine** (`src/lib/orderStateMachine.ts`) — enforces the exact
  flow from the spec (payment can only be marked verified by an admin, disputes
  can only be raised during inspection, etc.)
- **Server actions** for the buyer flow (create order, submit UTR, accept
  delivery) and the full admin flow (verify payment, verify user, moderate
  listing, resolve dispute, mark refund/settlement processed).
- **Key pages**: product detail page, QR payment page, sell/listing form, and
  the admin payment-verification queue — enough working UI to demo the core
  loop end to end.

### What you still need to build
The spec is large (42 sections). This scaffold covers the trust-critical core
(auth-gated listings, the payment/verification loop, commission math, RLS).
Still to build out: the homepage/browse/search UI, chat UI, remaining admin
pages (`/admin/users`, `/admin/listings`, `/admin/disputes`, `/admin/settlements`,
`/admin/colleges`, etc.), notifications UI, and the signup/verification flow UI.
The database and server actions for most of these already exist — it's mostly
UI wiring from here.

## Tech stack

- Next.js 14 (App Router) + React + TypeScript
- Tailwind CSS
- Supabase (Postgres + Auth + Storage), all on free tier
- Zod for validation
- Deploy target: Vercel (free tier)

## Local setup

1. **Create a Supabase project** at [supabase.com](https://supabase.com) (free tier).

2. **Run the migrations** — in the Supabase dashboard, go to SQL Editor and run
   each file in `supabase/migrations/` **in order** (0001 → 0005). Or, if you
   have the Supabase CLI installed locally:
   ```bash
   supabase link --project-ref your-project-ref
   supabase db push
   ```

3. **Copy environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   `SUPABASE_SERVICE_ROLE_KEY` from Supabase dashboard → Project Settings → API.

4. **Install dependencies and run**:
   ```bash
   npm install
   npm run dev
   ```
   App runs at `http://localhost:3000`.

## Creating your first admin user

Phase 1 has no self-serve admin signup (by design — admin access is sensitive).
After a user signs up normally through the app:

1. In the Supabase dashboard, go to Table Editor → `profiles`.
2. Find that user's row and change `role` from `buyer_seller` to `admin`.
3. They can now access `/admin/*` routes.

## Replacing the demo BKC QR with your real one

1. Get your real UPI QR code as an image, upload it anywhere you can get a
   public URL (Supabase Storage works — create a `public-assets` bucket, or use
   any image host).
2. Once you have an admin account, go to `/admin/settings` (or directly update
   the `system_settings` table) and set:
   - `bkc_qr_image_url` → the URL of your QR image
   - `bkc_upi_id` → your real UPI ID (e.g. `yourname@okhdfcbank`)
   - `bkc_payment_name` → the payee name you want shown to buyers

## Testing the full flow

1. Sign up as Student A (seller) → have an admin verify them in `/admin` (or
   directly in the `profiles` table for now) → create a listing → have an
   admin approve it in the listings table (or build out `/admin/listings`).
2. Sign up as Student B (buyer) → browse to the listing → "Buy through BKC" →
   pay via the QR shown → enter a UTR.
3. As admin, go to `/admin/payments` → approve the payment.
4. As the buyer, visit the order and click "Accept Item" (accept-delivery flow
   — wire up a button calling `acceptDelivery()` from `src/lib/actions/orders.ts`
   if you haven't built the inspection page yet).
5. Confirm a `settlements` row appears with `status = eligible`, and mark it
   `settled` via `markSettlementPaid()`.

## Deployment (Vercel)

1. Push this repo to GitHub.
2. Import it in [vercel.com](https://vercel.com) (free tier is enough for a
   college pilot).
3. Add the same three environment variables from `.env.local` in Vercel's
   project settings.
4. Deploy. Vercel gives you a free `*.vercel.app` domain, or connect a custom one.

## Configurable settings (no code changes needed)

Everything in the `system_settings` table can be changed live without a
redeploy: `commission_percent`, `max_listing_price_paise`, `bkc_upi_id`,
`bkc_payment_name`, `bkc_qr_image_url`. Update them directly in the Supabase
table editor, or build out `/admin/settings` using `updateSystemSetting()`
from `src/lib/actions/admin.ts`.

## Security notes

- Row Level Security is enabled on every table — a buyer can never read/edit
  another user's order, a seller can never edit another seller's listing.
- The `listing_cards` and `public_seller_profile` views are the only place the
  app should read seller info for public display — querying `profiles`
  directly risks accidentally selecting `phone`/`email`/`enrollment_id`.
- The service-role Supabase client (`createAdminClient()`) is only ever
  imported inside server actions that call `requireAdmin()` first — never
  import it into a `"use client"` file.
- Payment verification requires a human admin action; nothing in the codebase
  auto-verifies a payment from a screenshot or client-submitted status.
