# Omega Construction — Project Report

## 1. Executive Summary
**Omega Construction** is a full-stack MERN (MongoDB, Express.js, React, Node.js) Infrastructure and Construction Materials Supply Management System. It combines a public corporate & procurement portal with a role-protected enterprise management dashboard, unified under a strict black-and-white monochrome architectural design system.

## 2. System Architecture
- **Frontend (`client/`):** React 18, Vite, React Router DOM v7, Tailwind CSS, TanStack Query, React Hook Form, Axios, Recharts, Lucide React.
- **Backend (`server/`):** Node.js, Express.js, Mongoose ODM, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `express-rate-limit`.
- **Database:** 10 Mongoose schemas (`User`, `Material`, `MaterialCategory`, `Supplier`, `Customer`, `Order`, `Project`, `StockTransaction`, `ContactMessage`, `ActivityLog`).

## 3. Implemented Pages (18 Distinct Pages)
- **Public Website (8):** Home (`/`), About Us (`/about`), Services (`/services`), Materials Catalog (`/materials`), Material Details (`/materials/:id`), Projects (`/projects`), Project Details (`/projects/:id`), Contact Us (`/contact`).
- **Authentication (1):** Demo Login (`/login`).
- **Protected Dashboard (9):** Overview (`/dashboard`), Inventory Management (`/dashboard/inventory`), Order Management (`/dashboard/orders`), New Order / Cart (`/dashboard/new-order`), Supplier Management (`/dashboard/suppliers`), Project Management (`/dashboard/projects`), Customer Management (`/dashboard/customers`), Reports & Analytics (`/dashboard/reports`), Inquiries (`/dashboard/messages`).

## 4. Core Business Logic
- **Atomic Inventory Control:** Stock is deducted atomically when an order transitions into `Confirmed`/`Processing` (guarded by `stockDeducted` to prevent duplicate deductions) and automatically restored with a `RETURN` ledger entry if cancelled.
- **Role-Based Access Control:** Enforced on both Express API middleware and React Router guards for `admin`, `staff`, and `customer`.
- **Database-Driven Analytics & Exports:** Real-time revenue trends, order distributions, low-stock alerts, date-filtered reports, print view, and CSV export.
