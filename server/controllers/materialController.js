import Material from '../models/Material.js';
import MaterialCategory from '../models/MaterialCategory.js';
import StockTransaction from '../models/StockTransaction.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildPaginationMeta, sendSuccess } from '../utils/apiResponse.js';
import { adjustMaterialStock } from '../services/inventoryService.js';
import { logActivity } from '../utils/activityLogger.js';

export const getMaterials = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const search = (req.query.search || '').trim();
  const category = req.query.category;
  const availability = req.query.availability; // 'in_stock' | 'low_stock' | 'out_of_stock'
  const featured = req.query.featured;
  const sortParam = req.query.sort || '-createdAt';

  const filter = { isActive: true };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  if (category && category !== 'all') {
    filter.category = category;
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  if (availability === 'in_stock') {
    filter.stockQuantity = { $gt: 0 };
  } else if (availability === 'out_of_stock') {
    filter.stockQuantity = 0;
  } else if (availability === 'low_stock') {
    filter.$expr = { $lte: ['$stockQuantity', '$minStockThreshold'] };
  }

  const allowedSorts = {
    '-createdAt': { createdAt: -1 },
    price_asc: { unitPrice: 1 },
    price_desc: { unitPrice: -1 },
    name_asc: { name: 1 },
    stock_asc: { stockQuantity: 1 },
  };
  const sort = allowedSorts[sortParam] || { createdAt: -1 };

  const [items, total] = await Promise.all([
    Material.find(filter)
      .populate('category', 'name slug')
      .populate('supplier', 'companyName contactPerson phone')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Material.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: items,
    meta: buildPaginationMeta({ page, limit, total }),
  });
});

export const getMaterialById = asyncHandler(async (req, res) => {
  const material = await Material.findOne({ _id: req.params.id, isActive: true })
    .populate('category', 'name slug description')
    .populate('supplier', 'companyName contactPerson phone email address');

  if (!material) {
    throw new AppError('Material not found.', 404);
  }

  return sendSuccess(res, { data: material });
});

export const createMaterial = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  const material = await Material.create(payload);

  if (material.stockQuantity > 0) {
    await StockTransaction.create({
      material: material._id,
      type: 'IN',
      quantity: material.stockQuantity,
      previousStock: 0,
      newStock: material.stockQuantity,
      referenceType: 'Manual',
      reason: 'Initial inventory entry',
      performedBy: req.user._id,
    });
  }

  await logActivity({
    actor: req.user,
    action: 'MATERIAL_CREATED',
    entityType: 'Material',
    entityId: material._id,
    details: `Created material ${material.name} (${material.sku})`,
  });

  const populated = await Material.findById(material._id)
    .populate('category', 'name slug')
    .populate('supplier', 'companyName');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Material created successfully',
    data: populated,
  });
});

export const updateMaterial = asyncHandler(async (req, res) => {
  const existing = await Material.findById(req.params.id);
  if (!existing || !existing.isActive) {
    throw new AppError('Material not found.', 404);
  }

  const updatable = [
    'sku',
    'name',
    'category',
    'supplier',
    'description',
    'unit',
    'unitPrice',
    'minStockThreshold',
    'specifications',
    'imageUrl',
    'isFeatured',
  ];

  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      existing[field] = req.body[field];
    }
  }

  await existing.save();

  await logActivity({
    actor: req.user,
    action: 'MATERIAL_UPDATED',
    entityType: 'Material',
    entityId: existing._id,
    details: `Updated material ${existing.name} (${existing.sku})`,
  });

  const populated = await Material.findById(existing._id)
    .populate('category', 'name slug')
    .populate('supplier', 'companyName');

  return sendSuccess(res, {
    message: 'Material updated successfully',
    data: populated,
  });
});

export const deleteMaterial = asyncHandler(async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material || !material.isActive) {
    throw new AppError('Material not found.', 404);
  }

  material.isActive = false;
  await material.save();

  await logActivity({
    actor: req.user,
    action: 'MATERIAL_DELETED',
    entityType: 'Material',
    entityId: material._id,
    details: `Archived material ${material.name} (${material.sku})`,
  });

  return sendSuccess(res, { message: 'Material deleted successfully' });
});

export const adjustStock = asyncHandler(async (req, res) => {
  const { type, quantity, reason } = req.body;
  const result = await adjustMaterialStock({
    materialId: req.params.id,
    type,
    quantity,
    reason,
    user: req.user,
  });
  return sendSuccess(res, {
    message: 'Stock updated successfully',
    data: result,
  });
});

export const getStockHistory = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.params.id && req.params.id !== 'all') {
    filter.material = req.params.id;
  }
  const transactions = await StockTransaction.find(filter)
    .populate('material', 'name sku unit')
    .populate('performedBy', 'username fullName')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return sendSuccess(res, { data: transactions });
});

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await MaterialCategory.find().sort({ name: 1 }).lean();
  return sendSuccess(res, { data: categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description = '' } = req.body;
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const category = await MaterialCategory.create({ name, slug, description });
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Category created successfully',
    data: category,
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const linked = await Material.countDocuments({ category: req.params.id, isActive: true });
  if (linked > 0) {
    throw new AppError('Cannot delete category with active materials assigned.', 400);
  }
  const deleted = await MaterialCategory.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new AppError('Category not found.', 404);
  }
  return sendSuccess(res, { message: 'Category deleted successfully' });
});
