import Supplier from '../models/Supplier.js';
import Material from '../models/Material.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildPaginationMeta, sendSuccess } from '../utils/apiResponse.js';
import { logActivity } from '../utils/activityLogger.js';

export const getSuppliers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const search = (req.query.search || '').trim();
  const status = req.query.status;

  const filter = {};
  if (search) {
    filter.$or = [
      { companyName: { $regex: search, $options: 'i' } },
      { contactPerson: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (status && status !== 'all') {
    filter.status = status;
  }

  const [suppliers, total] = await Promise.all([
    Supplier.find(filter)
      .sort({ companyName: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Supplier.countDocuments(filter),
  ]);

  const supplierIds = suppliers.map((s) => s._id);
  const materials = await Material.find({ supplier: { $in: supplierIds }, isActive: true })
    .select('name sku supplier stockQuantity unit')
    .lean();

  const materialsBySupplier = new Map();
  for (const m of materials) {
    const key = String(m.supplier);
    if (!materialsBySupplier.has(key)) materialsBySupplier.set(key, []);
    materialsBySupplier.get(key).push(m);
  }

  const enriched = suppliers.map((s) => ({
    ...s,
    suppliedMaterials: materialsBySupplier.get(String(s._id)) || [],
  }));

  return sendSuccess(res, {
    data: enriched,
    meta: buildPaginationMeta({ page, limit, total }),
  });
});

export const getSupplierById = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findById(req.params.id).lean();
  if (!supplier) throw new AppError('Supplier not found.', 404);

  const suppliedMaterials = await Material.find({ supplier: supplier._id, isActive: true })
    .select('name sku unit unitPrice stockQuantity')
    .lean();

  return sendSuccess(res, { data: { ...supplier, suppliedMaterials } });
});

export const createSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.create(req.body);
  await logActivity({
    actor: req.user,
    action: 'SUPPLIER_CREATED',
    entityType: 'Supplier',
    entityId: supplier._id,
    details: `Added supplier ${supplier.companyName}`,
  });
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Supplier created successfully',
    data: supplier,
  });
});

export const updateSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!supplier) throw new AppError('Supplier not found.', 404);

  await logActivity({
    actor: req.user,
    action: 'SUPPLIER_UPDATED',
    entityType: 'Supplier',
    entityId: supplier._id,
    details: `Updated supplier ${supplier.companyName}`,
  });

  return sendSuccess(res, {
    message: 'Supplier updated successfully',
    data: supplier,
  });
});

export const deleteSupplier = asyncHandler(async (req, res) => {
  const linked = await Material.countDocuments({ supplier: req.params.id, isActive: true });
  if (linked > 0) {
    throw new AppError(
      'Cannot delete supplier with active materials assigned. Reassign or archive materials first.',
      400
    );
  }
  const supplier = await Supplier.findByIdAndDelete(req.params.id);
  if (!supplier) throw new AppError('Supplier not found.', 404);

  await logActivity({
    actor: req.user,
    action: 'SUPPLIER_DELETED',
    entityType: 'Supplier',
    entityId: supplier._id,
    details: `Deleted supplier ${supplier.companyName}`,
  });

  return sendSuccess(res, { message: 'Supplier deleted successfully' });
});
