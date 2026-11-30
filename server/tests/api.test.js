import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from '../seed/seedData.js';

let adminToken = '';
let staffToken = '';
let customerToken = '';
let sampleMaterialId = '';
let sampleCategoryId = '';
let sampleSupplierId = '';
let sampleCustomerId = '';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  await connectDB();
  await seedDatabase({ force: true });

  const [adminRes, staffRes, custRes] = await Promise.all([
    request(app).post('/api/auth/login').send({ username: 'admin', password: 'Admin@123' }),
    request(app).post('/api/auth/login').send({ username: 'staff', password: 'Staff@123' }),
    request(app).post('/api/auth/login').send({ username: 'customer', password: 'Customer@123' }),
  ]);

  adminToken = adminRes.body.data.token;
  staffToken = staffRes.body.data.token;
  customerToken = custRes.body.data.token;

  const matRes = await request(app).get('/api/materials?limit=5');
  sampleMaterialId = matRes.body.data[0]._id;
  sampleCategoryId = matRes.body.data[0].category._id;
  sampleSupplierId = matRes.body.data[0].supplier._id;

  sampleCustomerId = custRes.body.data.user.customerId?._id || custRes.body.data.user.customerId;
}, 60000);

afterAll(async () => {
  await disconnectDB();
});

describe('Authentication & Authorization', () => {
  it('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('POST /api/auth/login rejects invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'WrongPassword!' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/auth/me returns current user with valid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.username).toBe('admin');
    expect(res.body.data.user.role).toBe('admin');
  });

  it('RBAC: customer cannot access suppliers, staff cannot access user list', async () => {
    const custSup = await request(app)
      .get('/api/suppliers')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(custSup.status).toBe(403);

    const staffUsers = await request(app)
      .get('/api/auth/users')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(staffUsers.status).toBe(403);

    const adminUsers = await request(app)
      .get('/api/auth/users')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminUsers.status).toBe(200);
    expect(adminUsers.body.data.length).toBe(3);
  });
});

describe('Materials & Inventory Business Logic', () => {
  it('GET /api/materials supports search and pagination', async () => {
    const res = await request(app).get('/api/materials?search=Cement&limit=5');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.meta.total).toBeGreaterThan(0);
  });

  it('POST /api/materials validates required fields and creates material for staff', async () => {
    const invalid = await request(app)
      .post('/api/materials')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ name: 'Missing fields' });
    expect(invalid.status).toBe(400);

    const created = await request(app)
      .post('/api/materials')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        sku: 'OMG-TEST-999',
        name: 'Test Architectural Concrete Block',
        category: sampleCategoryId,
        supplier: sampleSupplierId,
        description: 'High-density test block',
        unit: 'Piece',
        unitPrice: 120,
        stockQuantity: 100,
        minStockThreshold: 10,
      });
    expect(created.status).toBe(201);
    expect(created.body.data.sku).toBe('OMG-TEST-999');

    const matId = created.body.data._id;

    // Prevent negative stock adjustment
    const badAdjust = await request(app)
      .post(`/api/materials/${matId}/stock`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ type: 'OUT', quantity: 500, reason: 'Over-deduction test' });
    expect(badAdjust.status).toBe(400);

    // Valid stock IN adjustment
    const goodAdjust = await request(app)
      .post(`/api/materials/${matId}/stock`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ type: 'IN', quantity: 50, reason: 'Restock test' });
    expect(goodAdjust.status).toBe(200);
    expect(goodAdjust.body.data.material.stockQuantity).toBe(150);
  });
});

describe('Orders, Stock Deduction & Cancellation Restoration', () => {
  it('Prevents ordering more than available stock', async () => {
    const matRes = await request(app).get(`/api/materials/${sampleMaterialId}`);
    const available = matRes.body.data.stockQuantity;

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        shippingAddress: 'Plot 10, Dhaka',
        items: [{ materialId: sampleMaterialId, quantity: available + 500 }],
      });
    expect(res.status).toBe(400);
  });

  it('Deducts stock on Confirmed and restores stock on Cancelled', async () => {
    const beforeRes = await request(app).get(`/api/materials/${sampleMaterialId}`);
    const initialStock = beforeRes.body.data.stockQuantity;

    // Create Pending order as customer
    const createRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        shippingAddress: 'House 5, Dhanmondi, Dhaka',
        items: [{ materialId: sampleMaterialId, quantity: 10 }],
      });
    expect(createRes.status).toBe(201);
    const orderId = createRes.body.data._id;
    expect(createRes.body.data.status).toBe('Pending');
    expect(createRes.body.data.stockDeducted).toBe(false);

    // Confirm order as staff -> deducts stock
    const confirmRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'Confirmed', note: 'Approved by staff' });
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.stockDeducted).toBe(true);

    const afterConfirmMat = await request(app).get(`/api/materials/${sampleMaterialId}`);
    expect(afterConfirmMat.body.data.stockQuantity).toBe(initialStock - 10);

    // Cancel order as admin -> restores stock
    const cancelRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Cancelled', note: 'Cancelled in test' });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.stockDeducted).toBe(false);

    const afterCancelMat = await request(app).get(`/api/materials/${sampleMaterialId}`);
    expect(afterCancelMat.body.data.stockQuantity).toBe(initialStock);
  });

  it('Customer only sees their own orders', async () => {
    const custOrders = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(custOrders.status).toBe(200);
    for (const o of custOrders.body.data) {
      expect(String(o.customer._id)).toBe(String(sampleCustomerId));
    }
  });
});

describe('Projects, Suppliers, Contact & Reports', () => {
  it('CRUD on Projects works for staff/admin', async () => {
    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: 'PRJ-TEST-99',
        title: 'Test Overpass Structure',
        category: 'Bridge & Flyover',
        description: 'Automated test project',
        location: 'Dhaka',
        startDate: '2026-01-01',
        expectedCompletionDate: '2027-01-01',
        budget: 50000000,
        projectManager: 'Engr. Test',
        progress: 25,
        status: 'Ongoing',
      });
    expect(createRes.status).toBe(201);
    const id = createRes.body.data._id;

    const delRes = await request(app)
      .delete(`/api/projects/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
  });

  it('Public contact form submits and admin can read it', async () => {
    const submitRes = await request(app).post('/api/contact').send({
      name: 'Test Client',
      email: 'client@example.com',
      subject: 'Project Inquiry',
      message: 'We need a quotation for 500 bags of cement.',
    });
    expect(submitRes.status).toBe(201);

    const listRes = await request(app)
      .get('/api/contact')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBeGreaterThan(0);
  });

  it('Reports & dashboard endpoints return real database metrics', async () => {
    const dashRes = await request(app)
      .get('/api/analytics/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.kpis.totalMaterials).toBeGreaterThanOrEqual(22);

    const repRes = await request(app)
      .get('/api/analytics/reports?type=inventory')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(repRes.status).toBe(200);
    expect(repRes.body.data.rows.length).toBeGreaterThanOrEqual(22);
  });
});
