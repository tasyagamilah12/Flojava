# Flojava — Prototype to Production Migration Plan (Fase M0)

> **Status:** Audit & Plan Only (no application code modified)  
> **Reference:** `08_MIGRATION_prototype_to_production.md`  
> **Scope:** Full audit of `src/` (`app/`, `components/`, `stores/`, `data/`, `types/`, `utils/`)

---

## 1. Audit of Files Importing Stores or `src/data/*`

Below is every file in `src/` that imports a Zustand store (`src/stores/*`) or mock data (`src/data/*`).

| File Path | Store / Data Imported | Symbols / Actions / State Used | Target Migration Fate |
|---|---|---|---|
| `src/app/page.tsx` | `useRoleStore`, `useProductStore` | `setRole`, `products` | Replace `products` with Server Component DB query (`ProductRepository`); replace `setRole('seller')` CTA with auth-aware navigation / `DEMO_MODE` sign-in |
| `src/app/demo/page.tsx` | `useRoleStore` | `role`, `setRole`, `toggle` | Gate behind `DEMO_MODE=true`; replace `setRole`/`toggle` with real NextAuth demo credential sign-in (`buyer@flojava.demo`, `vendor@flojava.demo`, `admin@flojava.demo`) |
| `src/app/marketplace/page.tsx` | `useProductStore`, `useRoleStore` | `products`, `role` | Convert to Server Component reading paginated/filtered products from repository (`GET /api/products` parity); read `role` from session (`auth()`) |
| `src/app/product/[slug]/page.tsx` | `useProductStore`, `useRoleStore` | `getBySlug`, `products`, `role` | Convert to Server Component reading product detail + similar products + review eligibility (`OrderItem`) from DB; read `role` from session |
| `src/app/rfq/page.tsx` | `useRFQStore` | `rfqs` | Fetch buyer-scoped RFQs from DB / `GET /api/rfqs` with pagination & status filter |
| `src/app/rfq/new/page.tsx` | `useProductStore` | `getBySlug`, `products` | Fetch target product from DB (`ProductRepository.findBySlug`) on server or via `GET /api/products/[slug]` |
| `src/app/rfq/[id]/page.tsx` | `useRFQStore`, `useProductStore` | `getRFQById`, `acceptRFQ`, `rejectRFQ`, `moveToContract`, `products` | Fetch RFQ + `RfqEvent[]` + `Contract` from `GET /api/rfqs/[id]`; replace store mutations with `POST /api/rfqs/[id]/accept` & `/reject` |
| `src/app/seller/dashboard/page.tsx` | `useRoleStore`, `useRFQStore` | `role`, `setRole`, `rfqs` | Protect via `middleware.ts` + server `requireRole('VENDOR')` + `VendorProfile.status === 'APPROVED'` check; fetch vendor-scoped RFQs via `GET /api/rfqs` |
| `src/app/seller/rfq/[id]/page.tsx` | `useRFQStore`, `useProductStore` | `getRFQById`, `products` | Fetch vendor-scoped RFQ + product baseline pricing from `GET /api/rfqs/[id]` / Server Component |
| `src/components/layout/Navbar.tsx` | `useRoleStore` | `role` | Read `session.user.role` (from NextAuth `SessionProvider` or server layout prop); add `ADMIN` nav links & real sign-in/out controls |
| `src/components/layout/RoleSwitcher.tsx` | `useRoleStore` | `role`, `toggle` | Render only when `DEMO_MODE=true`; switch to calling NextAuth `signIn('credentials', ...)` for seeded buyer/vendor/admin accounts |
| `src/components/marketplace/ProductCard.tsx` | `useRoleStore` | `role` | Receive `role` (or read session role) as prop/session; wire wishlist heart button to `POST/DELETE /api/wishlist` |
| `src/components/product/RFQTrigger.tsx` | `useRoleStore` | `role` | Read `session.user.role` instead of `useRoleStore` |
| `src/components/product/ReviewList.tsx` | `useReviewStore` | `reviews` | Receive published reviews + aggregate breakdown from Server Component / `GET /api/products/[slug]` (or reviews API) |
| `src/components/product/ReviewForm.tsx` | `useReviewStore`, `useToastStore` | `submitReview`, `reviews`, `toast.success` | Submit via `POST /api/reviews`; keep `useToastStore` (UI-only) |
| `src/components/rfq/VendorReplyForm.tsx` | `useReviewStore`, `useRoleStore`, `useToastStore` | `reviews`, `replyToReview`, `role`, `toast.success`, `toast.error` | Check session role (`VENDOR` & product ownership); submit via `POST /api/reviews/[id]/reply`; keep `useToastStore` (UI-only) |
| `src/components/rfq/RFQForm.tsx` | `useRFQStore` | `submitRFQ` | Submit via `POST /api/rfqs` with Zod validation and await server-generated ID before redirect |
| `src/components/rfq/CounterOfferForm.tsx` | `useRFQStore` | `acceptRFQ`, `counterOffer`, `rejectRFQ` | Submit via `POST /api/rfqs/[id]/accept`, `/counter`, `/reject` and handle `409 Conflict` |
| `src/components/ui/Toast.tsx` | `useToastStore` | `toasts`, `removeToast`, `ToastVariant` | **Keep as-is** (UI-only Zustand store, allowed by architecture rules) |
| `src/stores/useProductStore.ts` | `src/data/products` | `mockProducts` | **Delete store in M3**; move `src/data/products.ts` usage exclusively to `prisma/seed.ts` |
| `src/stores/useRFQStore.ts` | `src/data/rfqs` | `mockRFQs` | **Delete store in M4/M6**; move `src/data/rfqs.ts` usage exclusively to `prisma/seed.ts` |
| `src/stores/useReviewStore.ts` | `src/data/reviews`, `./useProductStore` | `mockReviews`, `products`, `updateProductRating` | **Delete store in M6**; move `src/data/reviews.ts` usage exclusively to `prisma/seed.ts` |

