# Omega Construction — REST API Documentation

**Base URL:** `/api`
**Authentication:** Bearer JWT (`Authorization: Bearer <token>`)
**Standard Response Envelope:**
```json
{
  "success": true,
  "message": "Success",
  "data": {},
  "meta": { "page": 1, "limit": 12, "total": 22, "totalPages": 2 }
}
```

## 1. Health & Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Authenticate with `username` & `password`, returns JWT + user |
| `GET` | `/api/auth/me` | Authenticated | Get current authenticated user profile |
| `POST` | `/api/auth/logout` | Authenticated | Log out & record activity |
| `GET` | `/api/auth/users` | Admin | List system users |

## 2. Materials & Inventory
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/materials` | Public | List materials (`page`, `limit`, `search`, `category`, `availability`, `sort`, `featured`) |
| `GET` | `/api/materials/:id` | Public | Get single material with specs & supplier |
| `POST` | `/api/materials` | Admin, Staff | Create material + initial stock transaction |
| `PUT` | `/api/materials/:id` | Admin, Staff | Update material metadata |
| `DELETE` | `/api/materials/:id` | Admin, Staff | Soft-archive material |
| `POST` | `/api/materials/:id/stock` | Admin, Staff | Adjust stock (`IN`, `OUT`, `ADJUSTMENT`, `RETURN`) |
| `GET` | `/api/materials/stock-history/:id` | Admin, Staff | Get stock movement ledger |
| `GET` | `/api/materials/categories` | Public | List material categories |
| `POST` | `/api/materials/categories` | Admin, Staff | Create material category |
| `DELETE` | `/api/materials/categories/:id` | Admin, Staff | Delete unused category |

## 3. Orders
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/orders` | Authenticated | List orders (Customers see own orders only) |
| `GET` | `/api/orders/:id` | Authenticated | Get order details & status history |
| `POST` | `/api/orders` | Authenticated | Create order with backend total calculation & stock validation |
| `PUT` | `/api/orders/:id` | Admin, Staff | Update shipping address / notes |
| `PATCH` | `/api/orders/:id/status` | Authenticated | Transition order status; deducts stock on confirm, restores on cancel |

## 4. Suppliers, Customers & Projects
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET/POST/PUT/DELETE` | `/api/suppliers` | Admin, Staff | Full supplier CRUD + linked materials |
| `GET/POST/PUT/DELETE` | `/api/customers` | Admin, Staff (`GET /:id` Customer own) | Full customer CRUD + order history |
| `GET` | `/api/projects` | Public | List projects (`search`, `status`, `category`, `featured`) |
| `GET` | `/api/projects/:id` | Public | Get project details & required materials |
| `POST/PUT/DELETE` | `/api/projects` | Admin, Staff | Create, update, delete infrastructure projects |

## 5. Analytics, Reports & Contact
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/analytics/dashboard` | Authenticated | Role-aware dashboard KPIs, charts, low-stock alerts |
| `GET` | `/api/analytics/reports` | Admin, Staff | Generate `sales`, `orders`, `inventory`, `suppliers`, `projects` reports (`startDate`, `endDate`) |
| `GET` | `/api/analytics/activities` | Admin, Staff | Recent system activity logs |
| `POST` | `/api/contact` | Public | Submit contact form inquiry |
| `GET` | `/api/contact` | Admin, Staff | List contact inquiries |
| `PATCH` | `/api/contact/:id/status` | Admin, Staff | Update inquiry status (`New`, `Read`, `Replied`) |
