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

## 7. Features Implemented and Their Uses

- Auth & Role Portal (`src/features/auth/`): Authenticates users, validates onboarding fields (`react-hook-form` + `zod`), and switches active `UserRole` sessions across all 5 apps from a single entry flow.
- Product Search & Multi-Offer Browsing (`src/features/customer/`): Filters groceries by category or keyword and lets shoppers compare pack sizes and vendor offers before adding to cart.
- Neighborhood Group Buying (`group-deals`, `group-deals/[dealId]`): Pools multiple customer quantities toward tiered bulk pricing with live Reanimated threshold bars (`ProgressBar`) so nearby residents unlock lower unit prices together.
- Multi-Shop Cart & Checkout (`MultiShopCartScreen`): Groups items by vendor, computes per-shop subtotals, group savings, and delivery charges cleanly, and submits `UPI`, `Card`, or `COD` orders.
- Order Tracking & Reorder (`CustomerOrdersScreen`): Displays fulfillment progress across active customer orders and refills the cart from a prior order in one tap.
- Vendor Order & Inventory Management (`src/features/vendor/`): Toggles shop open status, moves orders across `new` -> `preparing` -> `ready` -> `done`, restocks or reprices products, publishes new group deals, and withdraws ledger balances.
- Delivery Fulfillment & Camera QR Verification (`src/features/delivery/`): Toggles partner duty status, accepts or rejects assignments, previews pickup/drop routes, scans parcel QR codes via `expo-camera` (`DeliveryShopPickupScreen`), records customer handovers, and tracks withdrawals.
- Super Admin Moderation & Analytics (`src/features/super-admin/`): Tracks GMV bar metrics and top shops, inspects merchant KYC documents (`VendorVerificationDoc`) to approve or reject vendors, monitors marketplace orders, and suspends or reactivates customer accounts.
- Building Society Coordination (`src/features/building-admin/`): Adds building floors and flats, approves or rejects resident applications, toggles delivery gate windows, edits society details, and runs announcement CRUD.
- Config-Driven Mock/API Switching (`src/services/`, `src/hooks/`, `src/mocks/`): Routes TanStack Query snapshots through `apiClient.ts` to either REST endpoints or isolated role seeds based on `EXPO_PUBLIC_USE_MOCK_DATA`.

## 8. File-by-File Reference (Every Tracked File)

Every file tracked in `Client/` (144 files total) serves a single bounded role:

### Root Configuration & Documentation

- `.env.example`: Environment template defining `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_SOCKET_URL`, `EXPO_PUBLIC_USE_MOCK_DATA`, `EXPO_PUBLIC_SUPABASE_URL`, and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- `.gitignore`: Excludes `node_modules/`, `.expo/`, `dist/`, `web-build/`, keystores, local `.env*` secrets, and generated native directories.
- `README.md`: Repository setup instructions, environment configuration guide, and workspace npm commands.
- `agent.md`: Project handbook covering overview, stack, architectural choices, Stitch scope, implemented features and uses, and per-file documentation.
- `app.json`: Expo manifest configuring app name (`Apna Bazaar`), scheme (`apnabazaar`), light UI mode, icons, splash screen, `typedRoutes`, and platform bundle identifiers.
- `eslint.config.js`: Flat ESLint ruleset extending `eslint-config-expo/flat` while ignoring `dist/*`.
- `package-lock.json`: Locked dependency resolution tree for repeatable installs.
- `package.json`: Package manifest defining Expo SDK 58 dependencies, scripts (`start`, `android`, `ios`, `web`, `build:web`, `lint`, `typecheck`), and `expo-router/entry`.
- `tsconfig.json`: Strict TypeScript settings extending `expo/tsconfig.base` with the `@/* -> ./src/*` path alias.

### Root App Router Entries (`src/app/`)

- `src/app/+html.tsx`: Custom web document shell applying `ScrollViewStyleReset` for browser scrolling behavior.
- `src/app/+not-found.tsx`: Unmatched route fallback screen offering navigation back to the app entry route.
- `src/app/_layout.tsx`: Root layout wrapping navigation in `GestureHandlerRootView`, `QueryClientProvider`, and `MobileViewportFrame`, holding `SplashScreen` until fonts load and exporting `ErrorBoundary`.
- `src/app/index.tsx`: Entry redirector reading `useSessionStore` to route signed-out visitors to `/(auth)/role-portal` or active sessions to their `UserRole` workspace.

### Auth Route Group (`src/app/(auth)/`)

