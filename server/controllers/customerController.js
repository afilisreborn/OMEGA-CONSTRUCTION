import Customer from '../models/Customer.js';
import Order from '../models/Order.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildPaginationMeta, sendSuccess } from '../utils/apiResponse.js';
import { logActivity } from '../utils/activityLogger.js';

export const getCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const search = (req.query.search || '').trim();

  const filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { companyName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  const [customers, total] = await Promise.all([
    Customer.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Customer.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: customers,
    meta: buildPaginationMeta({ page, limit, total }),
  });
});

export const getCustomerById = asyncHandler(async (req, res) => {
  if (req.user.role === 'customer' && String(req.user.customerId) !== String(req.params.id)) {
    throw new AppError('Access denied.', 403);
  }
  const customer = await Customer.findById(req.params.id).lean();
  if (!customer) throw new AppError('Customer not found.', 404);

  const orders = await Order.find({ customer: customer._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return sendSuccess(res, { data: { ...customer, orders } });
});

export const createCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.create(req.body);
  await logActivity({
    actor: req.user,
    action: 'CUSTOMER_CREATED',
    entityType: 'Customer',
    entityId: customer._id,
    details: `Added customer ${customer.name}`,
  });
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Customer created successfully',
    data: customer,
  });
});

export const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!customer) throw new AppError('Customer not found.', 404);

  await logActivity({
    actor: req.user,
    action: 'CUSTOMER_UPDATED',
    entityType: 'Customer',
    entityId: customer._id,
    details: `Updated customer ${customer.name}`,
  });

  return sendSuccess(res, {
    message: 'Customer updated successfully',
    data: customer,
  });
});

export const deleteCustomer = asyncHandler(async (req, res) => {
  const linkedOrders = await Order.countDocuments({ customer: req.params.id });
  if (linkedOrders > 0) {
    throw new AppError('Cannot delete customer with existing order history.', 400);
  }
  const customer = await Customer.findByIdAndDelete(req.params.id);
  if (!customer) throw new AppError('Customer not found.', 404);

  await logActivity({
    actor: req.user,
    action: 'CUSTOMER_DELETED',
    entityType: 'Customer',
    entityId: customer._id,
    details: `Deleted customer ${customer.name}`,
  });

  return sendSuccess(res, { message: 'Customer deleted successfully' });
});
