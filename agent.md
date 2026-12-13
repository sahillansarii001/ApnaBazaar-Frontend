# Apna बाजार — Frontend Agent Documentation

## 1. Project Overview

**Apna बाजार** (*Har Zaroorat Ka Ek Bazaar*) is a multi-vendor neighbourhood grocery marketplace built with Expo and React Native. Customers shop from nearby kirana stores and combine eligible quantities on **Group Deals** to unlock tiered bulk discounts.

## 2. Project Objectives

- Reproduce all **28 mobile screens** and the **Apna Bazaar Design System** from Google Stitch project `238849667952718135` without altering colors, layout hierarchy, typography, or imagery.
- Support all five marketplace roles in one typed Expo Router codebase: **Customer**, **Vendor**, **Delivery Partner**, **Super Admin**, and **Building Admin**.
- Keep UI components decoupled from mock data and ready for backend integration with Node.js, Express.js, TypeScript, PostgreSQL, Prisma ORM, and Supabase Auth.

## 3. Technology Stack

- **Runtime & UI**: Expo SDK `~58.1.3`, React Native `0.88.2`, React `19.3.0`, TypeScript `~6.0.3`
- **Navigation**: Expo Router `~58.1.0` (`src/app/` file-based routing)
- **State & Data**: Zustand `^5.1.0`, TanStack Query `^5.108.7`
- **Forms & Validation**: React Hook Form `^7.93.0`, Zod `^4.6.7`, `@hookform/resolvers`
- **Media, Graphics & Hardware**: `expo-image`, `expo-camera`, `expo-location`, `react-native-svg`, `react-native-reanimated`, `react-native-gesture-handler`, `@expo/vector-icons`
- **Fonts**: `@expo-google-fonts/inter`, `@expo-google-fonts/noto-sans-devanagari`, `@expo-google-fonts/jetbrains-mono`
- **Realtime Readiness**: `socket.io-client`

## 4. Architecture and Development Decisions

- **Route / Feature Split**: Route files inside `src/app/` are minimal Expo Router exports; view logic lives in `src/features/<role>/`.
- **Centralized Design Tokens**: Colors, typography, spacing, border radii, and card elevation live in `src/theme/tokens.ts` and `src/theme/typography.ts` using Stitch exact hexes (`#176B45`, `#2E9D63`, `#FF9F43`, `#F7F9F6`, `#FFFFFF`, `#202820`, `#DDE5DB`) and tabular numerals.
- **Data Separation**: Typed API contracts (`src/types/`) and service modules (`src/services/`) read `EXPO_PUBLIC_API_URL` and toggle between `src/mocks/` seeds (`EXPO_PUBLIC_USE_MOCK_DATA=true`) and live HTTP requests.
- **Web Desktop Framing**: `MobileViewportFrame` constrains desktop web previews to `430px` centered over `#DDE5DB` while rendering full-bleed on phones.

## 5. Stitch Design Reference

- **Stitch Project ID**: `238849667952718135` (*Apna Bazaar Mobile App*)
- **Design System Node**: `Apna Bazaar — Design System` (`390px` mobile grid, `16px` page margins, `8px` spacing scale)
- **Authentic Assets**: 11 JPEG images extracted directly from Stitch (`src/assets/images/`) and mapped in `src/constants/stitchImages.ts`.

## 6. Screens Implemented

### Auth & Role Portal (`(auth)`)
- `role-portal` (`RolePortalScreen`): Mobile sign-in form + one-tap switcher across all 5 role apps.
- `register` (`RegisterScreen`): Account registration form with role selector and Zod validation.