- `src/app/(auth)/_layout.tsx`: Headerless Stack layout hosting `role-portal` and `register`.
- `src/app/(auth)/register.tsx`: Expo Router wrapper rendering `RegisterScreen`.
- `src/app/(auth)/role-portal.tsx`: Expo Router wrapper rendering `RolePortalScreen`.

### Customer Route Group (`src/app/(customer)/`)

- `src/app/(customer)/_layout.tsx`: Five-tab Customer navigator rendered via `RoleBottomBar` with hidden routes for `group-deals/[dealId]`, `product/[productId]`, and `cart`.
- `src/app/(customer)/index.tsx`: Customer Home tab route rendering `CustomerHomeScreen`.
- `src/app/(customer)/categories.tsx`: Customer Categories tab route rendering `CategoriesScreen`.
- `src/app/(customer)/group-deals/index.tsx`: Group Deals tab route rendering `GroupDealsScreen`.
- `src/app/(customer)/group-deals/[dealId].tsx`: Dynamic deal-detail route rendering `GroupDealDetailsScreen`.
- `src/app/(customer)/product/[productId].tsx`: Dynamic product-detail route rendering `ProductDetailsScreen`.
- `src/app/(customer)/cart.tsx`: Hidden-tab cart route rendering `MultiShopCartScreen`.
- `src/app/(customer)/orders.tsx`: Customer Orders tab route rendering `CustomerOrdersScreen`.
- `src/app/(customer)/profile.tsx`: Customer Profile tab route rendering `CustomerProfileScreen`.

### Vendor Route Group (`src/app/(vendor)/`)

- `src/app/(vendor)/_layout.tsx`: Five-tab Vendor navigator rendered via `RoleBottomBar` (`index`, `orders`, `products`, `group-deals`, `earnings`).
- `src/app/(vendor)/index.tsx`: Vendor Overview tab route rendering `VendorHomeScreen`.
- `src/app/(vendor)/orders.tsx`: Vendor Orders tab route rendering `VendorOrdersScreen`.
- `src/app/(vendor)/products.tsx`: Vendor Products tab route rendering `VendorProductsScreen`.
- `src/app/(vendor)/group-deals.tsx`: Vendor Group Deals tab route rendering `VendorGroupDealsScreen`.
- `src/app/(vendor)/earnings.tsx`: Vendor Earnings tab route rendering `VendorEarningsScreen`.

### Delivery Partner Route Group (`src/app/(delivery)/`)

- `src/app/(delivery)/_layout.tsx`: Four-tab Delivery Partner navigator rendered via `RoleBottomBar` with hidden fulfillment routes (`active-map`, `shop-pickup`, `customer-delivery`).
- `src/app/(delivery)/index.tsx`: Delivery Home tab route rendering `DeliveryHomeScreen`.
- `src/app/(delivery)/requests.tsx`: Delivery Requests tab route rendering `DeliveryRequestsScreen`.
- `src/app/(delivery)/earnings.tsx`: Delivery Earnings tab route rendering `DeliveryEarningsScreen`.
- `src/app/(delivery)/profile.tsx`: Delivery Profile tab route rendering `DeliveryProfileScreen`.
- `src/app/(delivery)/active-map.tsx`: Hidden-tab route preview screen rendering `DeliveryActiveMapScreen`.
- `src/app/(delivery)/shop-pickup.tsx`: Hidden-tab pickup and QR verification route rendering `DeliveryShopPickupScreen`.
- `src/app/(delivery)/customer-delivery.tsx`: Hidden-tab customer drop-off route rendering `DeliveryCustomerHandoverScreen`.

### Super Admin Route Group (`src/app/(super-admin)/`)

- `src/app/(super-admin)/_layout.tsx`: Five-tab Super Admin navigator rendered via `RoleBottomBar` with a hidden `vendor-verification` route.
- `src/app/(super-admin)/index.tsx`: Super Admin Home tab route rendering `SuperAdminHomeScreen`.
- `src/app/(super-admin)/customers.tsx`: Super Admin Customers tab route rendering `SuperAdminCustomersScreen`.
- `src/app/(super-admin)/orders.tsx`: Super Admin Orders tab route rendering `SuperAdminOrdersScreen`.
- `src/app/(super-admin)/analytics.tsx`: Super Admin Analytics tab route rendering `SuperAdminAnalyticsScreen`.
- `src/app/(super-admin)/more.tsx`: Super Admin More tab route rendering `SuperAdminMoreScreen`.
- `src/app/(super-admin)/vendor-verification.tsx`: Hidden-tab KYC inspection route rendering `SuperAdminVendorVerificationScreen`.