---

## 2. Store & Data Mapping → Database Tables & API Endpoints

| Prototype Store / Data File | Future Prisma Model(s) / DB Table(s) | Future API Endpoints / Server Access | Target Phase |
|---|---|---|---|
| `src/stores/useProductStore.ts`<br>`src/data/products.ts` | `Category` (`categories`)<br>`Product` (`products`)<br>`ProductImage` (`product_images`)<br>`ProductVariant` (`product_variants`)<br>`TieredPrice` (`tiered_prices`)<br>`CoffeeAttribute` (`coffee_attributes`)<br>`Discount` (`discounts`)<br>`VendorProfile` (`vendor_profiles`) | `GET /api/products` (paginated + filtered)<br>`GET /api/products/[slug]`<br>`POST /api/products` (Vendor)<br>`PATCH /api/products/[id]` (Vendor)<br>`DELETE /api/products/[id]` (Vendor soft-delete)<br>`POST /api/uploads` (Image upload)<br>Server Component reads via `product.repository.ts` | M1 (Schema + Seed)<br>M3 (API + UI Wiring) |
| `src/stores/useRFQStore.ts`<br>`src/data/rfqs.ts` | `Rfq` (`rfqs`)<br>`RfqEvent` (`rfq_events`)<br>`Contract` (`contracts`)<br>`Notification` (`notifications`) | `POST /api/rfqs` (Buyer)<br>`GET /api/rfqs` (Scoped by Buyer/Vendor + paginated)<br>`GET /api/rfqs/[id]`<br>`POST /api/rfqs/[id]/counter` (Vendor)<br>`POST /api/rfqs/[id]/accept` (Vendor/Buyer)<br>`POST /api/rfqs/[id]/reject` (Vendor/Buyer)<br>`GET /api/contracts/[rfqId]` | M1 (Schema + Seed)<br>M4 (State Machine + API + UI) |
| `src/stores/useReviewStore.ts`<br>`src/data/reviews.ts` | `Review` (`reviews`)<br>`Order` (`orders`) & `OrderItem` (`order_items`) (eligibility check)<br>`Product` (`products`) (aggregate computed from `PUBLISHED` reviews) | `POST /api/reviews` (Buyer with received `OrderItem`)<br>`POST /api/reviews/[id]/reply` (Owning Vendor)<br>`PATCH /api/admin/reviews/[id]` (Admin hide/show)<br>Public reads via `GET /api/products/[slug]` / Server Component | M1 (Schema + Seed)<br>M6 (Reviews + Admin Moderation) |
| `src/stores/useRoleStore.ts`<br>`src/types/user.ts` | `User` (`users`)<br>`Account` (`accounts`)<br>`Session` (`sessions`)<br>`VendorProfile` (`vendor_profiles`)<br>`AuditLog` (`audit_logs`) | `/api/auth/[...nextauth]` (Auth.js v5 Credentials + Google)<br>`POST /api/auth/register/buyer`<br>`POST /api/auth/register/vendor`<br>`PATCH /api/admin/vendors/[id]` (Approve/Reject/Deactivate in M6)<br>Middleware + `requireRole()` / `getSessionUser()` | M1 (Schema + Seed)<br>M2 (Auth & RBAC)<br>M6 (Admin Vendor Verification) |
| `src/stores/useToastStore.ts` | *None* (UI-only ephemeral state) | *None* (remains client-side Zustand; local `toastMsg` & `alert()` calls in `RFQForm`, `CounterOfferForm`, `ContractView`, `rfq/[id]`, `marketplace` should consolidate here) | Retained |
| *(New — currently local `useState` only)*<br>`ProductCard` wishlist (`isWishlisted`) | `Wishlist` (`wishlists`) | `GET /api/wishlist`, `POST /api/wishlist` / toggle endpoint | M6 |
| *(New — currently local `useState` only)*<br>`product/[slug]` + `RetailVariantSelector` (`cartItem`) & `ContractView` payment modal | `Cart` (`carts`), `CartItem` (`cart_items`), `Order` (`orders`), `SubOrder` (`sub_orders`), `OrderItem` (`order_items`), `Complaint` (`complaints`) | `GET/POST/PATCH/DELETE /api/cart`<br>`POST /api/checkout` (Midtrans Snap)<br>`POST /api/payments/midtrans/webhook`<br>`GET /api/payments/[orderId]/sync`<br>Vendor/Buyer order & complaint endpoints | M5 |

