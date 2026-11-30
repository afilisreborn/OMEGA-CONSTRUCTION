# Omega Construction — Implementation Plan

## 1. Project Overview
**Omega Construction** is a full-stack MERN (MongoDB, Express.js, React, Node.js) Infrastructure and Construction Materials Supply Management System designed with a strict monochrome (black-and-white) architectural aesthetic.

- **Public Portal:** Allows prospective clients and customers to explore construction services, browse infrastructure projects, search/filter construction materials, view specifications, add materials to an order cart, and submit inquiries.
- **Protected Management Dashboard:** Role-based system (`admin`, `staff`, `customer`) enabling authorized personnel to manage inventory, stock movements, orders, suppliers, infrastructure projects, customers, and analytics/reports, while customers can place and track their own orders.

---

## 2. System Architecture

```
omega-construction/
├── client/                  # React 18 + Vite + Tailwind CSS + TanStack Query
│   ├── public/              # Static assets, SVG architectural graphics
│   ├── src/
│   │   ├── assets/          # Local monochrome/architectural SVGs & media
│   │   ├── components/      # Reusable UI components (Navbar, DataTable, Modal, etc.)
│   │   ├── context/         # AuthContext, CartContext, ToastContext
│   │   ├── hooks/           # Custom hooks (useDebounce, usePagination, etc.)
│   │   ├── layouts/         # PublicLayout, DashboardLayout
│   │   ├── pages/           # 18+ distinct pages (Public + Auth + Dashboard)
│   │   ├── routes/          # AppRouter, ProtectedRoute, RoleRoute
│   │   ├── services/        # Axios instance & API service modules
│   │   ├── styles/          # Global CSS, Tailwind config, monochrome tokens
│   │   ├── tests/           # Vitest + React Testing Library unit/integration tests
│   │   └── utils/           # Currency (BDT ৳), date formatters, CSV export
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                  # Node.js + Express.js + Mongoose
│   ├── config/              # DB connection (Atlas + MemoryServer fallback), env
│   ├── controllers/         # Request handlers for all resources
│   ├── middleware/          # Auth (JWT), RBAC, error handler, rate limiter, validation
│   ├── models/              # 10 Mongoose schemas with indexes & validation
│   ├── routes/              # RESTful Express routes (/api/*)
│   ├── seed/                # Idempotent seed script for demo data
│   ├── services/            # Order/Inventory transaction & reporting logic
│   ├── tests/               # Vitest + Supertest API & business logic tests
│   ├── utils/               # AppError, asyncHandler, logger, response formatter
│   ├── validators/          # express-validator schemas
│   ├── .env.example
│   ├── app.js               # Express app (Vercel serverless-compatible)
│   ├── server.js            # Local HTTP server entry point
│   └── package.json
├── docs/                    # Project documentation & reports
├── tests/e2e/               # Playwright E2E test suite
├── .gitignore
├── package.json             # Root monorepo scripts
├── README.md
└── vercel.json              # Vercel full-stack deployment configuration
```

---

## 3. Strict Monochrome Design System
- **Palette:**
  - `#000000` (Primary Black — primary CTAs, active nav, headings, primary borders)
  - `#FFFFFF` (Pure White — primary canvas, cards, inverse text)
  - `#F5F5F5` (Off-White — subtle section backgrounds, table headers, hover states)
  - `#E5E5E5` (Light Gray — hairline dividers, borders, skeleton loaders)
  - `#737373` (Medium Gray — secondary text, captions, muted icons)
  - `#262626` (Dark Gray — secondary dark surfaces, dark badges, hover black)
- **Zero Color Policy:** No blue, green, red, orange, purple, or colorful gradients anywhere—including Recharts (uses `#000000`, `#525252`, `#A3A3A3`, `#E5E5E5`), status badges (differentiated by fill/outline/typography/icon), and alerts.
- **Typography:** Clean geometric sans-serif (`Inter`) + monospace (`JetBrains Mono`) for SKUs, order numbers, prices in `৳`, and tabular numbers.

---

## 4. Pages Inventory (18 Distinct Pages)

### Public Website (8 Pages)
1. **Home Page (`/`)**: Hero section, company intro, core services, featured projects, featured materials, value propositions, key statistics, CTA, footer.
2. **About Us (`/about`)**: Company background, mission & vision, core values, leadership & engineering team.
3. **Services (`/services`)**: Infrastructure development, building construction, road construction, material supply, engineering solutions.
4. **Materials Catalog (`/materials`)**: Search, category filter, availability filter, sorting, price in BDT (`৳`), pagination.
5. **Material Details (`/materials/:id`)**: Product image, description, technical specs, unit price, stock status, quantity selector, Add to Order Cart.
6. **Projects (`/projects`)**: Ongoing & completed infrastructure projects, category filter, project cards with progress.
7. **Project Details (`/projects/:id`)**: Full description, location (Bangladesh), budget (`৳`), progress bar, timeline, required materials list.
8. **Contact Us (`/contact`)**: Office address, phone, business hours, interactive contact form persisted to MongoDB `ContactMessage`.

### Authentication (1 Page)
9. **Demo Login (`/login`)**: Username/password login with quick-fill demo credential buttons for `admin`, `staff`, and `customer` (no OAuth, no OTP, no email recovery).

