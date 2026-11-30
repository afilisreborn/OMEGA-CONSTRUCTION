# Omega Construction — Database Design

## Overview
The database is powered by **MongoDB** with **Mongoose ODM**, comprising **10 interconnected collections** with ObjectId references, compound & text indexes, schema-level validation, and automatic `createdAt` / `updatedAt` timestamps.

## Collections & Relationships

### 1. `users` (`User`)
- `username` (String, unique, lowercase, required)
- `passwordHash` (String, bcryptjs hash, `select: false`)
- `fullName` (String, required)
- `role` (`'admin' | 'staff' | 'customer'`, indexed)
- `customerId` (ObjectId -> `Customer`, optional)
- `isActive` (Boolean, default `true`)

### 2. `materialcategories` (`MaterialCategory`)
- `name` (String, unique, required)
- `slug` (String, unique, lowercase, required)
- `description` (String)

### 3. `suppliers` (`Supplier`)
- `companyName`, `contactPerson`, `phone`, `email`, `address` (all required)
- `status` (`'Active' | 'Inactive'`, indexed)

### 4. `materials` (`Material`)
- `sku` (String, unique, uppercase, required)
- `name` (String, required)
- `category` (ObjectId -> `MaterialCategory`, indexed)
- `supplier` (ObjectId -> `Supplier`, indexed)
- `description`, `unit` (String, required)
- `unitPrice` (Number, min `0`, BDT `৳`)
- `stockQuantity` (Number, min `0`)
- `minStockThreshold` (Number, min `0`, default `20`)
- `specifications` (Map of String)
- `imageUrl` (String)
- `isFeatured` (Boolean), `isActive` (Boolean, indexed)
- Indexes: text index on `name`, `description`, `sku`; compound index `{ unitPrice: 1, stockQuantity: 1 }`.

### 5. `customers` (`Customer`)
- `name`, `email`, `phone`, `address` (required), `companyName` (optional)
- `totalOrders` (Number, min `0`), `totalSpent` (Number, min `0`)
- `userId` (ObjectId -> `User`, optional)

### 6. `orders` (`Order`)
- `orderNumber` (String, unique, e.g., `OMG-261130-1042`)
- `customer` (ObjectId -> `Customer`, indexed)
- `createdBy` (ObjectId -> `User`)
- `items` (`[{ material (ObjectId -> Material), name, sku, unit, unitPrice, quantity, subtotal }]`)
- `totalAmount` (Number, min `0`)
- `status` (`'Pending' | 'Confirmed' | 'Processing' | 'Dispatched' | 'Delivered' | 'Cancelled'`, indexed)
- `stockDeducted` (Boolean, prevents duplicate deductions)
- `shippingAddress`, `notes`
- `statusHistory` (`[{ status, changedBy, changedByUsername, changedAt, note }]`)

### 7. `projects` (`Project`)
- `code` (String, unique, uppercase)
- `title`, `description`, `location`, `projectManager` (required)
- `category` (`'Infrastructure Development' | 'Building Construction' | 'Road & Highway' | 'Bridge & Flyover' | 'Industrial Facility'`)
- `startDate`, `expectedCompletionDate` (Date)
- `budget` (Number, min `0`), `progress` (Number, 0–100)
- `status` (`'Planned' | 'Ongoing' | 'On Hold' | 'Completed'`)
- `requiredMaterials` (`[{ material (ObjectId -> Material), quantityRequired }]`)

### 8. `stocktransactions` (`StockTransaction`)
- `material` (ObjectId -> `Material`, indexed)
- `type` (`'IN' | 'OUT' | 'ADJUSTMENT' | 'RETURN'`)
- `quantity`, `previousStock`, `newStock` (Number)
- `referenceType` (`'Order' | 'Manual' | 'Seed'`), `referenceId`, `reason`
- `performedBy` (ObjectId -> `User`)

### 9. `contactmessages` (`ContactMessage`)
- `name`, `email`, `phone`, `subject`, `message`, `status` (`'New' | 'Read' | 'Replied'`)

### 10. `activitylogs` (`ActivityLog`)
- `actor` (ObjectId -> `User`), `actorUsername`, `action`, `entityType`, `entityId`, `details`