---

## 3. Fields in Current Types Without a Direct 1:1 DB Equivalent

Comparing `src/types/{product,review,rfq,user}.ts` against the target Prisma models in M1:

### A. `src/types/product.ts`
| Current Type / Field | Gap vs. Target M1 DB Schema | Recommended Handling |
|---|---|---|
| `Product.badges: ProductBadge[]` (`'new' \| 'best-seller' \| 'featured' \| 'limited' \| 'pre-order'`) | M1 `Product` only has `isFeatured` (`Boolean`) and `stockStatus`. `'new'`, `'best-seller'`, and `'limited'` have no explicit DB column. | Compute dynamically in `toProductSummary()` mapper (`featured` ← `isFeatured`, `pre-order` ← `stockStatus === 'PRE_ORDER'`, `new` ← `createdAt` within 30 days, `limited` ← `stockKg` below threshold, `best-seller` ← order count threshold). |
| `Product.shortDescription: string` | M1 `Product` lists `description` and `shortName?`, but no `shortDescription`. | Add nullable `shortDescription` column to `Product` in M1 (or derive truncated summary in mapper). Adding the column preserves exact catalog copy during seeding. |
| `Product.thumbnail: string` | M1 replaces `thumbnail` with the `ProductImage` table (`url`, `alt`, `isPrimary`, `sortOrder`). | Mapper `toProductSummary()` selects `images.find(i => i.isPrimary)?.url ?? images[0]?.url`. |
| `Product.price: number` & `originalPrice?: number` | M1 `Product` has `basePrice`, `ProductVariant` has `price`, and `Discount` has `originalPrice`, `discountedPrice`, `percent`, `validUntil`. | Mapper computes `price` (lowest active variant price for `B2C_RETAIL`, or discounted/basePrice for `B2B_BULK`) and `originalPrice` from active `Discount`. |
| `Product.rating: ProductRating \| null` (`score`, `count`) | No `rating` columns on M1 `Product`; rating is an aggregate of `Review` rows. | Compute `AVG(score)` & `COUNT(*)` in repository/service filtered by `status = 'PUBLISHED'`; return `null` when `count === 0`. |
| `Product.category: ProductCategory` | M1 uses normalized `Category` table (`categoryId`, `slug`, `name`) instead of hardcoded string union. | Seed `Category` slugs (`coffee`, `cocoa`, `spices`, `herbal`, `essential-oil`) and map `category.slug` in mapper. |
| `PackagingVariant.unit: 'g' \| 'kg' \| 'pcs'` | M1 `ProductVariant` only specifies `sizeGram: Int`, which cannot express `'pcs'` (e.g., unit packs/sachets) cleanly without unit metadata. | Add `unit` enum/string (default `'g'`/`'kg'`) or convert `'g'`/`'kg'` to `sizeGram` in DB and map back (`>= 1000g` → `kg`) in `toProductDetail()`. |
| `ProductSpec` (`variety`, `process`, `moisture`, `defectRate`, `altitude`, `cuppingScore`, `certifications`, `flavorNotes`) | Lives in separate `CoffeeAttribute` 1:1 table; note `CoffeeAttribute` also introduces `roastLevel` and `grindType` not yet present in `ProductSpec`. | Keep `ProductSpec` intact for existing UI, optionally extend with optional `roastLevel?` / `grindType?` in M3. |

