import Order from '../models/Order.js';
import Material from '../models/Material.js';
import Customer from '../models/Customer.js';
import Supplier from '../models/Supplier.js';
import Project from '../models/Project.js';
import ActivityLog from '../models/ActivityLog.js';

function buildDateFilter(startDate, endDate, field = 'createdAt') {
  const filter = {};
  if (startDate || endDate) {
    filter[field] = {};
    if (startDate) {
      filter[field].$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter[field].$lte = end;
    }
  }
  return filter;
}

export async function getDashboardStats(user) {
  if (user.role === 'customer') {
    const customerFilter = user.customerId ? { customer: user.customerId } : { createdBy: user._id };
    const [orders, totalMaterials, activeProjects] = await Promise.all([
      Order.find(customerFilter).sort({ createdAt: -1 }).lean(),
      Material.countDocuments({ isActive: true }),
      Project.countDocuments({ status: 'Ongoing' }),
    ]);

    const nonCancelled = orders.filter((o) => o.status !== 'Cancelled');
    const totalSpent = nonCancelled.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const pendingOrders = orders.filter((o) => ['Pending', 'Confirmed', 'Processing', 'Dispatched'].includes(o.status)).length;

    return {
      role: 'customer',
      kpis: {
        totalRevenue: totalSpent,
        totalOrders: orders.length,
        pendingOrders,
        totalMaterials,
        activeProjects,
      },
      recentOrders: orders.slice(0, 5),
      lowStockMaterials: [],
      revenueByMonth: [],
      orderStatusBreakdown: [],
      recentActivities: [],
    };
  }

  const [
    totalMaterials,
    totalCustomers,
    totalSuppliers,
    activeProjects,
    lowStockMaterials,
    recentOrders,
    recentActivities,
    allOrders,
  ] = await Promise.all([
    Material.countDocuments({ isActive: true }),
    Customer.countDocuments(),
    Supplier.countDocuments({ status: 'Active' }),
    Project.countDocuments({ status: 'Ongoing' }),
    Material.find({
      isActive: true,
      $expr: { $lte: ['$stockQuantity', '$minStockThreshold'] },
    })
      .populate('category', 'name')
      .sort({ stockQuantity: 1 })
      .limit(8)
      .lean(),
    Order.find()
      .populate('customer', 'name companyName')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(10).lean(),
    Order.find().select('totalAmount status createdAt').lean(),
  ]);

  const validOrders = allOrders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const statusCounts = allOrders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  const orderStatusBreakdown = Object.entries(statusCounts).map(([status, count]) => ({
    status,
    count,
  }));

  const monthBuckets = new Map();
  for (const o of validOrders) {
    const d = new Date(o.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    const prev = monthBuckets.get(key) || { key, month: label, revenue: 0, orders: 0 };
    prev.revenue += o.totalAmount || 0;
    prev.orders += 1;
    monthBuckets.set(key, prev);
  }

  const revenueByMonth = Array.from(monthBuckets.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-6);

  return {
    role: user.role,
    kpis: {
      totalRevenue,
      totalOrders: allOrders.length,
      totalCustomers,
      totalMaterials,
      totalSuppliers,
      activeProjects,
      lowStockCount: lowStockMaterials.length,
    },
    lowStockMaterials,
    recentOrders,
    revenueByMonth,
    orderStatusBreakdown,
    recentActivities,
  };
}

export async function generateReports({ type = 'sales', startDate, endDate }) {
  const dateFilter = buildDateFilter(startDate, endDate, 'createdAt');

  if (type === 'sales' || type === 'orders') {
    const orders = await Order.find(dateFilter)
      .populate('customer', 'name companyName email phone')
      .sort({ createdAt: -1 })
      .lean();

    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const avgOrderValue = validOrders.length ? Number((totalRevenue / validOrders.length).toFixed(2)) : 0;

    return {
      type,
      summary: {
        totalOrders: orders.length,
        validOrders: validOrders.length,
        cancelledOrders: orders.length - validOrders.length,
        totalRevenue,
        avgOrderValue,
      },
      rows: orders.map((o) => ({
        orderNumber: o.orderNumber,
        customer: o.customer?.companyName || o.customer?.name || 'N/A',
        itemsCount: o.items?.length || 0,
        totalAmount: o.totalAmount,
        status: o.status,
        createdAt: o.createdAt,
      })),
    };
  }

  if (type === 'inventory') {
    const materials = await Material.find({ isActive: true })
      .populate('category', 'name')
      .populate('supplier', 'companyName')
      .sort({ stockQuantity: 1 })
      .lean();

    const totalStockValue = materials.reduce(
      (sum, m) => sum + m.stockQuantity * m.unitPrice,
      0
    );
    const lowStockCount = materials.filter(
      (m) => m.stockQuantity <= m.minStockThreshold
    ).length;

    return {
      type,
      summary: {
        totalMaterials: materials.length,
        lowStockCount,
        totalStockValue,
      },
      rows: materials.map((m) => ({
        sku: m.sku,
        name: m.name,
        category: m.category?.name || 'Uncategorized',
        supplier: m.supplier?.companyName || 'N/A',
        unit: m.unit,
        unitPrice: m.unitPrice,
        stockQuantity: m.stockQuantity,
        minStockThreshold: m.minStockThreshold,
        stockValue: Number((m.stockQuantity * m.unitPrice).toFixed(2)),
        status: m.stockQuantity === 0 ? 'Out of Stock' : m.stockQuantity <= m.minStockThreshold ? 'Low Stock' : 'In Stock',
      })),
    };
  }

  if (type === 'suppliers') {
    const [suppliers, materials] = await Promise.all([
      Supplier.find(dateFilter).sort({ companyName: 1 }).lean(),
      Material.find({ isActive: true }).select('supplier stockQuantity unitPrice').lean(),
    ]);

    const supplierStats = new Map();
    for (const m of materials) {
      const sid = String(m.supplier);
      const prev = supplierStats.get(sid) || { materialCount: 0, inventoryValue: 0 };
      prev.materialCount += 1;
      prev.inventoryValue += m.stockQuantity * m.unitPrice;
      supplierStats.set(sid, prev);
    }

    return {
      type,
      summary: {
        totalSuppliers: suppliers.length,
        activeSuppliers: suppliers.filter((s) => s.status === 'Active').length,
      },
      rows: suppliers.map((s) => {
        const stats = supplierStats.get(String(s._id)) || { materialCount: 0, inventoryValue: 0 };
        return {
          companyName: s.companyName,
          contactPerson: s.contactPerson,
          phone: s.phone,
          email: s.email,
          status: s.status,
          suppliedMaterials: stats.materialCount,
          inventoryValue: Number(stats.inventoryValue.toFixed(2)),
        };
      }),
    };
  }

  if (type === 'projects') {
    const projects = await Project.find(dateFilter).sort({ startDate: -1 }).lean();
    const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
    const avgProgress = projects.length
      ? Number((projects.reduce((sum, p) => sum + (p.progress || 0), 0) / projects.length).toFixed(1))
      : 0;

    return {
      type,
      summary: {
        totalProjects: projects.length,
        ongoingProjects: projects.filter((p) => p.status === 'Ongoing').length,
        completedProjects: projects.filter((p) => p.status === 'Completed').length,
        totalBudget,
        avgProgress,
      },
      rows: projects.map((p) => ({
        code: p.code,
        title: p.title,
        category: p.category,
        location: p.location,
        projectManager: p.projectManager,
        budget: p.budget,
        progress: p.progress,
        status: p.status,
        startDate: p.startDate,
        expectedCompletionDate: p.expectedCompletionDate,
      })),
    };
  }

  return { type, summary: {}, rows: [] };
}
