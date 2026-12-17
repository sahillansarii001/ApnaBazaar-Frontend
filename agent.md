# Apna बाजार — Frontend Agent Documentation

## 1. Project Overview

**Apna बाजार** (*Har Zaroorat Ka Ek Bazaar*) is a multi-vendor neighbourhood grocery marketplace built with Expo and React Native. Customers shop from nearby kirana stores and combine eligible quantities on **Group Deals** to unlock tiered bulk discounts.

## 2. Project Objectives

- Update every existing mobile screen so `Client` works seamlessly with either local mock seeds (`EXPO_PUBLIC_USE_MOCK_DATA=true`) or the live Node.js / Express / MongoDB backend (`EXPO_PUBLIC_USE_MOCK_DATA=false`).
- Support all five marketplace roles in one typed Expo Router codebase backed by unified server-verified login and RBAC: **Customer**, **Vendor**, **Delivery Partner**, **Super Admin**, and **Building Admin**.
- Keep UI components decoupled from transport details using typed REST services, Zustand stores, and Socket.IO room subscriptions (`src/services/socketClient.ts`).

## 3. Technology Stack

- **Runtime & UI**: Expo SDK `~58.1.3`, React Native `0.88.2`, React `19.3.0`, TypeScript `~6.0.3`
- **Navigation**: Expo Router `~58.1.0` (`src/app/` file-based routing)
- **State & Data**: Zustand `^5.1.0`, TanStack Query `^5.108.7`
- **Forms & Validation**: React Hook Form `^7.93.0`, Zod `^4.6.7`, `@hookform/resolvers`
- **Media, Graphics & Hardware**: `expo-image`, `expo-image-picker`, `expo-camera`, `expo-location`, `react-native-svg`, `react-native-reanimated`, `react-native-gesture-handler`, `@expo/vector-icons`
- **Fonts**: `@expo-google-fonts/inter`, `@expo-google-fonts/noto-sans-devanagari`, `@expo-google-fonts/jetbrains-mono`
- **Realtime Readiness**: `socket.io-client`

## 4. Architecture and Development Decisions

- **Route / Feature Split**: Route files inside `src/app/` are minimal Expo Router exports; view logic lives in `src/features/<role>/` and decomposes into single-component UI files inside `src/features/<role>/components/`.
- **Component & Seed Organization**: Shared UI lives under `src/components/{buttons,cards,common,forms,modals,navigation}/` with matching filenames per export, pure pricing and group-tier rules live in `src/features/customer/utils/`, and customer seeds split cleanly under `src/mocks/customer/`.
- **Centralized Design Tokens**: Colors, typography, spacing, border radii, and card elevation live in `src/theme/tokens.ts` and `src/theme/typography.ts` using Stitch exact hexes (`#176B45`, `#2E9D63`, `#FF9F43`, `#F7F9F6`, `#FFFFFF`, `#202820`, `#DDE5DB`) and tabular numerals.
- **Data Separation**: Typed API contracts (`src/types/`) and service modules (`src/services/`) read `EXPO_PUBLIC_API_URL` and toggle between `src/mocks/` seeds (`EXPO_PUBLIC_USE_MOCK_DATA=true`) and live HTTP requests.
- **Web Desktop Framing**: `MobileViewportFrame` constrains desktop web previews to `430px` centered over `#DDE5DB` while rendering full-bleed on phones.

## 5. Stitch Design Reference

- **Stitch Project ID**: `238849667952718135` (*Apna Bazaar Mobile App*)
- **Design System Node**: `Apna Bazaar — Design System` (`390px` mobile grid, `16px` page margins, `8px` spacing scale)
- **Authentic Assets**: 11 JPEG images extracted directly from Stitch (`src/assets/images/`) and mapped in `src/constants/stitchImages.ts`.

## 6. Screens Implemented

### Auth & Sign In (`(auth)`)
- `role-portal` (`RolePortalScreen`): Focused credential login screen asking only for email or mobile number (`identifier`) and password against `/api/v1/auth/login`, routing users automatically to their assigned dashboard (`ROLE_ENTRY_ROUTES`).
- `register` (`RegisterScreen`): Unified 3-step onboarding flow across Customer (First/Last Name, Phone, Email, optional Save Address As + GPS/PIN auto-fill), Vendor (First/Last Name, Shop Name, Phone, Email, Shop Address with GPS/PIN auto-fill without Save Address As, Map Link, optional Shop Image), Delivery Partner (First/Last Name, Phone, Email, Aadhaar KYC via DigiLocker), and Building Admin (First/Last Name, Designation in Society with Other custom input, Phone, Email, Building & Society Name, GPS/PIN Building Address, optional Total Floors/Flats, optional Building Photo), each followed by Email OTP verification (`EmailOtpVerificationStep`) and Password + Confirm Password creation (`SetPasswordStep`).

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
- `customers` (`SuperAdminCustomersScreen`): Multi-role Platform Users directory displaying role badges (`Customer`, `Vendor`, `Delivery Partner`, `Building Admin`, hiding platform Admins), role filter chips, search, 3-tab user management sheet (`View`, `Edit Details`, `Password` change), and account Suspend/Reactivate controls.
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
- `profile` (`BuildingProfileScreen`): Building photo (custom uploaded photo or Stitch fallback), approval status badge (`Verified` / `Pending Approval` / `Rejected` / `Suspended`), address edit sheet, 3-column floor/flat/resident metrics, admin settings & logout.

## 7. Features Implemented and Their Uses

- Auth & Role Portal (`src/features/auth/`): Authenticates users against `/api/v1/auth/login` and `/api/v1/auth/register` with `react-hook-form` + `zod` validation and enforces active `UserRole` routing via `useRoleWorkspaceGuard`.
- Live Workspace Guard & Socket Sync (`src/hooks/useRoleWorkspaceGuard.ts`, `src/services/socketClient.ts`): Protects all five role route layouts, hydrates stores from backend REST snapshots on login, and joins role/group Socket.IO rooms for real-time updates.
- Product Search & Multi-Offer Browsing (`src/features/customer/`): Filters groceries by category or keyword and lets shoppers compare pack sizes and vendor offers before adding to cart.
- Neighborhood Group Buying (`group-deals`, `group-deals/[dealId]`): Pools multiple customer quantities toward tiered bulk pricing with live Reanimated threshold bars (`ProgressBar`) so nearby residents unlock lower unit prices together.
- Multi-Shop Cart & Checkout (`MultiShopCartScreen`): Groups items by vendor, computes per-shop subtotals, group savings, and delivery charges cleanly, and submits `UPI`, `Card`, or `COD` orders.
- Order Tracking & Reorder (`CustomerOrdersScreen`): Displays fulfillment progress across active customer orders and refills the cart from a prior order in one tap.
- Vendor Order & Inventory Management (`src/features/vendor/`): Toggles shop open status, moves orders across `new` -> `preparing` -> `ready` -> `done`, restocks or reprices products, publishes new group deals, and withdraws ledger balances.
- Delivery Fulfillment & Camera QR Verification (`src/features/delivery/`): Toggles partner duty status, accepts or rejects assignments, previews pickup/drop routes, scans parcel QR codes via `expo-camera` (`DeliveryShopPickupScreen`), records customer handovers, and tracks withdrawals.
- Super Admin Moderation & Analytics (`src/features/super-admin/`): Tracks GMV bar metrics and top shops, inspects merchant KYC documents (`VendorVerificationDoc`) to approve or reject vendors, monitors marketplace orders, and suspends or reactivates customer accounts.
- Building Society Coordination (`src/features/building-admin/`): Adds building floors and flats, approves or rejects resident applications, toggles delivery gate windows, edits society details, and runs announcement CRUD.
- Config-Driven Mock/API Switching (`src/services/`, `src/hooks/`, `src/mocks/`): Routes TanStack Query snapshots through `apiClient.ts` to either REST endpoints or isolated role seeds based on `EXPO_PUBLIC_USE_MOCK_DATA`.