### B. `src/types/rfq.ts`
| Current Type / Field | Gap vs. Target M1 DB Schema | Recommended Handling |
|---|---|---|
| `RFQ.productName`, `RFQ.buyerName`, `RFQ.sellerName` | Denormalized strings in mock data; M1 `Rfq` stores foreign keys `productId`, `buyerId`, `vendorId`. | Populate via Prisma `include` joins (`product.name`, `buyer.name`, `vendor.vendorProfile.businessName`) in RFQ mapper. |
| `RFQ.offeredPricePerKg`, `counterPricePerKg`, `finalPricePerKg` | M1 `Rfq` names these `offeredPrice`, `counterPrice`, `finalPrice` (`Decimal(15,0)`). | Map `Number(row.offeredPrice)` → `offeredPricePerKg` in RFQ mapper (per-kg semantics for B2B). |
| `RFQ.requestedAt` | M1 `Rfq` has timestamps (`createdAt`/`updatedAt`) and `RfqEvent.createdAt`. | Map `rfq.createdAt.toISOString()` → `requestedAt`. |

### C. `src/types/review.ts`
| Current Type / Field | Gap vs. Target M1 DB Schema | Recommended Handling |
|---|---|---|
| `Review.productName`, `productSlug`, `buyerName`, `buyerInitial` | Denormalized strings in mock data; M1 `Review` only stores `productId`, `buyerId`, `orderItemId`. | Populate via Prisma joins (`Product.name/slug`, `User.name` + `name.charAt(0).toUpperCase()`) in review mapper. |
| `Review.orderId: string` | Prototype links `Review` to `orderId` (e.g. `FLJ-2026-001`), whereas M1 `Review` has `orderItemId` (`unique(productId, buyerId, orderItemId)`). | Map `orderItemId` (or `orderItem.subOrder.order.orderNumber`) → `orderId` in mapper; server validates eligibility against `OrderItem` belonging to a completed/received `Order`. |
| `Review.helpfulCount: number` | M1 `Review` schema does not include `helpfulCount`. | Either add `helpfulCount Int @default(0)` to `Review` in M1 or default to `0` in mapper until implemented. |
| `ReviewFormPayload.buyerName`, `buyerInitial` | Client-supplied optional identity fields in prototype (`useReviewStore.ts`). | **Strip/ignore on server** (Rule 1: Never trust the client). Derive `buyerId` strictly from authenticated session. |