### Building Admin Route Group (`src/app/(building-admin)/`)

- `src/app/(building-admin)/_layout.tsx`: Five-tab Building Admin navigator rendered via `RoleBottomBar` with a hidden `floors-flats` route.
- `src/app/(building-admin)/index.tsx`: Building Admin Home tab route rendering `BuildingHomeScreen`.
- `src/app/(building-admin)/residents.tsx`: Building Residents tab route rendering `BuildingResidentsScreen`.
- `src/app/(building-admin)/deliveries.tsx`: Building Deliveries tab route rendering `BuildingDeliveriesScreen`.
- `src/app/(building-admin)/announcements.tsx`: Building Announcements tab route rendering `BuildingAnnouncementsScreen`.
- `src/app/(building-admin)/profile.tsx`: Building Admin Profile tab route rendering `BuildingProfileScreen`.
- `src/app/(building-admin)/floors-flats.tsx`: Hidden-tab floor and flat directory route rendering `BuildingFlatsScreen`.

### Visual Assets (`src/assets/images/`)

- `src/assets/images/app/android-icon-background.png`: Android adaptive launcher background plate.
- `src/assets/images/app/android-icon-foreground.png`: Android adaptive launcher foreground emblem.
- `src/assets/images/app/android-icon-monochrome.png`: Android monochrome launcher icon layer.
- `src/assets/images/app/favicon.png`: Browser tab icon configured in `app.json`.
- `src/assets/images/app/icon.png`: Default native application icon.
- `src/assets/images/app/splash-icon.png`: Splash screen brand graphic loaded via `expo-splash-screen`.
- `src/assets/images/building-green-heights.jpg`: Stitch residential apartment photo for Green Heights views.
- `src/assets/images/delivery-partner-vikram.jpg`: Stitch delivery partner portrait used on partner and tracking cards.
- `src/assets/images/map-indiranagar-route.jpg`: Stitch route preview map asset for active delivery tracking.
- `src/assets/images/product-amul-milk.jpg`: Stitch dairy thumbnail for catalog items and cart rows.
- `src/assets/images/product-atta-flour.jpg`: Stitch atta flour thumbnail for staples and bulk deals.
- `src/assets/images/product-basmati-rice.jpg`: Stitch basmati rice thumbnail for catalog and group deals.
- `src/assets/images/product-brown-eggs.jpg`: Stitch brown eggs thumbnail for product cards and vendor inventory.
- `src/assets/images/product-cooking-oil.jpg`: Stitch cooking oil thumbnail for staples and vendor listings.
- `src/assets/images/product-fresh-tomatoes.jpg`: Stitch fresh tomatoes thumbnail for produce listings.
- `src/assets/images/promo-group-buying.jpg`: Stitch hero banner illustration for the customer group-buying card.
- `src/assets/images/shop-sharma-grocery.jpg`: Stitch storefront image for local merchant cards and KYC previews.

### Reusable UI Components (`src/components/`)

- `src/components/ActionButton.tsx`: Button primitive supporting `ButtonVariant` appearances, icons, and disabled or loading states.
- `src/components/AppIcon.tsx`: Vector icon wrapper normalizing glyph family, size, and token colors.
- `src/components/BarChartCard.tsx`: Bar chart card displaying `BarDatum` values for sales, payouts, and platform GMV views.
- `src/components/BottomSheetModal.tsx`: Modal sheet container used for deal creation, checkout options, and inventory forms.
- `src/components/BrandLockup.tsx`: **Apna बाजार** brand mark and tagline header in compact or stacked layouts.
- `src/components/EmptyState.tsx`: Centered empty-list state with icon, title, message, and optional action button.
- `src/components/FilterChipRow.tsx`: Horizontal chip bar rendering `FilterChipOption` tabs for filtering queues and catalogs.
- `src/components/MetricCard.tsx`: KPI tile presenting summary metrics, icon badges, and trend captions.
- `src/components/MobileViewportFrame.tsx`: Responsive frame locking web previews at `MAX_MOBILE_FRAME_WIDTH` (`430`px) while staying edge-to-edge on devices.
- `src/components/ProgressBar.tsx`: Animated linear progress indicator built with `react-native-reanimated`.
- `src/components/QuantityStepper.tsx`: Plus/minus quantity selector shared by product details and multi-shop cart cards.
- `src/components/RoleBottomBar.tsx`: Bottom navigation bar consuming `RoleTabItem` metadata with active highlights and numeric badges.
- `src/components/ScreenHeader.tsx`: Role screen header (`ContextualHeader`) paired with circular icon actions (`IconCircleButton`).
- `src/components/SearchField.tsx`: Search bar input component with icon prefix and quick-clear trigger.
- `src/components/StatusBadge.tsx`: Status pill badges (`StatusBadge`), counter pills (`NumericBadge`), and notification indicators (`NotificationDot`).