## 8. File-by-File Reference (Every Source & Config File)

Every source and config file in `Client/` (`196` files total, excluding `node_modules` and build caches) serves a single bounded role:

### Root Configuration & Documentation

- `.env.example`: Environment template listing all `EXPO_PUBLIC_*` frontend variables to copy into `.env.local`.
- `.env.local`: Local Expo environment file containing `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_SOCKET_URL`, `EXPO_PUBLIC_USE_MOCK_DATA`, and public client keys (gitignored via `.env*.local`).
- `.gitignore`: Excludes `node_modules/`, `.expo/`, `dist/`, `web-build/`, keystores, local `.env*` secrets, and generated native directories.
- `README.md`: Repository setup instructions, environment configuration guide, and workspace npm commands.
- `agent.md`: Project handbook covering overview, stack, architectural choices, Stitch scope, implemented features and uses, and per-file documentation.
- `app.json`: Expo manifest configuring app name (`Apna Bazaar`), scheme (`apnabazaar`), light UI mode, icons, splash screen, `typedRoutes`, and platform bundle identifiers.
- `eslint.config.js`: Flat ESLint ruleset extending `eslint-config-expo/flat` while ignoring `dist/*`.
- `expo-env.d.ts`: Expo CLI generated TypeScript ambient module declarations (gitignored).
- `package-lock.json`: Locked dependency resolution tree for repeatable installs.
- `package.json`: Package manifest defining Expo SDK 58 dependencies, scripts (`start`, `android`, `ios`, `web`, `build:web`, `lint`, `typecheck`), and `expo-router/entry`.
- `tsconfig.json`: Strict TypeScript settings extending `expo/tsconfig.base` with the `@/* -> ./src/*` path alias.

### Root App Router Entries (`src/app/`)

- `src/app/+html.tsx`: Custom web document shell applying `ScrollViewStyleReset` for browser scrolling behavior.
- `src/app/+not-found.tsx`: Unmatched route fallback screen offering navigation back to the app entry route.
- `src/app/_layout.tsx`: Root layout wrapping navigation in `GestureHandlerRootView`, `QueryClientProvider`, and `MobileViewportFrame`, holding `SplashScreen` until fonts load and exporting `ErrorBoundary`.
- `src/app/index.tsx`: Entry redirector opening the guest-accessible Customer Home storefront (`/(customer)`) when signed out or routing active sessions via `ROLE_ENTRY_ROUTES`.

### Auth Route Group (`src/app/(auth)/`)

- `src/app/(auth)/_layout.tsx`: Headerless Stack layout hosting `role-portal`, `register`, and `pending-approval`.
- `src/app/(auth)/pending-approval.tsx`: Expo Router wrapper rendering `PendingApprovalScreen`.
- `src/app/(auth)/register.tsx`: Expo Router wrapper rendering `RegisterScreen`.
- `src/app/(auth)/role-portal.tsx`: Expo Router wrapper rendering `RolePortalScreen`.

### Customer Route Group (`src/app/(customer)/`)

- `src/app/(customer)/_layout.tsx`: Five-tab Customer navigator rendered via `RoleBottomBar` allowing guest browsing (`allowGuest`) while redirecting non-customer sessions via `ROLE_ENTRY_ROUTES`.
- `src/app/(customer)/index.tsx`: Customer Home tab route rendering `CustomerHomeScreen`.
- `src/app/(customer)/categories.tsx`: Customer Categories tab route rendering `CategoriesScreen`.
- `src/app/(customer)/group-deals/index.tsx`: Group Deals tab route rendering `GroupDealsScreen`.
- `src/app/(customer)/group-deals/[dealId].tsx`: Dynamic deal-detail route rendering `GroupDealDetailsScreen`.
- `src/app/(customer)/product/[productId].tsx`: Dynamic product-detail route rendering `ProductDetailsScreen`.
- `src/app/(customer)/cart.tsx`: Hidden-tab cart route rendering `MultiShopCartScreen`.
- `src/app/(customer)/orders.tsx`: Customer Orders tab route rendering `CustomerOrdersScreen`.
- `src/app/(customer)/profile.tsx`: Customer Profile tab route rendering `CustomerProfileScreen`.

### Vendor Route Group (`src/app/(vendor)/`)

- `src/app/(vendor)/_layout.tsx`: Five-tab Vendor navigator rendered via `RoleBottomBar` (`index`, `orders`, `products`, `group-deals`, `earnings`), redirecting unapproved vendors to `/(auth)/pending-approval`.
- `src/app/(vendor)/index.tsx`: Vendor Overview tab route rendering `VendorHomeScreen`.
- `src/app/(vendor)/orders.tsx`: Vendor Orders tab route rendering `VendorOrdersScreen`.
- `src/app/(vendor)/products.tsx`: Vendor Products tab route rendering `VendorProductsScreen`.
- `src/app/(vendor)/group-deals.tsx`: Vendor Group Deals tab route rendering `VendorGroupDealsScreen`.
- `src/app/(vendor)/earnings.tsx`: Vendor Earnings tab route rendering `VendorEarningsScreen`.

### Delivery Partner Route Group (`src/app/(delivery)/`)