### D. `src/types/user.ts`
| Current Type / Field | Gap vs. Target M1 DB Schema | Recommended Handling |
|---|---|---|
| `Role = 'buyer' \| 'seller'` | Target system requires `'BUYER' \| 'VENDOR' \| 'ADMIN'` plus `VendorStatus` (`PENDING \| APPROVED \| REJECTED`). | Update role mapping/checks across UI (`'seller'` → `'VENDOR'`, add `'ADMIN'`). |
| `User.companyName`, `User.avatar`, `User.location` | M1 `User` only has `id, email, passwordHash?, name, role, createdAt`. `businessName`, `logoUrl`, `location` only exist on `VendorProfile`. Buyers (e.g., `"Kala Cerita Roastery (Jakarta Selatan)"`) have no company/location/avatar column on `User`. | Add optional `companyName?`/`location?` on `User` or store buyer delivery locations in `Order.address` JSON; map `VendorProfile` fields for vendors. |

---

## 4. Risk List — Synchronous & Prototype Assumptions in the UI

1. **Synchronous Zustand Store Lookups Causing False 404s / Hydration Mismatch**
   - `src/app/product/[slug]/page.tsx`, `src/app/rfq/new/page.tsx`, `src/app/rfq/[id]/page.tsx`, and `src/app/seller/rfq/[id]/page.tsx` call `getBySlug(slug)` or `getRFQById(id)` synchronously during initial render and immediately render an error/not-found screen if `undefined`.
   - **Mitigation:** Convert catalog/detail/RFQ pages to `async` Server Components (or introduce proper `loading` + `error` states for client-fetched views) and use Next.js `notFound()`.

2. **Client-Side Catalog Filtering, Sorting, and Fake Loading (`src/app/marketplace/page.tsx`)**
   - Currently filters all products in `useMemo`, simulates network latency with `setTimeout(..., 350)`, does not paginate (`page`, `limit ≤ 50`), and omits `sortBy` and `listingFilter` from URL query params.
   - `src/components/marketplace/FilterSidebar.tsx` also hardcodes `ORIGINS`, `CATEGORIES`, and `CERTIFICATIONS` arrays instead of deriving available options from DB.
   - **Mitigation:** Move filtering, sorting, and pagination into `GET /api/products` and Server Component `searchParams` handling in M3; remove `setTimeout`.

3. **Unauthenticated, Synchronous Role Switching & Hardcoded Nav Links**
   - `Navbar.tsx`, `RoleSwitcher.tsx`, `ProductCard.tsx`, `RFQTrigger.tsx`, `VendorReplyForm.tsx`, `app/page.tsx`, and `seller/dashboard/page.tsx` read `useRoleStore` synchronously (`role === 'seller'` / `setRole('seller')`).
   - `Navbar.tsx` hardcodes `BUYER_NAV_ITEMS` (`/rfq/rfq-001`, badge `'2'`) and `SELLER_NAV_ITEMS` (`/seller/rfq/rfq-001`, badge `'1 Baru'`).
   - `seller/dashboard/page.tsx` only displays an inline "Pindah ke Mode Seller" button when `role === 'buyer'` instead of enforcing real RBAC and `VendorProfile.status === 'APPROVED'`.
   - **Mitigation:** Replace `useRoleStore` with Auth.js v5 session (`auth()` / `useSession()`), enforce route guards in `middleware.ts` + `requireRole()`, query real notification/pending RFQ counts, and keep quick-switching strictly as real credential sign-in behind `DEMO_MODE=true`.