### Protected Management Dashboard (9 Pages)
10. **Dashboard Overview (`/dashboard`)**: Role-aware KPIs (revenue, orders, customers, materials, active projects), low-stock alerts, monochrome Recharts revenue & order charts, recent orders, activity feed.
11. **Inventory Management (`/dashboard/inventory`)**: Material CRUD, category management modal, stock quantity & minimum threshold, stock adjustment modal, stock movement history drawer, low-stock warnings.
12. **Order Management (`/dashboard/orders`)**: Order list with status filter, search, order details modal, create order, edit/update status (`Pending`, `Confirmed`, `Processing`, `Dispatched`, `Delivered`, `Cancelled`), cancel order with stock restoration.
13. **Customer Cart / New Order (`/dashboard/new-order`)**: Dedicated order builder / checkout page for customers and staff to convert cart items into a formal order.
14. **Supplier Management (`/dashboard/suppliers`)**: Supplier CRUD, contact person, phone, email, address, supplied materials & supply history.
15. **Project Management (`/dashboard/projects`)**: Project CRUD, location, dates, budget, project manager, progress %, status, required materials assignment.
16. **Customer Management (`/dashboard/customers`)**: Customer CRUD, contact info, order history, total purchase value.
17. **Reports & Analytics (`/dashboard/reports`)**: Sales, Order, Inventory, Supplier, and Project reports with date range filtering, monochrome charts, print-friendly view, and CSV export.
18. **Inquiries / Messages (`/dashboard/messages`)**: View & manage public contact form submissions (Admin/Staff).

---

## 5. Database Design (10 Mongoose Models)
1. **User**: `username` (unique), `passwordHash`, `fullName`, `role` (`admin` | `staff` | `customer`), `customerId` (ref `Customer`, optional), `isActive`, timestamps.
2. **MaterialCategory**: `name` (unique), `slug` (unique), `description`, timestamps.
3. **Supplier**: `companyName`, `contactPerson`, `phone`, `email`, `address`, `status`, timestamps.
4. **Material**: `sku` (unique), `name`, `category` (ref `MaterialCategory`), `supplier` (ref `Supplier`), `description`, `unit`, `unitPrice` (Number, BDT), `stockQuantity` (Number >= 0), `minStockThreshold` (Number >= 0), `specifications` (Map/Object), `imageUrl`, `isActive`, timestamps.
5. **Customer**: `name`, `companyName`, `email`, `phone`, `address`, `totalOrders`, `totalSpent`, `userId` (ref `User`, optional), timestamps.
6. **Order**: `orderNumber` (unique), `customer` (ref `Customer`), `createdBy` (ref `User`), `items` (`[{ material, name, sku, unit, unitPrice, quantity, subtotal }]`), `totalAmount`, `status` (`Pending` | `Confirmed` | `Processing` | `Dispatched` | `Delivered` | `Cancelled`), `stockDeducted` (Boolean), `shippingAddress`, `notes`, `statusHistory` (`[{ status, changedBy, changedAt, note }]`), timestamps.
7. **Project**: `code` (unique), `title`, `category`, `description`, `location`, `startDate`, `expectedCompletionDate`, `budget`, `projectManager`, `progress` (0–100), `status` (`Planned` | `Ongoing` | `On Hold` | `Completed`), `requiredMaterials` (`[{ material, quantityRequired }]`), `imageUrl`, timestamps.
8. **StockTransaction**: `material` (ref `Material`), `type` (`IN` | `OUT` | `ADJUSTMENT` | `RETURN`), `quantity` (Number), `previousStock`, `newStock`, `referenceType` (`Order` | `Manual` | `Seed`), `referenceId`, `reason`, `performedBy` (ref `User`), timestamps.
9. **ContactMessage**: `name`, `email`, `phone`, `subject`, `message`, `status` (`New` | `Read` | `Replied`), timestamps.
10. **ActivityLog**: `actor` (ref `User`), `actorUsername`, `action`, `entityType`, `entityId`, `details`, timestamps.

---

## 6. Role-Based Access Control (RBAC)
| Resource / Action | Admin | Staff | Customer |
| :--- | :---: | :---: | :---: |
| Public Pages & Contact Form | Yes | Yes | Yes |
| Dashboard Overview | Full KPIs | Full KPIs | Own Orders Summary |
| Materials & Categories (Read) | Yes | Yes | Yes |
| Materials & Categories (Write) | Yes | Yes | No |
| Stock Adjustments & History | Yes | Yes | No |
| Suppliers (Read/Write) | Yes | Yes | No |
| Projects (Read) | Yes | Yes | Public Only |
| Projects (Write) | Yes | Yes | No |
| Customers (Read/Write) | Yes | Read/Write | Own Profile Only |
| Orders (Create) | Yes | Yes | Yes (Own) |
| Orders (View) | All | All | Own Only |
| Orders (Update Status / Cancel) | All | All | Cancel Own Pending |
| Reports & CSV Export | Yes | Yes | No |
| Contact Messages | Yes | Yes | No |
| User Management | Yes | No | No |

---

## 7. Key Business Logic & Technical Risks
- **Stock Deduction & Concurrency:**
  - When an order is created in `Pending` or transitioned to `Confirmed`/`Processing`: deduct stock atomically if not already deducted (`stockDeducted: false` -> `true`).
  - Use Mongoose atomic conditional updates (`findOneAndUpdate({ _id, stockQuantity: { $gte: qty } }, { $inc: { stockQuantity: -qty } })`) wrapped in MongoDB transactions when replica set is available, with safe sequential rollback fallback on standalone/memory MongoDB instances.
  - Cancelling an order with `stockDeducted: true` restores stock and logs a `RETURN` `StockTransaction`.
- **Technical Risks & Mitigations:**
  1. *Local MongoDB availability:* Mitigated by supporting `MONGODB_URI` for Atlas/local `mongod` and automatic `mongodb-memory-server` fallback in dev/test when `MONGODB_URI` is unset.
  2. *Vercel Serverless Cold Starts & Connection Pooling:* Mitigated by caching the Mongoose connection promise globally in `server/config/db.js`.
  3. *Strict Monochrome Compliance:* Enforced via custom Tailwind theme + CSS variables + automated/manual visual audit across all 18 pages.