- `src/app/(delivery)/_layout.tsx`: Four-tab Delivery Partner navigator rendered via `RoleBottomBar` with hidden fulfillment routes (`active-map`, `shop-pickup`, `customer-delivery`), redirecting unapproved delivery partners to `/(auth)/pending-approval`.
- `src/app/(delivery)/index.tsx`: Delivery Home tab route rendering `DeliveryHomeScreen`.
- `src/app/(delivery)/requests.tsx`: Delivery Requests tab route rendering `DeliveryRequestsScreen`.
- `src/app/(delivery)/earnings.tsx`: Delivery Earnings tab route rendering `DeliveryEarningsScreen`.
- `src/app/(delivery)/profile.tsx`: Delivery Profile tab route rendering `DeliveryProfileScreen`.
- `src/app/(delivery)/active-map.tsx`: Hidden-tab route preview screen rendering `DeliveryActiveMapScreen`.
- `src/app/(delivery)/shop-pickup.tsx`: Hidden-tab pickup and QR verification route rendering `DeliveryShopPickupScreen`.
- `src/app/(delivery)/customer-delivery.tsx`: Hidden-tab customer drop-off route rendering `DeliveryCustomerHandoverScreen`.

### Super Admin Route Group (`src/app/(super-admin)/`)

- `src/app/(super-admin)/_layout.tsx`: Five-tab Super Admin navigator rendered via `RoleBottomBar` with hidden `vendor-verification` and `support` routes.
- `src/app/(super-admin)/index.tsx`: Super Admin Home tab route rendering `SuperAdminHomeScreen`.
- `src/app/(super-admin)/customers.tsx`: Super Admin Customers tab route rendering `SuperAdminCustomersScreen`.
- `src/app/(super-admin)/orders.tsx`: Super Admin Orders tab route rendering `SuperAdminOrdersScreen`.
- `src/app/(super-admin)/analytics.tsx`: Super Admin Analytics tab route rendering `SuperAdminAnalyticsScreen`.
- `src/app/(super-admin)/more.tsx`: Super Admin More tab route rendering `SuperAdminMoreScreen`.
- `src/app/(super-admin)/vendor-verification.tsx`: Hidden-tab KYC inspection route rendering `SuperAdminVendorVerificationScreen`.
- `src/app/(super-admin)/support.tsx`: Hidden-tab complaints queue route rendering `SuperAdminSupportScreen`.

### Building Admin Route Group (`src/app/(building-admin)/`)

- `src/app/(building-admin)/_layout.tsx`: Five-tab Building Admin navigator rendered via `RoleBottomBar` with a hidden `floors-flats` route.
- `src/app/(building-admin)/index.tsx`: Building Admin Home tab route rendering `BuildingHomeScreen`.
- `src/app/(building-admin)/residents.tsx`: Building Residents tab route rendering `BuildingResidentsScreen`.
- `src/app/(building-admin)/deliveries.tsx`: Building Deliveries tab route rendering `BuildingDeliveriesScreen`.
- `src/app/(building-admin)/announcements.tsx`: Building Announcements tab route rendering `BuildingAnnouncementsScreen`.
- `src/app/(building-admin)/profile.tsx`: Building Admin Profile tab route rendering `BuildingProfileScreen`.
- `src/app/(building-admin)/floors-flats.tsx`: Hidden-tab floor and flat directory route rendering `BuildingFlatsScreen`.

### Visual Assets (`src/assets/images/`)

- `src/assets/images/apna-bazaar-logo.png`: Official **Apna बाजार** trimmed emblem artwork rendered in `BrandLockup`.
- `src/assets/images/app/android-icon-background.png`: Pure white Android adaptive launcher background plate paired with `#FFFFFF` manifest tint.
- `src/assets/images/app/android-icon-foreground.png`: Android adaptive launcher foreground artwork sizing the official logo cleanly inside the 68% safe zone.
- `src/assets/images/app/android-icon-monochrome.png`: Transparent-alpha Android monochrome silhouette generated from the official logo.
- `src/assets/images/app/favicon.png`: Browser tab icon (`48x48`) derived from the official logo.
- `src/assets/images/app/icon.png`: Primary square (`1024x1024`) iOS and Android launcher icon featuring the centered official logo.
- `src/assets/images/app/splash-icon.png`: High-resolution (`1024x1024`) transparent-outer splash emblem rendered on `#FFFFFF` launch screens.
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

- `src/components/buttons/ActionButton.tsx`: Button primitive supporting `ButtonVariant` appearances (including solid `danger` sign-out styling), icons, and disabled or loading states.
- `src/components/buttons/IconCircleButton.tsx`: Circular header button with optional numeric counter badge or notification dot.
- `src/components/buttons/QuantityStepper.tsx`: Plus/minus quantity selector shared by product details and multi-shop cart cards.
- `src/components/cards/BarChartCard.tsx`: Bar chart card displaying `BarDatum` values for sales, payouts, and platform GMV views.
- `src/components/cards/MetricCard.tsx`: KPI tile presenting summary metrics, icon badges, and optional press navigation.
- `src/components/common/AppIcon.tsx`: Vector icon wrapper normalizing Stitch icon names, size, and token colors.
- `src/components/common/BrandLockup.tsx`: **Apna बाजार** official logo artwork component rendered via `expo-image` across auth and workspace headers (`compact` and `large` presets).
- `src/components/common/EmptyState.tsx`: Centered empty-list state with icon, title, message, and optional action button.
- `src/components/common/MobileViewportFrame.tsx`: Responsive frame locking web previews at `MAX_MOBILE_FRAME_WIDTH` (`430`px) while staying edge-to-edge on devices.
- `src/components/common/ProfileAvatarBadge.tsx`: Shared circular profile avatar displaying uploaded `avatarUrl` photos, static fallback artwork, or user initials across all role cards and `EditProfileSheet`.
- `src/components/common/ProgressBar.tsx`: Animated linear progress indicator built with `react-native-reanimated`.
- `src/components/common/SectionHeader.tsx`: Shared section heading with optional status badge, right link action, or muted subtitle.
- `src/components/common/StatusBadge.tsx`: Status pill badges (`StatusBadge`), counter pills (`NumericBadge`), and notification indicators (`NotificationDot`).
- `src/components/forms/DeliveryAddressFields.tsx`: Shared address form component featuring **Use Current Location** GPS reverse-geocoding auto-fill, automatic Indian 6-digit PIN code auto-fill (Area suggestions, City, and State), toggleable **Save Address As** (`Home`, `Work`, `Hotel`, `Other` with custom label input) plus toggleable `showFlatField`/`showBuildingField`/`showInstructionsField`, full street/area/city/state/PIN fields, and validation helpers (`validateAddressDraft`, `buildAddressPayload`).
- `src/components/forms/FilterChipRow.tsx`: Horizontal chip bar rendering `FilterChipOption` tabs for filtering queues and catalogs.
- `src/components/forms/OptionalImageField.tsx`: Shared optional photo picker/preview field with square/landscape aspect support and image removal, reused across Vendor Shop Image and Building Admin Photo uploads.
- `src/components/forms/SearchField.tsx`: Search bar input component with icon prefix and quick-clear trigger.
- `src/components/modals/BottomSheetModal.tsx`: Edge-to-edge modal sheet container (and shared `SheetDetailCard` helper) with Android soft-keyboard offset, numeric max-height, and safe bottom insets.
- `src/components/modals/EditProfileSheet.tsx`: Shared role-aware Edit Profile modal sheet (Profile Picture upload/removal via `pickOptionalPhoto`, `First Name`, `Last Name`, `Phone`, `Email`, plus role-specific delivery zone / shop details / vehicle info / building designation) reused across all five role profile screens.
- `src/components/navigation/ContextualHeader.tsx`: Contextual screen header with back navigation, title/mono subtitle, and optional right slot.
- `src/components/navigation/RoleBottomBar.tsx`: Bottom navigation bar consuming `RoleTabItem` metadata with active highlights and focus handlers.
- `src/components/navigation/StickyFooterBar.tsx`: Safe-area-aware bottom footer container for checkout, deal joining, pickup, and KYC decision bars.