### Constants, Hooks, Theme, Types & Utilities

- `src/constants/env.ts`: Typed environment wrapper (`appEnv`) exposing API URL, socket URL, mock toggle, and Supabase credentials.
- `src/constants/stitchImages.ts`: Static `require(...)` map (`stitchImages`) tying `StitchImageKey` names to bundled JPEG assets.
- `src/hooks/useMarketplaceQueries.ts`: TanStack Query hooks (`useCustomerCatalogQuery`, `useVendorDashboardQuery`, `useDeliveryWorkspaceQuery`, `useSuperAdminOverviewQuery`, `useBuildingAdminQuery`).
- `src/theme/tokens.ts`: Stitch design tokens (`palette`, `spacing`, `radii`, `motionDurations`, `cardElevation`, `MAX_MOBILE_FRAME_WIDTH`).
- `src/theme/typography.ts`: Loaded font definitions (`fontFamilies`) and shared text style presets (`typography`).
- `src/types/api.ts`: API response envelopes (`ApiResponse<T>`, `PaginatedResponse<T>`) and typed mutation request contracts.
- `src/types/domain.ts`: Domain interfaces and status unions for sessions, products, group deals, orders, delivery tasks, KYC docs, and building entities.
- `src/utils/formatters.ts`: Display formatters (`formatRupees`, `formatInitials`, `clampPercentage`).

### Feature Screens (`src/features/`)

- `src/features/auth/RegisterScreen.tsx`: New-user onboarding form validated with `react-hook-form` and `zod` for role and building selection.
- `src/features/auth/RolePortalScreen.tsx`: Login and instant demo-role switcher validated via `react-hook-form` and `zod`.
- `src/features/customer/CustomerHomeScreen.tsx`: Customer storefront displaying society address header, promo banner, quick categories, active group deals, and nearby shops.
- `src/features/customer/CategoriesScreen.tsx`: Searchable grocery directory with category chips and quick cart controls.
- `src/features/customer/ProductDetailsScreen.tsx`: Product page with pack options, vendor price comparison, group deal link, and quantity stepper.
- `src/features/customer/GroupDealsScreen.tsx`: Filterable group-deal list plus a Zod-validated sheet to start new neighborhood deals.
- `src/features/customer/GroupDealDetailsScreen.tsx`: Deal view showing quantity tiers, neighbor participant list, progress bar, and join dialog.
- `src/features/customer/MultiShopCartScreen.tsx`: Vendor-grouped cart calculating item subtotals, savings, delivery fees, payment choice, and checkout.
- `src/features/customer/CustomerOrdersScreen.tsx`: Customer order history screen displaying status badges and one-tap reorder.
- `src/features/customer/CustomerProfileScreen.tsx`: Customer profile for changing building/flat address, toggling preferences, and signing out.
- `src/features/vendor/VendorHomeScreen.tsx`: Store overview showing open/closed toggle, sales KPIs, pending order alerts, and hourly revenue chart.
- `src/features/vendor/VendorOrdersScreen.tsx`: Order pipeline screen transitioning vendor orders (`new` -> `preparing` -> `ready` -> `done`) or rejecting requests.
- `src/features/vendor/VendorProductsScreen.tsx`: Inventory manager supporting quick restock, price updates, and Zod-validated new item creation.
- `src/features/vendor/VendorGroupDealsScreen.tsx`: Merchant group-deal console listing active bulk campaigns and publishing new tiered deals.
- `src/features/vendor/VendorEarningsScreen.tsx`: Merchant payout summary, transaction feed, and instant withdrawal trigger.
- `src/features/delivery/DeliveryHomeScreen.tsx`: Partner shift dashboard with online/offline toggle, active task shortcut, and earnings summary.
- `src/features/delivery/DeliveryRequestsScreen.tsx`: Assignment queue enabling partners to inspect payout distance and accept or reject orders.
- `src/features/delivery/DeliveryActiveMapScreen.tsx`: Active route preview displaying shop pickup and building handover waypoints.
- `src/features/delivery/DeliveryShopPickupScreen.tsx`: Pickup checklist pairing `expo-camera` (`CameraView`) scanning and manual code verification before transit.
- `src/features/delivery/DeliveryCustomerHandoverScreen.tsx`: Handover verification view completing the delivery trip and crediting partner earnings.
- `src/features/delivery/DeliveryEarningsScreen.tsx`: Partner weekly earnings chart, payout ledger, and withdrawal sheet.
- `src/features/delivery/DeliveryProfileScreen.tsx`: Partner account screen showing KYC badge, shift metrics, and role switcher.
- `src/features/super-admin/SuperAdminHomeScreen.tsx`: Operations overview featuring GMV charts, order KPIs, and pending vendor review prompts.
- `src/features/super-admin/SuperAdminCustomersScreen.tsx`: Searchable customer table supporting account suspension and reactivation.
- `src/features/super-admin/SuperAdminOrdersScreen.tsx`: Marketplace order tracker across shops, partners, and delivery stages.
- `src/features/super-admin/SuperAdminAnalyticsScreen.tsx`: Platform performance analytics comparing GMV bars and top-performing merchants.
- `src/features/super-admin/SuperAdminVendorVerificationScreen.tsx`: Vendor KYC verification console reviewing submitted documents (`VendorVerificationDoc`) for approval or rejection.
- `src/features/super-admin/SuperAdminMoreScreen.tsx`: Admin control center linking verification routes and session management.
- `src/features/building-admin/BuildingHomeScreen.tsx`: Society dashboard displaying flat counts, pending resident alerts, and quick management routes.
- `src/features/building-admin/BuildingFlatsScreen.tsx`: Hierarchical floor and flat browser supporting new floor and flat additions.
- `src/features/building-admin/BuildingResidentsScreen.tsx`: Resident approval queue processing incoming flat verification requests.
- `src/features/building-admin/BuildingDeliveriesScreen.tsx`: Delivery window coordinator toggling active gate slots and inspecting floor summaries.
- `src/features/building-admin/BuildingAnnouncementsScreen.tsx`: Resident announcement CRUD workflow validated with `react-hook-form` and `zod`.
- `src/features/building-admin/BuildingProfileScreen.tsx`: Building profile editor updating society name/address and managing session exit.

