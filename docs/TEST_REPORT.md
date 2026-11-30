# Omega Construction — Test Report

## 1. Automated Backend Tests (Vitest + Supertest)
- **Command:** `cd server && npm test`
- **Result:** **12 / 12 PASSED** (0 failed, 0 skipped)
- **Coverage Areas:**
  1. Health check endpoint (`GET /api/health`)
  2. Invalid credentials rejection (`POST /api/auth/login` -> 401)
  3. Session verification (`GET /api/auth/me`)
  4. Role-Based Access Control (`customer` blocked from `/api/suppliers` 403; `staff` blocked from `/api/auth/users` 403; `admin` allowed 200)
  5. Materials catalog search & pagination (`GET /api/materials`)
  6. Material creation validation, negative stock prevention, and `IN` stock adjustment
  7. Order rejection when requested quantity exceeds available stock
  8. Order lifecycle stock deduction on `Confirmed` and automatic stock restoration on `Cancelled`
  9. Customer data isolation (`GET /api/orders` returns only own orders)
  10. Project CRUD (`POST` / `DELETE /api/projects`)
  11. Public contact form submission & admin retrieval
  12. Real-time dashboard KPIs & inventory report generation

## 2. Automated Frontend Tests (Vitest + React Testing Library)
- **Command:** `cd client && npm test`
- **Result:** **5 / 5 PASSED** (0 failed, 0 skipped)
- **Coverage Areas:**
  1. BDT (`৳`) currency formatting (`formatBDT`)
  2. Monochrome `StatusBadge` rendering
  3. `AboutPage` and `ServicesPage` rendering
  4. `LoginPage` form validation & demo role username quick-select
  5. `ContactPage` form validation

## 3. Production Build Verification
- **Command:** `cd client && npm run build`
- **Result:** **PASSED** (`dist/` built cleanly in 4.61s with 0 errors)

## 4. Browser E2E & Visual UI Audit
- Inspected live application at `http://localhost:5173/` across Desktop (`1280x800`) and Mobile (`390x844`):
  - Verified all public pages, search/filtering, cart flow, contact submission, Admin login, Inventory CRUD, Orders, Suppliers, Projects, Customers, Reports, and Customer Portal role isolation.
  - Zero console errors, zero HTTP `>= 400` network errors, zero broken images, and zero horizontal overflow on mobile.
  - Visual issues identified during initial pass (KPI card overflow on `1280x800`, Projects table clipping, BarChart X-axis label skipping, and badge/SKU wrapping) were fixed and re-verified.