### Constants, Hooks, Theme, Types & Utilities

- `src/constants/env.ts`: Typed environment wrapper (`appEnv`) rewriting loopback dev URLs dynamically to the active Expo Metro LAN host (or emulator host) alongside mock toggle and public client keys.
- `src/constants/roleRoutes.ts`: Canonical `ROLE_ENTRY_ROUTES` map and approval gate helpers (`isPartnerApprovalPending`, `resolvePostAuthRoute`) routing pending/rejected Vendor & Delivery Partner accounts to `/(auth)/pending-approval`.
- `src/constants/stitchImages.ts`: Static `require(...)` map (`stitchImages`) tying `StitchImageKey` names to bundled JPEG and official logo PNG assets.
- `src/hooks/useMarketplaceQueries.ts`: TanStack Query hooks (`useCustomerCatalogQuery`, `useVendorDashboardQuery`, `useDeliveryWorkspaceQuery`, `useSuperAdminOverviewQuery`, `useBuildingAdminQuery`).
- `src/hooks/useRoleWorkspaceGuard.ts`: Shared layout guard enforcing session/role matching plus `isPartnerApprovalPending` checks (with optional `allowGuest` storefront support), triggering store hydration, and opening authenticated Socket.IO connections.
- `src/theme/tokens.ts`: Stitch design tokens (`palette`, `spacing`, `radii`, `motionDurations`, `cardElevation`, `MAX_MOBILE_FRAME_WIDTH`).
- `src/theme/typography.ts`: Loaded font definitions (`fontFamilies`) and shared text style presets (`typography`).
- `src/types/api.ts`: API response envelopes (`ApiResponse<T>`, `PaginatedResponse<T>`) and typed mutation request contracts.
- `src/types/domain.ts`: Domain interfaces and status unions for sessions, products, group deals, orders, delivery tasks, KYC docs, and building entities.
- `src/utils/deviceLocation.ts`: Cross-platform GPS helper using `expo-location` (and Web Geolocation API) to resolve foreground coordinates for address auto-fill.
- `src/utils/formatters.ts`: Display formatters (`formatRupees`, `formatUnitRate`, `formatInitials`, `clampPercentage`).
- `src/utils/shopImagePicker.ts`: Cross-platform image picker utility (`pickOptionalPhoto` and `pickOptionalShopImage`) using `expo-image-picker` with customizable aspect ratios and optional compressed data URL output.

### Feature Screens, Components & Helpers (`src/features/`)

#### Auth (`src/features/auth/`)
- `src/features/auth/PendingApprovalScreen.tsx`: Super Admin approval gate shown to unapproved/rejected Vendors and Delivery Partners with applicant summary, live `/auth/me` status refresh (`Check Approval Status`), and red Log Out control.
- `src/features/auth/RegisterScreen.tsx`: Unified 3-step registration screen coordinating role-specific onboarding (`Customer` / `Vendor` / `Delivery` / `Building Admin` on `Step 1`), Email OTP verification (`Step 2`), and Password + Confirm Password creation (`Step 3`), routing unapproved partners to `PendingApprovalScreen`.
- `src/features/auth/components/BuildingAdminFields.tsx`: Building Admin Step-1 section collecting Society Designation (preset pills + `Other` custom input), Building & Full Society/RWA Name, GPS/PIN-autofilled Building Address (`DeliveryAddressFields` without Save As/Flat/Building duplication), optional Total Floors/Flats counts, and optional Building Photo (`OptionalImageField`).
- `src/features/auth/components/DeliveryDigiLockerCard.tsx`: Delivery Step-1 Aadhaar KYC card initiating live DigiLocker OAuth2 PKCE or non-production DigiLocker sandbox Aadhaar + OTP verification.
- `src/features/auth/components/DeliveryVehicleFields.tsx`: Delivery Step-1 vehicle details section collecting vehicle type presets (`Two-Wheeler`, `Electric Scooter`, `Bicycle`, `Cargo Auto`, `Other`), vehicle registration number (required for motorized vehicles), and optional preferred delivery zone.
- `src/features/auth/components/EmailOtpVerificationStep.tsx`: Step-2 UI verifying the 6-digit Email Address OTP (via Resend) with countdown resend and error handling.
- `src/features/auth/components/SetPasswordStep.tsx`: Step-3 password creation card validating minimum length and password confirmation match before calling `/auth/register`.
- `src/features/auth/components/VendorShopFields.tsx`: Vendor Step-1 section combining GPS/PIN-autofilled Shop Address (`DeliveryAddressFields` without Save Address As), Shop Location Map Link input/GPS generator, and optional Shop Image picker/preview.
- `src/features/auth/RolePortalScreen.tsx`: Credential-only Sign In screen (`identifier` email/phone + password with visibility toggle) displaying pending checkout prompts, continue-browsing back navigation, and automatic post-login routing.

