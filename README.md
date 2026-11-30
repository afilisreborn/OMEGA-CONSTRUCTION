# Omega Construction — Infrastructure & Materials Supply Management System

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application for infrastructure engineering and construction materials supply management, built with a strict **black-and-white monochrome** architectural design system.

## Live Deployment
- **Production Website:** https://omega-construction-seven.vercel.app
- **API Health:** https://omega-construction-seven.vercel.app/api/health
- **GitHub Repository:** https://github.com/afilisreborn/OMEGA-CONSTRUCTION

## Key Features
- **Public Website (8 Pages):** Home, About Us, Services, Materials Catalog (search, category/availability filters, sorting, pagination), Material Details (specs, stock, add to cart), Projects Portfolio, Project Details (budget, timeline, progress, required materials), and Contact Us.
- **Role-Based Authentication:** JWT-authenticated Demo Login (`/login`) with `admin`, `staff`, and `customer` roles.
- **Management Dashboard (9 Pages):** Executive Overview (KPIs, monochrome Recharts analytics, low-stock alerts, activity feed), Inventory Management (CRUD, categories, stock adjustments, movement ledger), Order Management (atomic stock deduction & cancellation restoration), New Order / Cart, Supplier Management, Project Management, Customer Management, Reports & Analytics (date filtering, print view, CSV export), and Inquiries.

## Demo Login Credentials
| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin` | `Admin@123` |
| **Staff** | `staff` | `Staff@123` |
| **Customer** | `customer` | `Customer@123` |

## Local Development
1. **Install dependencies:**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
2. **Environment variables (optional for local dev):**
   - Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`.
   - If `MONGODB_URI` is omitted in development, the server automatically starts an in-memory MongoDB instance and seeds demonstration data.
3. **Run Backend & Frontend:**
   ```bash
   # Terminal 1 (Backend on :5000)
   cd server && npm run dev

   # Terminal 2 (Frontend on :5173)
   cd client && npm run dev
   ```
4. **Run Tests:**
   ```bash
   cd server && npm test
   cd client && npm test
   ```

## Documentation
- [Implementation Plan](docs/IMPLEMENTATION_PLAN.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Test Report](docs/TEST_REPORT.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Project Report](docs/PROJECT_REPORT.md)
- [Final Audit](docs/FINAL_AUDIT.md)