### Mock Seeds, Services & Zustand Stores

- `src/mocks/customerSeed.ts`: Seed categories, nearby shops, products, group deals, starter multi-shop cart items, and past customer orders.
- `src/mocks/vendorSeed.ts`: Seed vendor orders, inventory SKUs, active deals, hourly sales points, and financial transactions.
- `src/mocks/deliverySeed.ts`: Seed delivery assignments, package QR codes, weekly trend bars, and payout history.
- `src/mocks/superAdminSeed.ts`: Seed platform customers, pending vendor KYC applications, marketplace orders, GMV data, and top shop stats.
- `src/mocks/buildingAdminSeed.ts`: Seed floors/flats, resident requests, delivery coordination windows, floor batch metrics, and announcements.
- `src/services/apiClient.ts`: Shared JSON HTTP helper (`requestJson`) injecting auth headers and throwing typed `ApiRequestError` responses.
- `src/services/customerService.ts`: Customer data adapter (`customerService.fetchCatalog`) delegating to REST or `customerSeed`.
- `src/services/vendorService.ts`: Vendor data adapter (`vendorService.fetchDashboard`) delegating to REST or `vendorSeed`.
- `src/services/deliveryService.ts`: Delivery data adapter (`deliveryService.fetchWorkspace`) delegating to REST or `deliverySeed`.
- `src/services/superAdminService.ts`: Super-admin data adapter (`superAdminService.fetchOverview`) delegating to REST or `superAdminSeed`.
- `src/services/buildingAdminService.ts`: Building-admin data adapter (`buildingAdminService.fetchBuildingState`) delegating to REST or `buildingAdminSeed`.
- `src/store/sessionStore.ts`: Auth state store handling `switchRole`, `setDeliveryAddress`, and `signOut`.
- `src/store/customerStore.ts`: Customer store managing search/category filters, multi-shop cart grouping (`getGroupedCart`), billing (`getBillSummary`), group deals, checkout, and reorder actions.
- `src/store/vendorStore.ts`: Vendor store managing shop status, order transitions/rejection, product additions/restocking/pricing, deal creation, and withdrawals.
- `src/store/deliveryStore.ts`: Delivery store managing duty toggle, assignment acceptance/rejection, QR verification (`verifyPackageByCode`), completion, and payouts.
- `src/store/superAdminStore.ts`: Super-admin store managing customer suspension toggles and vendor KYC decisions.
- `src/store/buildingAdminStore.ts`: Building-admin store managing floor/flat creation, resident moderation, delivery windows, announcements, and building profile updates.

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