#### Customer (`src/features/customer/`)
- `src/features/customer/CustomerHomeScreen.tsx`: Guest-accessible Customer storefront composing header, promo banner, category grid, active group deal, nearby shops, popular discounts, conditional reorder card, and sheets.
- `src/features/customer/CategoriesScreen.tsx`: Searchable grocery directory with category chips and quick cart controls.
- `src/features/customer/ProductDetailsScreen.tsx`: Product page with pack options, vendor price comparison, group deal link, and footer actions.
- `src/features/customer/GroupDealsScreen.tsx`: Filterable group-deal list prompting sign-in before creating new neighborhood deals.
- `src/features/customer/GroupDealDetailsScreen.tsx`: Deal view pairing hero card, tier progress breakdown, price protection notice, participant list, and sign-in-gated join stepper.
- `src/features/customer/MultiShopCartScreen.tsx`: Vendor-grouped cart coordinating per-shop packages, bill summary, login-at-checkout gating with post-auth auto-resume, and payment confirmation.
- `src/features/customer/CustomerOrdersScreen.tsx`: Customer order history screen showing a sign-in prompt for guests or order status cards with one-tap reorder.
- `src/features/customer/CustomerProfileScreen.tsx`: Customer profile showing Guest status with Sign In when logged out, or account details, `Edit Profile` sheet, delivery address details, and Sign Out when logged in.
- `src/features/customer/components/CustomerHomeHeader.tsx`: Customer home header displaying active building address, bag badge count, notifications button, brand mark, and search field.
- `src/features/customer/components/GroupBuyingPromoBanner.tsx`: Hero group-buying banner showcasing collective neighbor savings and live deal count.
- `src/features/customer/components/CategoryShortcutGrid.tsx`: Five-column category shortcut grid linking straight into filtered product browsing.
- `src/features/customer/components/FeaturedGroupDealCard.tsx`: Active group-deal preview card on home showing progress, next tier price, and join action.
- `src/features/customer/components/NearbyShopsCarousel.tsx`: Horizontal store strip highlighting nearby kirana ratings, ETAs, and active group deals.
- `src/features/customer/components/ProductCatalogCard.tsx`: Shared 2-column grocery product card with discount tag, pricing, quick Add button, and compact `- <qty> +` cart stepper synced to cart state.
- `src/features/customer/components/DeliveryAddressSheet.tsx`: Saved customer address selector (`Home`, `Work`, `Hotel`, `Other`) and inline GPS/manual new-address creator used across Home, Profile, and pre-checkout gating.
- `src/features/customer/components/CustomerNotificationsSheet.tsx`: Modal alert tray surfacing live group-deal progress and order dispatch notices.
- `src/features/customer/components/DealTierBreakdownCard.tsx`: Live group-deal pricing header, savings estimator, progress bar, and 4-column tier matrix.
- `src/features/customer/components/PriceProtectionNoticeCard.tsx`: Notice box guaranteeing locked tier pricing even if higher volume thresholds are missed.
- `src/features/customer/components/DealParticipantsListCard.tsx`: Neighbor participant list showing creator badge, flat details, and committed quantities.
- `src/features/customer/components/VendorCartGroupCard.tsx`: Per-vendor package card displaying items, compact quantity steppers, and shop subtotal.
- `src/features/customer/components/CartBillSummaryCard.tsx`: Multi-shop checkout summary breaking down MRP subtotal, group savings, building delivery fee, and net total.
- `src/features/customer/components/CheckoutPaymentSheet.tsx`: Bottom sheet selecting `UPI`, `Card`, or `COD` payment method and confirming order placement.
- `src/features/customer/components/GroupDealFeedCard.tsx`: Group-deal feed item displaying remaining time, neighbor count, progress bar, and next discount target.
- `src/features/customer/components/CreateGroupDealSheet.tsx`: Zod-validated modal sheet letting residents start a new eligible product group deal.
- `src/features/customer/components/ProductDiscountTiersCard.tsx`: 4-tile bulk discount preview card embedded inside product details.
- `src/features/customer/components/NearbyShopOffersSection.tsx`: Interactive radio selector comparing nearby vendor unit prices and group-deal availability.
- `src/features/customer/utils/cartPricing.ts`: Pure helpers grouping cart items by shop (`groupCartItemsByShop`) and computing bill totals (`calculateCartBillSummary`).
- `src/features/customer/utils/groupDealTiers.ts`: Pure group-buying helpers resolving unlocked tiers (`resolveTierUnitPrice`), merging commitments (`applyGroupDealContribution`), and building new campaigns (`buildGroupDealRecord`).

#### Vendor (`src/features/vendor/`)
- `src/features/vendor/VendorHomeScreen.tsx`: Store dashboard composing shop header, 2x2 KPIs, hourly sales chart, active group deal card, latest incoming order, and low-stock alert.
- `src/features/vendor/VendorOrdersScreen.tsx`: Order pipeline screen transitioning vendor orders (`new` -> `preparing` -> `ready` -> `done`) or rejecting requests.
- `src/features/vendor/VendorProductsScreen.tsx`: Searchable and filterable inventory screen managing restocks, edits, and new SKUs.
- `src/features/vendor/VendorGroupDealsScreen.tsx`: Merchant group-deal console listing active bulk campaigns and triggering new deal launches.
- `src/features/vendor/VendorEarningsScreen.tsx`: Merchant account card with `Edit Profile` sheet, payout summary, transaction feed, and instant withdrawal trigger.
- `src/features/vendor/components/VendorDashboardHeader.tsx`: Storefront header displaying Sharma Grocery avatar, Open/Closed toggle, and notification action.
- `src/features/vendor/components/VendorPendingOrderCard.tsx`: Incoming order alert card offering quick reject and accept-to-preparing buttons.
- `src/features/vendor/components/VendorLowStockAlertCard.tsx`: Accent alert strip flagging low-stock staples and linking directly to inventory replenishment.
- `src/features/vendor/components/VendorInventoryCard.tsx`: Inventory row card showing SKU stock status badge, pack size, unit price, and restock or edit action.
- `src/features/vendor/components/VendorProductFormSheet.tsx`: Zod-validated bottom sheet adding new catalog SKUs or updating existing prices and stock counts.
- `src/features/vendor/components/VendorActiveDealCard.tsx`: Merchant deal campaign card tracking committed quantity toward wholesale tiers.
- `src/features/vendor/components/LaunchVendorDealSheet.tsx`: Zod-validated modal sheet publishing a new merchant group deal.

#### Delivery Partner (`src/features/delivery/`)
- `src/features/delivery/DeliveryHomeScreen.tsx`: Partner dashboard composing header, online/offline card, shift KPIs, active delivery card, next request preview, and rating card.
- `src/features/delivery/DeliveryRequestsScreen.tsx`: Assignment queue enabling partners to inspect payout distance and accept or reject orders.
- `src/features/delivery/DeliveryActiveMapScreen.tsx`: Active route preview displaying shop pickup and building handover waypoints.
- `src/features/delivery/DeliveryShopPickupScreen.tsx`: Shop pickup workflow pairing live QR scanning with package checklist confirmation before transit.
- `src/features/delivery/DeliveryCustomerHandoverScreen.tsx`: Handover verification view completing the delivery trip and crediting partner earnings.
- `src/features/delivery/DeliveryEarningsScreen.tsx`: Partner weekly earnings chart, payout ledger, and withdrawal trigger.
- `src/features/delivery/DeliveryProfileScreen.tsx`: Partner account screen showing KYC badge, partner contact/vehicle details, `Edit Profile` sheet, shift metrics, and Sign Out.
- `src/features/delivery/components/DeliveryPartnerHeader.tsx`: Partner header displaying Vikram Singh avatar, online/offline status badge, and request notifications button.
- `src/features/delivery/components/DeliveryShiftStatusCard.tsx`: Hero shift availability toggle switching partner online/offline status for the Indiranagar zone.
- `src/features/delivery/components/ActiveDeliverySummaryCard.tsx`: Current assignment card offering direct navigation and QR scan shortcuts.
- `src/features/delivery/components/NextDeliveryRequestCard.tsx`: Incoming delivery preview card on home with details link and quick acceptance.
- `src/features/delivery/components/RouteMapCanvas.tsx`: Annotated route canvas rendering Stitch map artwork, SVG path overlay, turn-by-turn banner, markers, and recenter control.
- `src/features/delivery/components/DeliveryRouteBottomPanel.tsx`: Pull-up route panel summarizing pickup address, next drop stop, payment label, contact, and arrival actions.
- `src/features/delivery/components/PickupQrScannerCard.tsx`: Camera viewfinder wrapper using `expo-camera` (`CameraView`) with fallback simulation on web.
- `src/features/delivery/components/PickupPackageChecklist.tsx`: Interactive checklist confirming scanned QR labels per bag before departure.