### Customer App (`(customer)` — 5 Stitch screens + tab completion)
- `index` (`CustomerHomeScreen`): Location selector, cart badge, greeting + `Apna बाजार` header, search bar, Group Buying promo banner, 5×2 category grid, active Group Deal card, horizontal nearby shops, 2-column popular discounts, quick reorder.
- `group-deals/index` (`GroupDealsScreen`): Filter tabs (`All Deals`, `Nearby Deals`, `My Groups`, `Created by Me`), price rule notice, live deal cards, Create Group sheet.
- `group-deals/[dealId]` (`GroupDealDetailsScreen`): Hero card, creator badge, live tier pricing & progress bar, 4-tier grid, Price Protection Guarantee, participant list, sticky stepper + `Join Group`.
- `product/[productId]` (`ProductDetailsScreen`): Product image, stock badge, pack size selector, 4-tier discount matrix, nearby shop selector, sticky `Add to Cart` / `Join Group Deal`.
- `cart` (`MultiShopCartScreen`): Shop-grouped sections with package tags, quantity steppers, shop subtotals, bill breakdown (`₹665 - ₹40 + ₹15 = ₹640`), checkout confirmation sheet.
- `categories`, `orders`, `profile`: Category browser, order tracker, residency/role switching.

### Vendor App (`(vendor)` — 5 Stitch screens)
- `index` (`VendorHomeScreen`): Open/closed toggle, 2×2 KPIs, hourly sales bar chart, active Group Deal progress, recent order accept/reject card, low-stock alert.
- `orders` (`VendorOrdersScreen`): Status tabs (`New`, `Preparing`, `Ready`, `Done`) with live order stage transitions.
- `products` (`VendorProductsScreen`): Search, category/low-stock filters, `Edit` / `Restock` actions, floating `+ Add Product` sheet.
- `group-deals` (`VendorGroupDealsScreen`): Live shop deal progress, tier grid, `Create Deal` form.
- `earnings` (`VendorEarningsScreen` mapped to `Profile` tab): Available balance hero card (`Withdraw`), 2×2 breakdown, recent transactions ledger, role switch/logout.

### Delivery Partner App (`(delivery)` — 6 Stitch screens + profile)
- `index` (`DeliveryHomeScreen`): Online/offline duty toggle, 2×2 KPIs, active job card, incoming request preview, daily performance summary.
- `requests` (`DeliveryRequestsScreen`): Filter pills (`New`, `Active`, `Completed`), multi-shop and single-shop request cards with `Reject`, `Details`, `Accept`.
- `active-map` (`DeliveryActiveMapScreen`): Indiranagar route map with SVG polyline overlay, partner/shop/drop markers, turn-by-turn banner, recenter button, bottom action panel.
- `shop-pickup` (`DeliveryShopPickupScreen`): Shop card, `expo-camera` QR viewfinder with simulator fallback, per-package verification list, `Mark Picked Up`.
- `customer-delivery` (`DeliveryCustomerHandoverScreen`): Customer address & instructions, quick `Call` / `Navigate` / `Support`, `Handover QR Verified` summary, `Mark as Delivered`.
- `earnings` (`DeliveryEarningsScreen`) & `profile` (`DeliveryProfileScreen`).

### Super Admin App (`(super-admin)` — 6 Stitch screens)
- `index` (`SuperAdminHomeScreen`): 6 KPI cards, Daily Platform GMV bar chart, Pending Vendor Approvals queue, Platform Activity feed.
- `customers` (`SuperAdminCustomersScreen`): Search, status pills, customer cards with `View Profile` and `Suspend Account` / `Reactivate`.
- `vendor-verification` (`SuperAdminVendorVerificationScreen`): Registration details, 3 submitted KYC documents with preview modal, `Request Additional Documents`, `Reject Application` / `Approve Vendor`.
- `orders` (`SuperAdminOrdersScreen`): Status filter pills, platform order cards, details sheet.
- `analytics` (`SuperAdminAnalyticsScreen`): Monthly GMV hero (`₹1.42 Cr`), 2×2 growth KPIs, top-performing shops.
- `more` (`SuperAdminMoreScreen`): Marketplace Operations 2×2 grid + Finance, Promos & Support list.