4. **Synchronous Mutations + `setTimeout` Navigation in RFQ Flows**
   - `RFQForm.tsx` calls `submitRFQ(...)` synchronously and navigates after `setTimeout(..., 700)` without error handling or loading rollback on failure.
   - `CounterOfferForm.tsx` calls `acceptRFQ`, `counterOffer`, `rejectRFQ` synchronously and navigates after `setTimeout(..., 800)`.
   - `rfq/[id]/page.tsx` calls `acceptRFQ`, `rejectRFQ`, `moveToContract` synchronously without API latency states, optimistic error handling, or `409 Conflict` guards for concurrent state transitions.
   - **Mitigation:** Await `fetch('/api/rfqs...')` responses, display loading spinners until server confirmation, handle `400/401/403/409` JSON errors via `useToastStore`, and trigger `router.refresh()`.

5. **Synthetic `RFQTimeline` Without Persistent Events**
   - `src/components/rfq/RFQTimeline.tsx` reconstructs timeline steps from a single `RFQ` object (`status`, `requestedAt`, `updatedAt`), causing intermediate steps (e.g., when a counter-offer was sent vs. accepted) to share `updatedAt` or omit actor metadata.
   - **Mitigation:** Drive `RFQTimeline` from ordered `RfqEvent[]` rows stored in DB (M4).

6. **Cross-Store Coupling & Client-Computed Aggregate Ratings**
   - `useReviewStore` mutates `useProductStore.getState().updateProductRating(...)` synchronously after `submitReview`, `hideReview`, and `showReview`.
   - `ReviewForm.tsx` checks duplicate eligibility synchronously against `allReviews` in memory, and `product/[slug]/page.tsx` hardcodes `eligibleOrderId = role === 'buyer' ? 'FLJ-2026-001' : null`.
   - Note also: `ProductCard.tsx` (`product.rating`) and `product/[slug]/page.tsx` (`product.rating`) read `product.rating` while `ReviewList.tsx` computes its own average from `useReviewStore.reviews`—which causes initial seeded product ratings (`4.9 / 48` on `prod-001`) to diverge from the 2 seeded reviews (`4.5 / 2`) until a new review is submitted.
   - **Mitigation:** Compute aggregate rating server-side from `PUBLISHED` reviews consistently across `ProductCard`, product detail, and `ReviewList`; check review eligibility server-side against received `OrderItem`s in M6.

7. **Simulated B2C Cart, Wishlist, Payment, and Product Creation**
   - `ProductCard.tsx` holds `isWishlisted` in local `useState(false)` (lost on reload).
   - `product/[slug]/page.tsx` + `RetailVariantSelector.tsx` hold `cartItem` in local `useState` (no persistence or checkout).
   - `ContractView.tsx` simulates payment via `setTimeout(..., 900)` and PDF download via a toast without creating a transaction or calling Midtrans Snap.
   - `marketplace/page.tsx` "Tambah Produk Baru" modal has uncontrolled inputs and calls browser `alert(...)`.
   - `app/page.tsx` renders static hardcoded numbers (`"8+ Komoditas Premium"`, `"8 Produk Siap Kirim"`, etc.) and slices `products` client-side.
   - **Mitigation:** Wire Wishlist (M6), Cart + Midtrans Snap + Webhook (M5), and Vendor Product CRUD + Uploads (M3); replace `alert()` and local `toastMsg` states (`rfq/[id]`, `RFQForm`, `CounterOfferForm`, `ContractView`) with `useToastStore`.

8. **All Pages Marked `'use client'`**
   - Every route under `src/app/` is currently `'use client'` solely because of Zustand store hooks, preventing server-side data fetching, proper HTTP status codes, and session checks before render.
   - **Mitigation:** Gradually convert page shells to Server Components starting in M2/M3 while isolating interactive widgets (`FilterSidebar`, `ProductCard`, `ReviewForm`, `RFQForm`, etc.) as `'use client'` leaf components.