#### Super Admin (`src/features/super-admin/`)
- `src/features/super-admin/SuperAdminHomeScreen.tsx`: Operations overview featuring GMV charts, order KPIs, pending vendor review prompts, and activity feed.
- `src/features/super-admin/SuperAdminCustomersScreen.tsx`: Multi-role Platform Users directory differentiating Customers, Vendors, Delivery Partners, and Building Admins (excluding platform Admins) via color-coded role badges, role filter chips, and a 3-mode sheet (`View`, `Edit Details`, `Password` reset) plus account suspension/reactivation.
- `src/features/super-admin/SuperAdminOrdersScreen.tsx`: Marketplace order tracker across shops, partners, delivery destination preview, and detailed multi-section order inspection.
- `src/features/super-admin/SuperAdminAnalyticsScreen.tsx`: Platform performance analytics comparing GMV bars and top-performing merchants.
- `src/features/super-admin/SuperAdminVendorVerificationScreen.tsx`: Vendor KYC verification console with queue status filter chips (`Pending`, `Docs Req`, `Approved`, `Rejected`, `All`), multi-shop queue switcher, rich document preview sheet, and review-note modal for rejections or document requests.
- `src/features/super-admin/SuperAdminSupportScreen.tsx`: Full Support & Complaints workspace featuring status KPI counters, search + status filters, customer/order metadata, live reply conversation thread, resolution notes, and stage transition controls (`In Progress`, `Escalate`, `Resolve`, `Close`).
- `src/features/super-admin/SuperAdminMoreScreen.tsx`: Admin control center displaying personal Super Admin account card with `Edit Profile` sheet, verification and Support & Complaints page routes, Delivery Partner Approve/Reject controls, bordered module sheets, refund decisions, and session management.
- `src/features/super-admin/components/SuperAdminOrderDetailModal.tsx`: Structured order audit sheet presenting stage/payment pills, customer destination/contact, shop-wise splits with line items and QR verification badges, assigned delivery partner + vehicle details, full financial ledger, and chronological status timeline.
- `src/features/super-admin/components/VendorApplicationSummaryCard.tsx`: Merchant summary card displaying real uploaded shop photo or Stitch fallback, `OTP Verified` pill, structured address/PIN, owner phone/email, and map link launch.
- `src/features/super-admin/components/VendorSubmittedDocumentsSection.tsx`: Submitted KYC documents list with verification status pills, individual preview triggers, and helpful empty state when no extra documents are attached.

#### Building Admin (`src/features/building-admin/`)
- `src/features/building-admin/BuildingHomeScreen.tsx`: Society dashboard displaying flat counts, pending resident alerts, next coordination slot, and quick routes.
- `src/features/building-admin/BuildingFlatsScreen.tsx`: Hierarchical floor and flat browser with labeled form sheets for new floors and flats.
- `src/features/building-admin/BuildingResidentsScreen.tsx`: Resident approval queue processing incoming flat verification requests.
- `src/features/building-admin/BuildingDeliveriesScreen.tsx`: Delivery window coordinator toggling active gate slots and inspecting privacy-safe floor overviews.
- `src/features/building-admin/BuildingAnnouncementsScreen.tsx`: Resident announcement manager listing society notices and launching edit/create modals.
- `src/features/building-admin/BuildingProfileScreen.tsx`: Building profile viewer & editor displaying uploaded building photo or Stitch artwork fallback, live approval badge (`Pending Approval` / `Verified`), declared/active floor & flat metrics, admin personal `Edit Profile` sheet (name, phone, email, society designation), and logout.
- `src/features/building-admin/components/AnnouncementCard.tsx`: Society notice card displaying category pill, timestamp, recipient reach, edit, and delete controls.
- `src/features/building-admin/components/AnnouncementFormSheet.tsx`: Zod-validated bottom sheet creating or editing resident notices across announcement categories.

### Mock Seeds, Services & Zustand Stores