### Building Admin App (`(building-admin)` — 6 Stitch screens)
- `index` (`BuildingHomeScreen`): 2×2 KPIs, Quick Actions grid, Next Coordination Window, Pending Resident Approvals.
- `floors-flats` (`BuildingFlatsScreen`): Floor-grouped flat cards (`Verified`, `Vacant`, `Pending`), `+ Add Floor`, `+ Add Flat`.
- `residents` (`BuildingResidentsScreen`): Filter pills (`Pending`, `Verified`, `Rejected`), `Reject` / `Approve Resident` actions.
- `deliveries` (`BuildingDeliveriesScreen`): Coordination Windows slot toggles, Incoming Delivery Partner card, privacy-safe Floor Overview.
- `announcements` (`BuildingAnnouncementsScreen`): Notice cards with create, edit, and delete modals.
- `profile` (`BuildingProfileScreen`): Building photo & address edit, 3-column metrics, admin settings & logout.

## 7. Features Implemented

- Multi-shop cart grouped per vendor with dynamic subtotal, group savings, and delivery fee calculation.
- Live Group Deal tier updates and participant addition on joining or creating a deal.
- Vendor order lifecycle transitions (`new` -> `preparing` -> `ready` -> `done`), inventory restocking, and deal publishing.
- Delivery partner duty status, assignment acceptance, QR package verification, and delivery completion payout updates.
- Super Admin customer suspension/reactivation and vendor KYC decision workflow.
- Building Admin floor/flat creation, resident approval workflow, delivery window toggles, and announcement CRUD.

## 8. Key Files and Folders

- `src/app/`: Expo Router file-system routes and tab/stack layouts (`_layout.tsx`).
- `src/components/`: Reusable UI primitives shared across all role interfaces.
- `src/features/`: Role-scoped screen implementations.
- `src/store/`: Zustand stores (`sessionStore`, `customerStore`, `vendorStore`, `deliveryStore`, `superAdminStore`, `buildingAdminStore`).
- `src/services/` & `src/mocks/`: API client, typed domain services, and isolated mock seeds.
- `src/theme/` & `src/constants/`: Stitch design tokens, typography styles, environment config, and static image map.
- `src/types/`: Domain entities and API request/response contracts.

## 9. Reusable Components

- `AppIcon`, `BrandLockup`, `MobileViewportFrame`, `ContextualHeader`, `IconCircleButton`, `RoleBottomBar`
- `ActionButton`, `StatusBadge`, `NumericBadge`, `NotificationDot`, `QuantityStepper`, `ProgressBar`
- `SearchField`, `FilterChipRow`, `MetricCard`, `BarChartCard`, `EmptyState`, `BottomSheetModal`

## 10. Navigation Structure

- Root `Stack` (`src/app/_layout.tsx`) hosts `(auth)`, `(customer)`, `(vendor)`, `(delivery)`, `(super-admin)`, and `(building-admin)`.
- Each role group uses a `<Tabs>` navigator backed by `RoleBottomBar` with stack child screens hidden from the bottom bar (`href: null`).

## 11. API Integration Status

- Currently running in mock mode (`EXPO_PUBLIC_USE_MOCK_DATA=true`) using `src/mocks/*`.
- Setting `EXPO_PUBLIC_USE_MOCK_DATA=false` and `EXPO_PUBLIC_API_URL` routes service calls in `src/services/*` to the backend REST API.

## 12. Verification Status and Pending Tasks

- **Completed checks**: `tsc --noEmit` (exit 0), `expo lint` (0 errors, 0 warnings), `expo-doctor` (20/20 passed), `expo export --platform web` (47 bundles + 74 assets), and `expo export --platform android` (Hermes bytecode bundle).
- **Pending integration**: Connect `src/services/*` and `socket.io-client` to the Node.js/Express/Prisma backend once `Server/` endpoints are built, and wire Supabase Auth inside `sessionStore`.
- **Pending device/visual checks**: Live Chrome DevTools inspection (blocked by missing Chrome remote debugging session) and native Android/iOS emulator rendering (no AVD or JDK configured on this machine).
