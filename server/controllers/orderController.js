import Order from '../models/Order.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildPaginationMeta, sendSuccess } from '../utils/apiResponse.js';
import { createOrder, updateOrderStatus } from '../services/orderService.js';

export const getOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));
  const status = req.query.status;
  const search = (req.query.search || '').trim();

  const filter = {};

  if (req.user.role === 'customer') {
    if (req.user.customerId) {
      filter.customer = req.user.customerId;
    } else {
      filter.createdBy = req.user._id;
    }
  }

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (search) {
    filter.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
      { shippingAddress: { $regex: search, $options: 'i' } },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('customer', 'name companyName email phone address')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: orders,
    meta: buildPaginationMeta({ page, limit, total }),
  });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('customer', 'name companyName email phone address')
    .populate('createdBy', 'username fullName role');

  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (req.user.role === 'customer') {
    const isOwnCustomer =
      req.user.customerId && String(order.customer?._id) === String(req.user.customerId);
    const isCreator = order.createdBy && String(order.createdBy._id) === String(req.user._id);
    if (!isOwnCustomer && !isCreator) {
      throw new AppError('You do not have permission to view this order.', 403);
    }
  }

  return sendSuccess(res, { data: order });
});

export const createOrderHandler = asyncHandler(async (req, res) => {
  const { customerId, items, shippingAddress, notes, status } = req.body;

  let resolvedCustomerId = customerId;
  let initialStatus = status || 'Pending';

  if (req.user.role === 'customer') {
    if (!req.user.customerId) {
      throw new AppError('Customer profile not linked to this account.', 400);
    }
    resolvedCustomerId = req.user.customerId;
    initialStatus = 'Pending';
  }

  if (!resolvedCustomerId) {
    throw new AppError('Customer ID is required.', 400);
  }

  const order = await createOrder({
    customerId: resolvedCustomerId,
    items,
    shippingAddress,
    notes,
    status: initialStatus,
    user: req.user,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Order created successfully',
    data: order,
  });
});

export const updateOrderHandler = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }
  if (req.body.shippingAddress !== undefined) {
    order.shippingAddress = req.body.shippingAddress;
  }
  if (req.body.notes !== undefined) {
    order.notes = req.body.notes;
  }
  await order.save();
  const populated = await Order.findById(order._id).populate(
    'customer',
    'name companyName email phone address'
  );
  return sendSuccess(res, {
    message: 'Order updated successfully',
    data: populated,
  });
});

export const updateOrderStatusHandler = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await updateOrderStatus({
    orderId: req.params.id,
    newStatus: status,
    note,
    user: req.user,
  });
  return sendSuccess(res, {
    message: `Order status updated to ${status}`,
    data: order,
  });
});