- `src/mocks/customer/categoriesAndShopsSeed.ts`: Seed product categories, nearby kirana stores, and base rice tier ladder.
- `src/mocks/customer/productsCatalogSeed.ts`: Seed grocery catalog SKUs, pack sizes, nearby vendor offers, and featured homepage flags.
- `src/mocks/customer/groupDealsSeed.ts`: Seed active neighborhood group deals, tier tables, and initial resident participant lists.
- `src/mocks/customer/cartAndOrdersSeed.ts`: Seed starter multi-shop cart items and historical customer orders.
- `src/mocks/vendorSeed.ts`: Seed vendor orders, inventory SKUs, active deals, hourly sales points, and financial transactions.
- `src/mocks/deliverySeed.ts`: Seed delivery assignments, package QR codes, weekly trend bars, and payout history.
- `src/mocks/superAdminSeed.ts`: Seed platform customers, pending vendor KYC applications, marketplace orders, GMV data, and top shop stats.
- `src/mocks/buildingAdminSeed.ts`: Seed floors/flats, resident requests, delivery coordination windows, floor batch metrics, and announcements.
- `src/services/apiClient.ts`: Shared JSON HTTP helper (`requestJson`) injecting auth headers and translating both server errors and unreachable-host network errors into typed `ApiRequestError` responses.
- `src/services/authService.ts`: Authentication service handling `/auth/login`, `/auth/register/otp/request`, `/auth/register/otp/verify`, `/auth/digilocker/*`, `/auth/register`, self-profile updates (`PATCH /users/me`), and role session mapping for mock or live API mode.
- `src/services/buildingAdminService.ts`: Building-admin data adapter delegating `/buildings/me/*` (including photo URL, declared floors/flats, and `approvalStatus`), `/residents/*`, `/announcements/*`, or `buildingAdminSeed`.
- `src/services/customerService.ts`: Customer data adapter connecting catalog, cart, coupons, group deals, shares, reverse-geocoding, PIN code lookup, saved customer addresses, multi-shop checkout, sandbox payment authorization, orders, and notifications.
- `src/services/deliveryService.ts`: Delivery adapter connecting rider workspace, duty status, atomic assignment accept/reject, signed `ABQR1` QR token verification, delivery completion, and withdrawals.
- `src/services/socketClient.ts`: Socket.IO client manager (`connectRealtimeSocket`, `subscribeToGroupDealRoom`, `subscribeToOrderRoom`, `disconnectRealtimeSocket`).
- `src/services/superAdminService.ts`: Super-admin data adapter connecting platform overview analytics, vendor KYC approvals, delivery partner verification approvals (`/admin/delivery-partners/:id/verification`), user profile editing & password resets (`/admin/users/:userId`, `/admin/users/:userId/password`, `/admin/users/:userId/status`), support ticket resolution (`/support/tickets`, `/support/tickets/:id/replies`, `/support/tickets/:id/status`), and refund decisions.
- `src/services/vendorService.ts`: Vendor data adapter connecting shop dashboard, open/closed toggle, order status transitions, inventory restock, SKU creation, group deals, and payouts.
- `src/store/sessionStore.ts`: Auth state store handling `loginWithCredentials`, `registerAccount`, `refreshSession` (`/auth/me`), `updateMyProfile` (`PATCH /users/me`), `loadSavedAddresses`, `saveCustomerAddress`, `selectSavedAddress`, `pendingAuthAction` redirect state, `setDeliveryAddress`, and `signOut`.
- `src/store/customerStore.ts`: Customer store coordinating search/category filters, local guest cart merging on sign-in, authenticated group deal joins/launches, checkout, and pure pricing helpers.
- `src/store/vendorStore.ts`: Vendor store managing shop status, order transitions/rejection, product additions/restocking/pricing, deal creation, and withdrawals.
- `src/store/deliveryStore.ts`: Delivery store managing duty toggle, assignment acceptance/rejection, QR verification (`verifyPackageByCode`), completion, and payouts.
- `src/store/superAdminStore.ts`: Super-admin store managing multi-role user directory moderation (`toggleUserAccount`, `updatePlatformUser`, `changePlatformUserPassword`), vendor KYC decisions, and delivery partner approval decisions.
- `src/store/buildingAdminStore.ts`: Building-admin store managing building approval status, uploaded photo, declared floor/flat counts, floor/flat creation, resident moderation, delivery windows, announcements, and building profile updates.

## 9. Reusable Components

- `AppIcon`, `BrandLockup`, `MobileViewportFrame`, `ContextualHeader`, `IconCircleButton`, `RoleBottomBar`, `StickyFooterBar`, `SectionHeader`
- `ActionButton`, `StatusBadge`, `NumericBadge`, `NotificationDot`, `QuantityStepper`, `ProgressBar`
- `SearchField`, `FilterChipRow`, `MetricCard`, `BarChartCard`, `EmptyState`, `BottomSheetModal`, `EditProfileSheet`

## 10. Navigation Structure

- Root `Stack` (`src/app/_layout.tsx`) hosts `(auth)`, `(customer)`, `(vendor)`, `(delivery)`, `(super-admin)`, and `(building-admin)`.
- Each role group uses a `<Tabs>` navigator backed by `RoleBottomBar` with stack child screens hidden from the bottom bar (`href: null`).

## 11. API Integration Status

- Live backend mode (`EXPO_PUBLIC_USE_MOCK_DATA=false` in `.env.local` and `.env.example`) connects all five role applications (`(auth)`, `(customer)`, `(vendor)`, `(delivery)`, `(super-admin)`, `(building-admin)`) to `Server/` `/api/v1` REST APIs and Socket.IO events while preserving mock seeds behind `EXPO_PUBLIC_USE_MOCK_DATA=true`.
- Authentication (`/auth/login`, `/auth/register`), server-side cart & multi-shop checkout (`/cart`, `/orders/checkout`, `/payments/sandbox-authorize` & `/payments/verify`), live Group Deals (`/groups/*`, `subscribe:group`), Vendor KYC & catalog CRUD, cryptographic `ABQR1` pickup & handover verification (`/qr/verify`), Super Admin refunds/moderation (`/admin/*`, `/refunds/*`), and Building Admin coordination (`/buildings/me/*`, `/residents/*`, `/announcements/*`) are connected.

## 12. Verification Status and Pending Tasks

- **Completed checks (after final edits)**: `npm run typecheck` (`tsc --noEmit`, 0 errors), `npm run lint` (`expo lint`, 0 errors, 0 warnings), `npx expo export --platform web` (1843 bundled modules), and `npx expo export --platform android --output-dir dist-android` (6.1MB Hermes bytecode `.hbc` bundle).
- **Pending external/device checks**: Production payment sheet UI checkout using live Razorpay SDK keys (currently verified through server `/payments/sandbox-authorize` + HMAC `/payments/verify`) and native Android/iOS emulator visual rendering (no local AVD/JDK installed).

---

## 13. Recent Updates (2026-12-15)

### 13.1 Unified Brand Header Across All Role Home Screens

**Objective**: Consistent branding — only the **Apna बाजार** logo appears at the top right of every role home screen; left-side avatars/icons removed.

**Files Modified**:

| File | Change |
|------|--------|
| `src/features/customer/components/CustomerHomeHeader.tsx` | Moved `BrandLockup` into the right action button row (beside Cart + Notifications). Removed duplicate logo from greeting row. |
| `src/features/vendor/components/VendorDashboardHeader.tsx` | Removed `stitchImages.sharmaGrocery` shop avatar import; kept shop name only on left; added `BrandLockup` on right beside Notifications. |
| `src/features/delivery/components/DeliveryPartnerHeader.tsx` | Removed `stitchImages.deliveryPartnerVikram` avatar import; kept partner first name only on left; added `BrandLockup` on right beside Online badge + Notifications. |
| `src/features/building-admin/BuildingHomeScreen.tsx` | Removed admin avatar with initials; kept greeting + building name on left; added `BrandLockup` on right beside Verified badge + Notifications. |
| `src/features/super-admin/SuperAdminHomeScreen.tsx` | Removed "SA" avatar circle; kept "Good Morning, Admin" on left; added `BrandLockup` on right beside Live badge + Notifications. |

**New File Created**:
- `src/components/navigation/UnifiedHeader.tsx` — Reusable header primitive (`leftSlot`, `rightSlot`, `greeting`, `tagline`, `showBrandLogo`) for future screens needing consistent layout.

**Result**: All five role home screens now show the same visual hierarchy:
```
[Left: role-specific context] ────────────────────────── [Right: actions + BrandLockup]
```

### 13.2 End-to-End Flow Verification (Order → Vendor → Delivery → Building Admin → Super Admin)

Verified complete real-time data synchronization across all roles:

