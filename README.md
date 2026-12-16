# ShopNest E-commerce Application

ShopNest is a browser-based React e-commerce application with a customer storefront and an administrator dashboard. It uses Firebase Authentication and Cloud Firestore directly through the Firebase JavaScript SDK; it has no project-owned backend server or Cloud Functions.

Customers can browse and search products, manage a locally persisted cart and wishlist, place orders, and submit reviews. Administrators manage catalog, orders, customers, reviews, inventory, and payments. COD delivery updates payment status atomically, UPI payments use manual verification, and Bank Account Transfer is unavailable for new orders. Vercel SPA routing is configured; Firestore Security Rules are not included. See [Implementation status](#implementation-status-and-limitations).

Start with [Installation and Setup](#10-installation-and-setup), then run the [project checks](#16-testing).

## Table of Contents.

- [Project Overview](#1-project-overview)
- [Technology Stack](#2-technology-stack)
- [Application Features](#3-application-features)
- [Project Structure](#4-project-structure)
- [Project Architecture](#5-project-architecture)
- [Routing](#6-routing)
- [Firebase Integration](#7-firebase-integration)
- [Firestore Data Model](#8-firestore-data-model)
- [UPI Payment Workflow](#9-upi-payment-workflow)
- [Installation and Setup](#10-installation-and-setup)
- [Environment Variables](#11-environment-variables)
- [State Management](#12-state-management)
- [Performance](#13-performance)
- [Error Handling and Validation](#14-error-handling-and-validation)
- [Security](#15-security)
- [Testing](#16-testing)
- [Deployment](#17-deployment)
- [Future Enhancements](#18-future-enhancements)
- [Learning Outcomes](#19-learning-outcomes)
- [Author](#20-author)

## 1. Project Overview

### Objective

The project demonstrates a full shopping workflow: customers can browse products, manage a cart and wishlist, place orders, submit reviews, and follow order status. Administrators have a separate dashboard for catalog, inventory, customer, order, review, and payment operations.

### Application areas

- **Customer storefront:** public catalog and product pages, with authenticated checkout, account, order, and payment pages.
- **Admin dashboard:** role-gated pages for business operations and statistics.
- **Firebase data layer:** the browser communicates with Firebase Authentication and Cloud Firestore through Firebase's JavaScript SDK.

### Implementation status and limitations

| Area                                                                   | Status                                                                                                                                                                             |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Email/password and Google sign-in, password reset                      | Implemented; Firebase providers and authorized domains must be configured                                                                                                          |
| Product browsing, search, filters, sorting, cart, wishlist             | Implemented; cart and wishlist persistence is browser-local                                                                                                                        |
| Checkout and order creation | Checkout checks stock but does not reserve or deduct it. Concurrent orders can exceed available stock. |
| UPI QR, reference submission, and admin verification                   | Implemented as a manual workflow; no bank or payment-gateway integration                                                                                                           |
| Product reviews                                                        | Implemented with delivered-order eligibility and admin moderation                                                                                                                  |
| Admin catalog, inventory, order, customer, review, and payment screens | Implemented, subject to valid Firebase data and permissions                                                                                                                        |
| Cash on Delivery                                                       | COD orders become Paid atomically when an administrator marks them Delivered; no payment gateway is integrated                                                                     |
| Bank Account Transfer                                                  | Not offered for new orders; order creation rejects this method                                                                                                                     |
| Firestore Security Rules                                               | Not included in this repository; configure and test rules in Firebase. Their deployed state is not independently verified here                                                     |
| Automated tests                                                        | Node regression tests cover catalog queries, customer pagination, dashboard data, payment caching, and order and payment workflows. Browser checks are manual. |
| Hosting/deployment configuration                                       | `vercel.json` provides SPA routing; no deployment workflow or production URL is included                                                                                           |
| Product migration utility                                              | A DummyJSON import helper is retained for maintenance but is not connected to the UI or an npm command; it is not a supported production migration workflow                        |
| Currency consistency                                                   | Product prices are displayed in INR across the storefront and admin product form. UPI payments use INR. |

## 2. Technology Stack

| Technology                        | Use in this project                                                                          |
| --------------------------------- | -------------------------------------------------------------------------------------------- |
| React 19 and React DOM            | Component-based interface and browser rendering                                              |
| Vite 8 and `@vitejs/plugin-react` | Development server, React integration, and production bundling                               |
| Tailwind CSS 4                    | Utility-first styling, loaded through `@tailwindcss/vite`                                    |
| Redux Toolkit and React Redux     | Cart and wishlist state                                                                      |
| TanStack Query                    | Firestore-backed query/mutation lifecycle, caching, refetching, and invalidation             |
| Firebase Authentication           | Email/password, Google popup sign-in, sign-out, and password reset                           |
| Cloud Firestore                   | User profiles, products, categories, orders, reviews, payments, and newsletter subscriptions |
| React Router 7                    | Client-side public, authenticated, and admin routes                                          |
| Formik and Yup                    | Form state and validation schemas                                                            |
| React Hot Toast                   | Success and error notifications                                                              |
| React Icons                       | Interface icons                                                                              |
| `qrcode.react`                    | Rendering a QR code from a generated UPI payment URI                                         |
| Motion                            | SVG animation for the shared status indicator                                                |
| Axios                             | Used only by the retained DummyJSON product import helper                                    |
| ESLint                            | Linting, with JavaScript, React Hooks, and React Refresh configurations                      |
| Native browser APIs               | `localStorage` for cart, wishlist, and theme preferences, View Transitions for theme changes, and Web Crypto for newsletter document IDs |

The application source is JavaScript/JSX; TypeScript is not configured. Firebase Storage and Firebase Analytics are not initialized in the current Firebase configuration.

## 3. Application Features

### Light and dark themes

Use the sun or moon button in either navigation bar to switch themes across the storefront and admin pages. On startup, ShopNest uses the saved choice or falls back to the system color preference. The theme changes immediately when reduced motion is enabled or the browser lacks View Transitions support. Otherwise, a circular animation expands from the button.

### Customer features

- Register and sign in with email/password or Google; reset a forgotten password.
- ShopNest warns users one minute before automatic sign-out. The inactivity limit is 30 minutes for customers and 15 minutes for administrators. See [session settings](src/config/sessionConfig.jsx).
- Browse products and product details; search, filter, sort, and paginate the catalog.
- Explore curated collections, featured arrivals, offers, and top-rated products.
- Add products to a cart and wishlist, change quantities, and remove items. Cart quantities are checked against current stock when catalog data is synchronized and again during order placement.
- Submit checkout details and create an order after the service rechecks current product prices and stock.
- View a profile summary, account role, and email-verification state; log out. Profile editing is not implemented.
- Review paginated order history, order details, payment status, and order progress.
- Submit and edit product reviews after an eligible order is delivered. Reviews are displayed publicly after administrator approval; customers can delete their own review.
- Subscribe to the newsletter.
- For UPI orders, view a dynamic QR code or open a UPI app, submit a transaction reference, and view the verification status.

### Administrator features

- View dashboard counts, recent orders, inventory warnings, pending orders, and payment statistics.
- Create, edit, and delete products; product forms support descriptive fields, stock, category, price, discount, image URLs, shipping information, warranty information, and return policy.
- Create, edit, and delete categories. A category cannot be deleted while products still reference it.
- View inventory and update stock quantities.
- Search and filter orders, inspect order/customer/shipping/payment details, and move orders through allowed statuses or cancel eligible orders.
- View customer profiles, order totals, and paginated order histories.
- Review customer submissions, approve or reject reviews, and delete reviews.
- Search and filter payments, then manually confirm a pending UPI payment as received or not received.

### Admin sidebar

- **Desktop** — Use the chevron to collapse the sidebar and widen the workspace. Hover over an icon to see its label. The active page stays highlighted.
- **Mobile** — Open the menu from the admin header. Choose a link, tap the backdrop or close button, or press `Escape` to dismiss the drawer. Background scrolling is disabled while the drawer is open.
- Sidebar and content transitions take 300 ms and respect the system's reduced-motion setting.

### Payment options and limitations

The checkout offers Cash on Delivery and UPI. Bank Account Transfer is not offered for new orders, and `placeOrder` rejects it. The UPI flow described in [UPI Payment Workflow](#9-upi-payment-workflow) is manually verified by an administrator.

COD orders start with a Pending payment status. When an administrator marks a COD order Delivered, the order status and payment status (Paid) are updated in the same Firestore transaction. This is a delivery-driven status transition, not a payment-gateway integration or a separate cash-collection workflow. No Bank Account Transfer confirmation flow or refund flow is implemented; the legacy direct-confirmation service is disabled.

## 4. Project Structure

The tree below highlights the project's main source and configuration files. Generated `dist/` output and installed `node_modules/` are omitted; both are ignored by Git.

```text
.
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── vercel.json
├── vite.config.js
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── images/
│       ├── banners/
│       │   ├── banner1.jpg
│       │   ├── banner1.webp
│       │   ├── banner2.webp
│       │   ├── banner3.jpg
│       │   └── banner3.webp
│       └── collections/
│           ├── beauty.webp
│           ├── electronics.webp
│           ├── mens-fashion.webp
│           └── womens-fashion.webp
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── admin/
    │   ├── components/
    │   │   ├── categories/
    │   │   │   ├── CategoryForm.jsx
    │   │   │   └── CategoryTable.jsx
    │   │   ├── common/
    │   │   │   ├── DeleteModal.jsx
    │   │   │   └── StatCard.jsx
    │   │   ├── customers/CustomerTable.jsx
    │   │   ├── dashboard/
    │   │   │   ├── PaymentOverview.jsx
    │   │   │   └── RecentOrdersTable.jsx
    │   │   ├── inventory/
    │   │   │   ├── InventoryTable.jsx
    │   │   │   └── StockModal.jsx
    │   │   ├── layout/
    │   │   │   ├── AdminNavbar.jsx
    │   │   │   └── AdminSidebar.jsx
    │   │   ├── orders/
    │   │   │   ├── OrderTable.jsx
    │   │   │   └── PaymentDetails.jsx
    │   │   ├── payments/
    │   │   │   ├── PaymentFilters.jsx
    │   │   │   ├── PaymentStats.jsx
    │   │   │   ├── PaymentTable.jsx
    │   │   │   └── VerifyPaymentModal.jsx
    │   │   ├── products/
    │   │   │   ├── ProductForm.jsx
    │   │   │   ├── ProductPolicyFields.jsx
    │   │   │   └── ProductTable.jsx
    │   │   └── reviews/
    │   │       ├── ReviewActionModal.jsx
    │   │       ├── ReviewFilters.jsx
    │   │       ├── ReviewStats.jsx
    │   │       └── ReviewTable.jsx
    │   ├── hooks/
    │   │   ├── useAdminOrders.jsx
    │   │   ├── useAdminReviews.jsx
    │   │   ├── useCategoryMutations.jsx
    │   │   ├── useCustomers.jsx
    │   │   ├── useCustomers.test.js
    │   │   ├── useDashboard.jsx
    │   │   ├── useDashboard.test.js
    │   │   ├── useInventory.jsx
    │   │   └── useProductMutations.jsx
    │   ├── layouts/AdminLayout.jsx
    │   └── pages/
    │       ├── AddProduct.jsx
    │       ├── CustomerDetails.jsx
    │       ├── Dashboard.jsx
    │       ├── EditProduct.jsx
    │       ├── Inventory.jsx
    │       ├── ManageCategories.jsx
    │       ├── ManageCustomers.jsx
    │       ├── ManageOrders.jsx
    │       ├── ManageProducts.jsx
    │       ├── ManageReviews.jsx
    │       └── OrderDetails.jsx
    ├── components/
    │   ├── app/
    │   │   ├── ProductSync.jsx
    │   │   └── ScrollToTop.jsx
    │   ├── cart/
    │   │   ├── CartItem.jsx
    │   │   ├── CartSummary.jsx
    │   │   └── QuantitySelector.jsx
    │   ├── checkout/
    │   │   ├── CheckoutForm.jsx
    │   │   ├── CheckoutSummary.jsx
    │   │   ├── OrderSuccess.jsx
    │   │   ├── PaymentMethods.jsx
    │   │   ├── PaymentOrderSummary.jsx
    │   │   ├── PaymentQRCode.jsx
    │   │   ├── PaymentReferenceForm.jsx
    │   │   ├── PaymentStatus.jsx
    │   │   └── ResumePaymentButton.jsx
    │   ├── auth/
    │   │   ├── PasswordInput.jsx
    │   │   ├── PasswordStrength.jsx
    │   │   └── SessionTimeout.jsx
    │   ├── common/
    │   │   ├── AnimatedThemeToggler.jsx
    │   │   ├── ErrorBoundary.jsx
    │   │   ├── ErrorMessage.jsx
    │   │   ├── FormInput.jsx
    │   │   ├── Loader.jsx
    │   │   ├── Pagination.jsx
    │   │   ├── SEO.jsx
    │   │   ├── StatusMark.css
    │   │   └── StatusMark.jsx
    │   ├── home/
    │   │   ├── arrivals/NewArrivals.jsx
    │   │   ├── benefits/ShoppingBenefits.jsx
    │   │   ├── brands/
    │   │   │   ├── BrandLogos.jsx
    │   │   │   ├── LogoLoop.css
    │   │   │   └── LogoLoop.jsx
    │   │   ├── categories/Categories.jsx
    │   │   ├── collections/
    │   │   │   ├── CollectionBanner.jsx
    │   │   │   └── CollectionCard.jsx
    │   │   ├── hero/
    │   │   │   ├── HeroBanner.css
    │   │   │   └── HeroBanner.jsx
    │   │   ├── newsletter/Newsletter.jsx
    │   │   ├── offers/ExclusiveOffers.jsx
    │   │   └── topRated/TopRatedProducts.jsx
    │   ├── layout/
    │   │   ├── Footer.jsx
    │   │   └── Navbar.jsx
    │   ├── orders/
    │   │   ├── OrderCard.jsx
    │   │   ├── OrderStatusBadge.jsx
    │   │   ├── OrderTimeline.jsx
    │   │   └── PaymentStatusBadge.jsx
    │   ├── products/
    │   │   ├── ProductCard.jsx
    │   │   ├── ProductCardSkeleton.jsx
    │   │   ├── ProductFilter.jsx
    │   │   ├── ProductGrid.jsx
    │   │   ├── ProductImages.jsx
    │   │   ├── ProductInfo.jsx
    │   │   ├── ProductPolicies.jsx
    │   │   ├── ProductSort.jsx
    │   │   ├── RelatedProducts.jsx
    │   │   ├── SearchBar.jsx
    │   │   └── reviews/
    │   │       ├── MyReview.jsx
    │   │       ├── ProductReviews.jsx
    │   │       ├── RatingStars.jsx
    │   │       ├── RatingSummary.jsx
    │   │       ├── ReviewCard.jsx
    │   │       ├── ReviewForm.jsx
    │   │       └── ReviewList.jsx
    │   └── wishlist/WishlistItem.jsx
    ├── config/
    │   ├── collections.jsx
    │   ├── firebase.jsx
    │   ├── firestoreApi.jsx
    │   ├── paymentConfig.jsx
    │   └── sessionConfig.jsx
    ├── context/
    │   ├── AuthContext.jsx
    │   ├── AuthProvider.jsx
    │   └── ThemeProvider.jsx
    ├── hooks/
    │   ├── useAdminPayments.jsx
    │   ├── useAdminPayments.test.js
    │   ├── useAuth.jsx
    │   ├── useCart.jsx
    │   ├── useCatalog.jsx
    │   ├── useFeaturedProducts.jsx
    │   ├── useIdleTimeout.jsx
    │   ├── useNewsletter.jsx
    │   ├── useOrders.jsx
    │   ├── usePagination.jsx
    │   ├── usePayment.jsx
    │   ├── useProductFilters.jsx
    │   ├── useProductRating.jsx
    │   ├── useProductSync.jsx
    │   ├── useProducts.jsx
    │   ├── useProductsWithRatings.jsx
    │   ├── useRatedProducts.jsx
    │   ├── useTopRatedProducts.jsx
    │   ├── useReviews.jsx
    │   ├── useTheme.jsx
    │   └── useWishlist.jsx
    ├── layouts/MainLayout.jsx
    ├── pages/
    │   ├── Cart.jsx
    │   ├── Checkout.jsx
    │   ├── ForgotPassword.jsx
    │   ├── Home.jsx
    │   ├── Login.jsx
    │   ├── MyOrderDetails.jsx
    │   ├── MyOrders.jsx
    │   ├── NotFound.jsx
    │   ├── Payment.jsx
    │   ├── ProductDetails.jsx
    │   ├── Products.jsx
    │   ├── Profile.jsx
    │   ├── Register.jsx
    │   ├── ResetPassword.jsx
    │   ├── Wishlist.jsx
    │   └── admin/ManagePayments.jsx
    ├── redux/
    │   ├── persistState.jsx
    │   ├── slices/
    │   │   ├── cartSlice.jsx
    │   │   └── wishlistSlice.jsx
    │   └── store.jsx
    ├── routes/
    │   ├── AdminRoute.jsx
    │   ├── AppRoutes.jsx
    │   └── ProtectedRoute.jsx
    ├── services/
    │   ├── authService.jsx
    │   ├── categoryService.jsx
    │   ├── customerService.jsx
    │   ├── dashboardService.jsx
    │   ├── inventoryService.jsx
    │   ├── newsletterService.jsx
    │   ├── orderPaymentFlows.test.js
    │   ├── orderService.jsx
    │   ├── paymentService.jsx
    │   ├── productMigrationService.jsx
    │   ├── productService.jsx
    │   ├── reviewService.jsx
    │   └── userService.jsx
    ├── utils/
    │   ├── calculatePasswordStrength.jsx
    │   ├── catalogQuery.jsx
    │   ├── catalogQuery.test.js
    │   ├── calculatePaymentStats.jsx
    │   ├── calculateRating.jsx
    │   ├── chunkArray.jsx
    │   ├── firestoreMapper.jsx
    │   ├── formatPaymentAmount.jsx
    │   ├── formatPrice.jsx
    │   ├── formatProduct.jsx
    │   ├── generateUPILink.jsx
    │   ├── getTimestamp.jsx
    │   ├── orderStatus.jsx
    │   ├── paymentMethods.jsx
    │   ├── paymentStatus.jsx
    │   ├── privateQueryCache.jsx
    │   ├── productFilters.jsx
    │   ├── reviewStatus.jsx
    │   └── storage.jsx
    └── validation/
        ├── authValidation.jsx
        ├── categoryValidation.jsx
        ├── checkoutValidation.jsx
        ├── loginValidation.jsx
        ├── newsletterValidation.jsx
        ├── paymentValidation.jsx
        ├── productValidation.jsx
        ├── registerValidation.jsx
        ├── reviewValidation.jsx
        └── stockValidation.jsx
```

### Directory responsibilities

| Directory          | Purpose                                                               |
| ------------------ | --------------------------------------------------------------------- |
| `src/components/`  | Shared storefront, checkout, product, order, and home-page UI         |
| `src/admin/`       | Administrator layouts, pages, components, and admin-specific hooks    |
| `src/pages/`       | Customer pages; `pages/admin/ManagePayments.jsx` is the payments page |
| `src/layouts/`     | Main storefront layout                                                |
| `src/hooks/`       | Customer-facing custom hooks, including query and Redux hooks         |
| `src/admin/hooks/` | Admin queries and mutations                                           |
| `src/services/`    | Firebase Auth and Firestore reads/writes                              |
| `src/utils/`       | Formatting, mapping, status, storage, and calculation helpers         |
| `src/config/`      | Firebase clients, payment configuration, and collection definitions   |
| `src/routes/`      | Route declarations and client-side access guards                      |
| `src/redux/`       | Redux store, cart/wishlist slices, and browser persistence            |
| `src/context/`     | Firebase authentication and shared theme providers                   |
| `src/validation/`  | Yup schemas for forms and submitted values                            |
| `public/`          | Static images, favicon, and robots file                               |

## 5. Project Architecture

```mermaid
flowchart LR
  UI[React pages and components] --> Hooks[Custom hooks]
  Hooks -->|Queries and mutations| Query[TanStack Query cache]
  Hooks -->|Cart and wishlist| Redux[Redux Toolkit store]
  Hooks -->|Current user and role| Context[Auth React Context]
  Query --> Services[Service modules]
  Services --> SDK[Firebase JavaScript SDK]
  SDK --> Auth[Firebase Authentication]
  SDK --> Firestore[Cloud Firestore]
  Redux --> Browser[localStorage]
  Services -. dormant migration utility .-> External[DummyJSON]
```

The code separates UI, state/query behavior, data access, and utility/validation logic:

1. Pages and reusable components render the customer or admin interface.
2. Custom hooks connect UI to Redux state or TanStack Query queries and mutations.
3. Service modules perform Firebase Authentication and Firestore operations through the Firebase JavaScript SDK.
4. Firebase directly provides authentication and Firestore persistence. There is no project-owned Express server, REST backend, or Cloud Functions layer.

## 6. Routing

All page components are loaded with `React.lazy` under a `Suspense` fallback. Access levels below describe the route guards in the client; Firestore authorization still depends on Firestore Security Rules.

| Route                      | Page component     | Purpose                                        | Access          |
| -------------------------- | ------------------ | ---------------------------------------------- | --------------- |
| `/`                        | `Home`             | Storefront landing page                        | Public          |
| `/products`                | `Products`         | Product catalog                                | Public          |
| `/products/:id`            | `ProductDetails`   | Product information and reviews                | Public          |
| `/cart`                    | `Cart`             | Shopping cart                                  | Public          |
| `/wishlist`                | `Wishlist`         | Saved products                                 | Public          |
| `/login`                   | `Login`            | Sign in                                        | Public          |
| `/register`                | `Register`         | Create account                                 | Public          |
| `/forgot-password`         | `ForgotPassword`   | Request password reset                         | Public          |
| `/reset-password`          | `ResetPassword`    | Complete password reset from an email link     | Public          |
| `/checkout`                | `Checkout`         | Shipping details and order placement           | Signed-in user  |
| `/payment/:orderId`        | `Payment`          | UPI QR, reference submission, and status       | Signed-in user  |
| `/profile`                 | `Profile`          | View account details and log out               | Signed-in user  |
| `/orders`                  | `MyOrders`         | Customer order history                         | Signed-in user  |
| `/orders/:id`              | `MyOrderDetails`   | Customer order details and tracking            | Signed-in user  |
| `/admin`                   | `Dashboard`        | Admin overview                                 | Admin           |
| `/admin/products`          | `ManageProducts`   | Product listing and management                 | Admin           |
| `/admin/products/add`      | `AddProduct`       | Create product                                 | Admin           |
| `/admin/products/edit/:id` | `EditProduct`      | Edit product                                   | Admin           |
| `/admin/categories`        | `ManageCategories` | Category management                            | Admin           |
| `/admin/inventory`         | `Inventory`        | Stock overview and adjustments                 | Admin           |
| `/admin/orders`            | `ManageOrders`     | Order listing and status management            | Admin           |
| `/admin/orders/:id`        | `OrderDetails`     | Order, customer, shipping, and payment details | Admin           |
| `/admin/payments`          | `ManagePayments`   | Payment listing and UPI verification           | Admin           |
| `/admin/customers`         | `ManageCustomers`  | Customer list                                  | Admin           |
| `/admin/customers/:id`     | `CustomerDetails`  | Customer information and orders                | Admin           |
| `/admin/reviews`           | `ManageReviews`    | Review moderation                              | Admin           |
| `*`                        | `NotFound`         | Storefront fallback for unmatched paths        | Public fallback |

## 7. Firebase Integration

### Configuration

`src/config/firebase.jsx` initializes the Firebase app, Authentication, and Firestore using Vite environment variables. The application uses the Firebase JavaScript SDK directly; it does not initialize Firebase Storage or Analytics.

### Authentication and roles

- Firebase Authentication supports email/password registration and sign-in, Google popup sign-in, password reset, and sign-out.
- `AuthProvider` listens for Firebase auth-state changes and loads the user's profile from `users/{uid}`.
- A new profile is created with the `customer` role. Administrator role assignment is not exposed as a customer-facing feature; it must be handled through a trusted administrative process.
- `ProtectedRoute` checks for a signed-in user. `AdminRoute` additionally checks the profile role in the client.

### Firestore access

Service modules use Firestore collection/document reads, writes, queries, transactions, and batches through the Firebase JavaScript SDK. Customer order and review operations include application-level ownership or eligibility checks; these client checks do not replace Firestore Rules.

No Firestore Security Rules or index configuration file is present in the repository. The composite indexes required by the current optimized queries are listed below; deploy them in the Firebase project before using those query paths. Configure and test rules in Firebase as well. In particular, access to customer data, admin mutations, order/payment verification, and public product/newsletter reads must be deliberately constrained.

### Composite indexes

Add the following composite indexes if they are not already present. The catalog query uses explicit document-ID ordering for deterministic cursors; filtered sum aggregations also need indexes containing both the filter and summed fields. Homepage highlight queries rely on automatic single-field indexes and do not require additional composites.

| Collection | Fields (in order)                                                     | Query                                                                                     |
| ---------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `products` | `price` DESC, `__name__` ASC                                          | Unfiltered price-high catalog pages                                                       |
| `products` | `category` ASC, `price` ASC, `__name__` ASC                           | Category/collection catalog sorted by price low-to-high, including a maximum-price filter |
| `products` | `category` ASC, `price` DESC, `__name__` ASC                          | Category/collection catalog sorted by price high-to-low, including a maximum-price filter |
| `users`    | `role` ASC, `createdAt` DESC                                          | Paginated customer management list                                                        |
| `orders`   | `userId` ASC, `createdAt` DESC                                        | Paginated order history for a customer                                                    |
| `orders`   | `paymentStatus` ASC, `paymentMethod` ASC, `total` ASC, `__name__` ASC | Dashboard revenue from paid non-UPI orders                                                |
| `orders`   | `paymentStatus` ASC, `total` ASC, `__name__` ASC                      | Customer-stat paid-order revenue sum                                                      |
| `orders`   | `userId` ASC, `paymentStatus` ASC, `total` ASC, `__name__` ASC        | Paid revenue sum for one customer                                                         |
| `reviews`  | `productId` ASC, `status` ASC                                         | Approved reviews for the currently displayed products                                     |

Firestore may supply a create-index link when a query is first run. Confirm the generated index field order and directions match the deployed query before relying on it.

### Read behavior and remaining full scans

- The storefront uses 12-document Firestore cursor pages plus a count aggregation for database-compatible filters. Substring search, locale-aware title/rating sorting, rating-based filters, offers listings, and selected price filters with incompatible sort orders still use the full catalog to preserve exact results.
- Cart/wishlist synchronization fetches only the union of saved product IDs, in Firestore `in` batches of at most 30; saved products do not need to be on the current catalog page.
- Home arrivals query only in-stock products; offers query only products with valid discounts. Both sort the eligible subset in the browser to preserve exact ordering. Top-rated home products still require all approved review documents to rank accurately, but fetch product documents only for ranked candidates, in batches.
- Related-product sections query at most five same-category products instead of loading the catalog.
- Dashboard product/customer/order totals and paid order revenue use Firestore count/sum aggregations. It still reads payment documents and pending-order candidates to preserve existing payment verification checks.
- Admin customer-list pagination uses a separate user-scoped count query and Firestore cursors. Cached `lastDoc` cursors support numbered-page navigation, and refresh invalidates the count, page, and cursor caches. Full-list substring search and per-customer order statistics still read the documents needed to preserve their existing behavior.
- The admin dashboard and Manage Payments page share the user-scoped `["payments", "admin", uid]` query cache. It uses a two-minute stale time and ten-minute cache retention; dashboard refresh and successful payment verification invalidate the relevant data.
- Customer order-history statistics and pagination retain their existing implementation; no separate lifetime-statistics or server-side order-history optimization is introduced.

## 8. Firestore Data Model

The application does not define Firestore schema files or TypeScript types. The table summarizes fields read or written in the current service code; optional/imported product fields may vary. Firestore timestamps are written using `serverTimestamp()` unless otherwise noted.

| Collection             | Document ID                                                                                               | Purpose and observed fields                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`                | Firebase Auth UID                                                                                         | Profile: `uid` (string), `fullName` (string), `email` (string), `role` (`customer` or `admin`), `createdAt` (timestamp). New profiles default to `customer`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `products`             | Firestore-generated ID for admin-created products; imported IDs may be strings from the migration utility | Catalog item fields include `title`, `description`, `brand`, `category`, `thumbnail`, `shippingInformation`, `warrantyInformation`, and `returnPolicy` (strings); `images` (string array); `price`, `stock`, `discountPercentage`, and `rating` (numbers); `reviews` (array in newly created products); and timestamps. Product prices are displayed in INR. Imported products may include additional source fields.                                                                                                                                                                                                                            |
| `categories`           | Category slug                                                                                             | `name`, `slug`, optional `image` URL (strings), `createdAt`, and optional `updatedAt` (timestamps). Products reference a category by its value/slug.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `orders`               | Firestore-generated ID                                                                                    | `userId` (string referencing `users/{uid}`); `customer` (nested name/email/phone/address/city/state/pincode strings); `products` (array of order-time snapshots with `productId`, `title`, `thumbnail` strings, `price` number, and `quantity` integer); `total` (number, displayed as INR); `paymentMethod`, `paymentStatus`, and fulfillment `status` (strings); and timestamps. Payment status values include `Pending`, `Verification Pending`, `Paid`, `Not Received`, and `Refunded`; fulfillment status values include `Placed`, `Confirmed`, `Processing`, `Shipped`, `Delivered`, and `Cancelled`. Product IDs refer to `products` documents, while item values are snapshots. |
| `reviews`              | `${productId}_${userId}`                                                                                  | `productId`, `userId`, `orderId`, `reviewerName`, and `comment` (strings); `orderItemIndex` (integer) and `rating` (number); `status` (`Pending`, `Approved`, or `Rejected`); and timestamps. References the reviewed product, author, and eligible delivered order.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `payments`             | Associated order ID                                                                                       | UPI payment record: `orderId`, `userId`, `paymentMethod` (`UPI`), `currency` (`INR`), `transactionReference`, `paymentStatus`, `verificationMethod`, `verifiedBy`, and `adminNote` (strings, with some initially null); `expectedAmount` and `receivedAmount` (integer paise; received amount may be null); `verifiedAt` (timestamp or null); and `createdAt`/`updatedAt` timestamps.                                                                                                                                                                                                                                                                                                   |
| `verifiedTransactions` | Uppercase normalized transaction reference                                                                | Duplicate-verification reservation containing `orderId`, `userId`, `transactionReference`, and `currency` (strings); `receivedAmount` (integer paise); `verifiedBy` (string); and `verifiedAt` (timestamp).                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `newsletter`           | SHA-256 digest of normalized email                                                                        | Subscription data: `email` (string), `consent` (boolean), `status` (`subscribed` string), and `createdAt` (timestamp). The email itself remains stored in the document.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

### Relationships

```mermaid
erDiagram
  USERS ||--o{ ORDERS : places
  ORDERS ||--|{ ORDER_ITEMS : snapshots
  PRODUCTS ||--o{ ORDER_ITEMS : referenced_by
  ORDERS ||--o| PAYMENTS : may_have
  PAYMENTS ||--o| VERIFIED_TRANSACTIONS : reserves_reference
  USERS ||--o{ REVIEWS : writes
  PRODUCTS ||--o{ REVIEWS : receives
  ORDERS ||--o{ REVIEWS : establishes_eligibility
```

`ORDER_ITEMS` represents embedded order product snapshots, not a Firestore collection. These are application-level references; Firestore does not enforce relational foreign keys.

## 9. UPI Payment Workflow

1. **Order creation:** checkout validates input and `placeOrder` checks the current user's authentication, cart, product existence, current price, and stock. It saves an order with payment status `Pending` and order status `Placed`.
2. **QR generation:** after redirecting to `/payment/:orderId`, the page loads the customer's order. For an eligible unpaid UPI order, `generateUPILink` constructs a `upi://pay` URI using the configured UPI recipient, order amount, INR currency, order ID, and note. `qrcode.react` renders that URI as a QR code.
3. **Reference submission:** the customer submits a UPI transaction reference. The service validates the reference and checks ownership, payment method, order state, and expected amount. It creates or updates `payments/{orderId}` with status `Verification Pending`.
4. **Manual administrator verification:** an administrator opens the payment in `/admin/payments`, checks the actual bank transaction outside the application, enters the received amount and a required note, and confirms whether funds were received.
5. **Amount and duplicate checks:** a received amount must be a safe integer in paise equal to the expected order amount. Before confirming, a Firestore transaction checks whether `verifiedTransactions/{normalizedReference}` already exists. If not, it reserves the reference.
6. **Status synchronization:** a successful verification transaction updates the payment record and the related order's `paymentStatus` to `Paid`, and writes verifier/time details. A rejection as not received updates both payment and order to `Not Received`. The order's fulfillment `status` is separate and is not advanced automatically by payment.
7. **Revenue:** the shared payment-statistics calculation counts only verified UPI records whose payment status is `Paid`, currency and method match, received amount is a positive safe integer equal to expected amount, and verification metadata is present. Pending, not-received, refunded, COD, and order totals alone do not count as verified UPI revenue.

**This is manual verification, not automatic payment confirmation.** The application does not query a bank account, receive a bank webhook, or integrate a payment gateway. A customer-provided reference or a QR scan is not proof of receipt. Administrators must independently verify funds before confirming.

### Resuming a UPI payment

Checkout creates the order before opening the UPI page and leaves the items in the cart. If you close the page, open the existing order under `/orders` to check its status and resume payment when available. Checking out again can create a second order. COD checkout clears the cart after order creation.

### Before accepting UPI payments

- Verify the recipient ID and display name in the generated QR code against the intended merchant account.
- Check imported product data for currency consistency with INR before accepting real payments.
- No refund flow, automatic reference validation against a bank, gateway settlement, or chargeback handling is implemented.

## 10. Installation and Setup

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0` and npm, as required by the installed Vite version.
- Git, to clone the repository.
- A Firebase project with a web app registered.
- Firebase Authentication providers and a Cloud Firestore database configured.
- A UPI recipient configuration if testing the UPI QR flow.

### Clone and install

```bash
git clone https://github.com/Muzamil-31/E-commerce-Website.git
cd E-commerce-Website
npm ci
```

### Configure Firebase

1. Copy `.env.example` to `.env.local` in the repository root (`cp .env.example .env.local`, or `Copy-Item .env.example .env.local` in PowerShell).
2. In Firebase Console, register a web app and copy its configuration values into `.env.local`. Set the UPI recipient ID and display name if using UPI. Do not commit `.env.local`.
3. In Firebase Authentication, enable Email/Password and Google sign-in and configure authorized domains.
4. Create a Cloud Firestore database and deploy restrictive Security Rules appropriate for the app. No rules are supplied here.
5. Configure the indexes listed under [Firestore access](#firestore-access).

### Run locally

```bash
npm run dev
```

Open the local URL printed by Vite. Register an account to create a `users/{uid}` profile with the default `customer` role.

For an empty development database, use the Firebase console to set a trusted test account's `role` to `admin`. Sign out and back in, create a category at `/admin/categories`, then add an in-stock product at `/admin/products`. Use a separate customer account to test checkout.

### Available npm scripts

| Command           | Purpose                                                 |
| ----------------- | ------------------------------------------------------- |
| `npm run dev`     | Start the Vite development server                       |
| `npm run lint`    | Run ESLint                                              |
| `npm run build`   | Create the production bundle in `dist/`                 |
| `npm test`        | Run all tests discovered by Node's built-in test runner |
| `npm run preview` | Serve the production bundle locally for inspection      |

### Product migration status

`src/services/productMigrationService.jsx` exports `migrateProducts()`, which fetches the sample catalog and categories from DummyJSON, skips IDs already present, and writes new documents to the configured Firestore project. It is not exposed through the UI or an npm script, so the repository has no supported migration command. Review the data mapping, Firestore permissions, and target project before invoking this maintenance helper; do not use it as a production store import workflow.

### Build and preview

```bash
npm run build
npm run preview
```

The production bundle is written to `dist/`. `npm run preview` serves that local build for inspection; it is not a deployment command.

## 11. Environment Variables

Use placeholder values only in documentation and keep actual local configuration in an ignored file such as `.env.local`.

```dotenv
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_firebase_web_app_id
VITE_UPI_ID=your_merchant_upi_id
VITE_UPI_NAME=your_merchant_display_name

# Optional field referenced by firebase.jsx; Analytics is not initialized.
VITE_FIREBASE_MEASUREMENT_ID=your_optional_measurement_id
```

| Variable                            | Purpose                                                                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `VITE_FIREBASE_API_KEY`             | Firebase web-app configuration used to initialize the Firebase client                                                                            |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Firebase Authentication domain                                                                                                                   |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase project identifier                                                                                                                      |
| `VITE_FIREBASE_STORAGE_BUCKET`      | Firebase web-app configuration field; Storage is not initialized by this project                                                                 |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase web-app configuration field                                                                                                             |
| `VITE_FIREBASE_APP_ID`              | Firebase web-app identifier                                                                                                                      |
| `VITE_UPI_ID`                       | UPI recipient encoded into the payment URI                                                                                                       |
| `VITE_UPI_NAME`                     | Recipient display name encoded into the payment URI and displayed on the page                                                                    |
| `VITE_FIREBASE_MEASUREMENT_ID`      | Optional Firebase configuration value read by `firebase.jsx`; Analytics is not initialized. |

Vite embeds variables prefixed with `VITE_` into client-side code. Firebase web configuration and the UPI recipient are therefore not server-side secrets. Never put service-account keys, private credentials, passwords, or other server secrets in these variables.

## 12. State Management

- **Redux Toolkit:** `src/redux/store.jsx` combines `cart` and `wishlist` reducers. Their slices define actions/reducers for adding, removing, updating, clearing, and synchronizing items. Cart selectors calculate count and total.
- **LocalStorage persistence:** the store loads cart and wishlist data through `persistState.jsx` and saves changes when either slice changes. `ProductSync` refreshes only the saved product IDs. This persistence is browser-local and is not a customer account cloud sync.
- **TanStack Query:** `QueryClientProvider` wraps the application. Hooks load Firestore-backed product, order, payment, review, customer, and admin dashboard data; mutations invalidate related query keys. Individual queries set caching/refetch/retry options.
- **React Context:** `AuthProvider` exposes the Firebase user, profile role, loading state, and `isAdmin`; `useAuth` consumes this context.
- **Custom hooks:** hooks isolate query/mutation and Redux behavior from page components, such as `useProducts`, `useOrders`, `usePayment`, `useCart`, and their admin counterparts.
- **Theme** — `index.html` sets the initial palette before rendering. `ThemeProvider` shares it through `useTheme` and saves the choice in `localStorage` under `theme`. If storage is blocked, the choice lasts until reload. Theme changes require no Firebase requests.
- **Component-local state** — `AdminLayout` tracks desktop collapse and mobile drawer visibility separately. Both reset on reload. Modal visibility, active filters, and form state use React state or Formik.

## 13. Performance

The code implements the following optimizations:

- Route-level `React.lazy` imports with a `Suspense` loading fallback.
- TanStack Query caching, stale times, garbage-collection times, conditional fetching, and targeted invalidation.
- `useMemo`, `useCallback`, and a memoized product card in selected catalog/filter/statistics paths.
- Firestore cursor pagination and count aggregation for database-compatible storefront filters; client-side full-catalog fallback is retained for exact substring search and unsupported filters/sorts.
- Debounced storefront search and saved-product-only cart/wishlist synchronization.
- Native `loading="lazy"` on selected product, collection, and order images. WebP static assets are present alongside some JPG files; there is no image transformation or optimization pipeline.
- Skeleton components and loading states while data is pending.

Search and unsupported catalog filters are performed against the full catalog in the browser because Firestore does not provide equivalent substring search. Search input is debounced and results are paginated locally; supported catalog views use database cursors.

## 14. Error Handling and Validation

- Formik forms use Yup schemas for registration, sign-in, checkout, product/category, review, newsletter, payment-reference, and stock inputs.
- Service methods reject with errors for invalid state, missing records, ownership mismatches, invalid amounts, and failed Firestore operations.
- TanStack Query hooks expose loading/error states; pages use loaders and error messages with retry actions where implemented.
- Mutation hooks display operation results and failures with React Hot Toast.
- `ErrorBoundary` components wrap the application and route layouts to catch render-time React errors. They do not replace handling for asynchronous Firebase errors.
- Firestore service methods surface query failures to TanStack Query; query-backed pages expose retryable error states where implemented.

Client-side form and service checks improve UX and help prevent accidental invalid operations; they are not trusted server-side enforcement.

## 15. Security

### Present in the application

- Firebase Authentication for identity.
- Client-side protected and admin routes based on sign-in and the profile role.
- Service-level checks for order ownership, payment ownership, review ownership, delivered-order review eligibility, order status transitions, payment amount matching, and duplicate verified transaction references.
- Product/order/payment consistency checks before checkout and during manual verification.
- `.env` and local environment files are ignored by Git.

### Important limitations

- No Firestore Security Rules or deployed index configuration are present in the repository. Required composite indexes are documented in [Firestore access](#firestore-access); the Firebase project must enforce authorization at the database layer because client-side checks can be bypassed.
- The admin role is read from `users/{uid}` by the client. Protect role changes and all admin writes with trusted rules or a trusted server-side mechanism.
- Payment verification is executed by a client SDK transaction. It relies on correct Firestore Rules and independent bank review; it is not a verified bank signal.
- Catalog search and other client-derived filters intentionally read all products to preserve full-catalog semantics. Firestore Rules must intentionally allow only the public catalog data that should be visible.
- Vite `VITE_*` variables are public to the browser. Never place service account credentials or secrets in them.
- Product images are URLs; Firebase Storage upload/serving is not configured.
- No security audit, production readiness, or test result is asserted by this README.

Before production use, review the Firestore Rules against every collection and operation, test with authenticated/non-authenticated users and each role, and avoid relying on UI-only restrictions.

## 16. Testing

The Node test suite covers catalog queries, customer pagination, dashboard data, payment caching, and order and payment workflows. Use the manual checklist below for browser interactions.

```bash
npm run lint
npm run build
npm test
```

The following is a **recommended manual checklist**, not a report of tests already run:

- [ ] Register, email/password sign-in, Google sign-in, password reset, and sign-out.
- [ ] Verify a new user receives only the default customer role; test direct access to admin pages as a customer.
- [ ] Search, filter, sort, paginate, and open product details; test empty and failed catalog responses.
- [ ] Add/remove cart and wishlist items, refresh the page, and verify persistence and stock synchronization.
- [ ] Submit checkout with invalid and valid values; test missing products, changed prices, and insufficient stock.
- [ ] Confirm customer order history/detail access is restricted to that customer.
- [ ] Submit a review only for a delivered purchase; test duplicate review, edit, delete, approval, rejection, and public visibility.
- [ ] Test UPI QR content and reference validation; test correct and incorrect received amounts, not-received decisions, duplicate verified references, and order/payment status synchronization.
- [ ] Verify payment statistics exclude unverified, mismatched, non-UPI, and non-paid payments.
- [ ] Verify that marking a COD order Delivered updates its payment status to Paid atomically; verify Bank Account Transfer is unavailable for new orders.
- [ ] Test admin product/category/stock/order/customer/review/payment screens with appropriate Firestore permissions.
- [ ] Switch themes in both navigation bars and reload to verify that the browser remembers the selection.
- [ ] Collapse and expand the desktop sidebar in both themes. Check tooltips, active links, and content width.
- [ ] Open the mobile drawer and check each dismissal method, keyboard focus, and background scrolling.
- [ ] Enable reduced motion and verify that theme and sidebar changes happen immediately.
- [ ] Check responsive layouts at mobile, tablet, and desktop sizes.
- [ ] Test Firestore Rules directly for unauthenticated, customer, and admin access, including attempts to read or mutate another user's records.
- [ ] Run `npm run lint` and `npm run build` against a clean dependency install.

## 17. Deployment

The project produces a static Vite bundle. `vercel.json` rewrites requests to `index.html` for SPA routes; other hosts need an equivalent fallback:

1. Configure production Firebase and UPI values as build-time environment variables in the hosting provider.
2. Install dependencies and run `npm run build`.
3. Publish the contents of `dist/` to a static hosting provider.
4. On Vercel, use the repository's existing SPA rewrite; configure an equivalent `index.html` fallback on other hosts for routes such as `/products/:id` and `/admin/orders/:id`.
5. Configure Firebase Authentication authorized domains and deploy/test Firestore Security Rules separately.

Do not upload `.env.local` or other local environment files. The repository does not include Firebase Hosting configuration, a deployment workflow, or a production URL.

## 18. Future Enhancements

- Add and test Firestore Security Rules and required indexes in version control.
- Add trusted server-side authorization for sensitive admin and payment operations.
- Integrate a payment provider or bank verification API if automatic payment confirmation is required.
- Clarify or implement Bank Account Transfer if it is required for new orders.
- Add refund and payment reconciliation workflows if required.
- Add automated unit, integration, and end-to-end tests, especially for checkout, authorization, and payment transitions.
- Connect the product migration utility to a controlled workflow if needed; Axios is already declared as a direct dependency.
- Automate deployment after lint, tests, and the production build pass.
- Add product image upload/storage handling if product URLs are not sufficient.
- Consider a dedicated full-text search service if the catalog outgrows the exact client-side substring-search fallback.

## 19. Learning Outcomes

The project demonstrates React composition and routing, JavaScript/JSX application structure, reusable UI patterns, responsive styling, Redux state management, query caching and mutations, Firebase Authentication and Firestore integration, validation with Formik/Yup, client-side access guards, Firestore transactions, payment-state modeling, error/loading UX, and selected rendering optimizations.

## 20. Author

- **Name:** Mohammed Muzamil
- **Project:** ShopNest E-commerce Application
- **Repository owner:** [Muzamil-31](https://github.com/Muzamil-31)