| Step | Actor | Store / Service | Key Socket Events Emitted |
|------|-------|-----------------|---------------------------|
| 1. Place Order | Customer | `customerStore.checkoutMultiShopCart()` → `ordersService.createMultiShopCheckout()` | `shop:{id}` `order:created`, `delivery:{id}` `delivery:assigned`, `admin:operations` `order:created`, `building:{id}` `building:delivery_updated`, `user:{id}` `order:status_updated` |
| 2. Process Order | Vendor | `vendorStore.updateOrderStatus()` → `vendorsService.updateVendorOrderStatus()` | `order:{id}` `order:status_updated`, `delivery:{id}` `order:status_updated`, `admin:operations` `order:status_updated`, `building:{id}` `building:delivery_updated`, `user:{id}` `order:status_updated` |
| 3. Accept & Deliver | Delivery Partner | `deliveryStore.acceptAssignment()` → `deliveryService.acceptAssignment()` → `startOutForDelivery()` → `completeDelivery()` | `order:{id}` `order:status_updated` (ASSIGNED_FOR_DELIVERY → OUT_FOR_DELIVERY → DELIVERED), `admin:operations`, `building:{id}`, `user:{id}`, `shop:{id}` |
| 4. Monitor | Building Admin | `buildingAdminStore.hydrateBuildingWorkspace()` | Receives `building:delivery_updated` in real-time |
| 5. Oversee | Super Admin | `superAdminStore.hydrateAdminOverview()` | Subscribed to `admin:operations` room; receives all order/delivery events |

**Data Consistency**: Every role sees identical `Order.overallStatus` and `ShopOrder.status` transitions in real-time via Socket.IO room subscriptions.

---

## 14. File-by-File Reference Updates (New/Modified Files)

### New Files

- `src/components/navigation/UnifiedHeader.tsx` — Generic header shell used by future screens; accepts `leftSlot`, `rightSlot`, `greeting`, `tagline`, `showBrandLogo` (default true). Renders `BrandLockup` on right when enabled.

### Modified Files (Summary)

| File | Lines Changed | Summary |
|------|---------------|---------|
| `src/features/customer/components/CustomerHomeHeader.tsx` | ~30 | BrandLockup moved to right action row; greeting row no longer shows logo. |
| `src/features/vendor/components/VendorDashboardHeader.tsx` | ~60 (rewritten) | Removed shop avatar import; simplified left to text-only; added BrandLockup on right. |
| `src/features/delivery/components/DeliveryPartnerHeader.tsx` | ~55 (rewritten) | Removed partner avatar; left shows first name only; BrandLockup added on right. |
| `src/features/building-admin/BuildingHomeScreen.tsx` | ~25 | Removed avatar + initials logic; added BrandLockup import + render in headerRight. |
| `src/features/super-admin/SuperAdminHomeScreen.tsx` | ~15 | Removed SA avatar; BrandLockup moved to headerRight. |

---

## 15. Cross-Portal Live Workflow & Razorpay Integration (2026-12-17)

### New Files
- `src/components/modals/PackageQrSheetModal.tsx` — Reusable bottom-sheet modal rendering PNG QR images (`expo-image`), `packageCode`, copy/shareable signed `qrToken`, expiry timestamp, and refresh trigger for Vendor pickup QR and Customer handover QR.

### Modified Files & Implemented Flows
- **`src/types/domain.ts`**: Added `CustomerOrderStatus`, `CustomerOrderPackageSummary`, `rawStatus`/`paymentMethod`/`paymentStatus`/`packages` metadata on `CustomerOrderRecord` & `VendorOrder`, `pickupShopPhone`/`rawStatus` on `DeliveryAssignment`, and `pickupVerified`/`handoverVerified` on `DeliveryPackageItem`.
- **Customer Checkout & Orders (`src/services/customerService.ts`, `src/store/customerStore.ts`, `src/features/customer/components/CheckoutPaymentSheet.tsx`, `src/features/customer/MultiShopCartScreen.tsx`, `src/features/customer/CustomerOrdersScreen.tsx`)**: Added live Razorpay `/payments/checkout-session` opening (`window.open` / `Linking.openURL`) with web `postMessage` + 2.5s `fetchOrderPaymentStatus` polling, deferred cart clearing until capture, retry/cancel pending payment support, Order Details breakdown + timeline sheet, `Show Handover QR` sheet, and accurate order stage badges.
- **Vendor Fulfillment (`src/services/vendorService.ts`, `src/store/vendorStore.ts`, `src/features/vendor/VendorOrdersScreen.tsx`)**: Fixed `'new'` orders mistakenly displaying `'Completed'`, removed the manual `'Handed Over to Partner'` bypass button on `'ready'` orders, added `'Show Pickup QR'` (`GET /vendors/orders/:orderId/pickup-qr`), surfaced `syncError`, and re-hydrated state after status changes/rejections. Also resolved a React Compiler `react-hooks/set-state-in-effect` issue in `src/features/vendor/components/VendorProductFormSheet.tsx`.
- **Delivery Partner Workflow (`src/app/(delivery)/_layout.tsx`, `src/services/deliveryService.ts`, `src/store/deliveryStore.ts`, `src/features/delivery/DeliveryHomeScreen.tsx`, `src/features/delivery/DeliveryRequestsScreen.tsx`, `src/features/delivery/DeliveryShopPickupScreen.tsx`, `src/features/delivery/DeliveryCustomerHandoverScreen.tsx`)**: Subscribed to `delivery:new_assignment`, made `acceptAssignment` await server claim before navigating, removed hardcoded shop address/phone/metric placeholders in favor of live backend fields (`pickupAddressLine`, `pickupShopPhone`, `partnerRating`, `partnerZone`, `totalDistanceKm`), wired `POST /delivery/assignments/:assignmentId/out-for-delivery` on `'Mark Picked Up'`, and replaced fake pre-verified handover UI with live `handoverVerified` tracking + camera QR scan / token verification (`POST /qr/verify` with `purpose: 'HANDOVER'`).
- **Building Admin & Super Admin (`src/features/building-admin/BuildingHomeScreen.tsx`, `src/services/superAdminService.ts`, `src/store/superAdminStore.ts`, `src/features/super-admin/SuperAdminMoreScreen.tsx`)**: Bound Building Home badge strictly to `approvalStatus` (`Verified`, `Pending Review`, `Rejected`, `Suspended`), and wired `PATCH /admin/buildings/:buildingId/verification` (`Approve Building` / `Reject`) inside Super Admin's Buildings sheet.
- **Verified Checks**: Client `npm run typecheck` (`0` errors), `npm run lint` (`0` errors, `9` minor warnings), `npx expo export --platform web` (1852 bundled modules), and `npx expo export --platform android --output-dir dist-android` (2226 bundled modules, 6.3MB Hermes `.hbc` bundle) all passed.
