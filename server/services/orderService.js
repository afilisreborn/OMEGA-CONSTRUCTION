import mongoose from 'mongoose';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Material from '../models/Material.js';
import Customer from '../models/Customer.js';
import StockTransaction from '../models/StockTransaction.js';
import { AppError } from '../utils/AppError.js';
import { logActivity } from '../utils/activityLogger.js';

const DEDUCT_ON_STATUSES = new Set(['Confirmed', 'Processing', 'Dispatched', 'Delivered']);

function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `OMG-${y}${m}${d}-${rand}`;
}

async function runWithOptionalTransaction(work) {
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
    const result = await work(session);
    await session.commitTransaction();
    return result;
  } catch (err) {
    if (session?.inTransaction()) {
      await session.abortTransaction().catch(() => {});
    }
    const msg = String(err?.message || '');
    const isTxnUnsupported =
      msg.includes('Transaction numbers are only allowed on a replica set') ||
      msg.includes('does not support transactions');
    if (isTxnUnsupported) {
      return work(null);
    }
    throw err;
  } finally {
    if (session) {
      await session.endSession().catch(() => {});
    }
  }
}

async function deductStockForItems(items, orderNumber, user, session) {
  const deducted = [];
  try {
    for (const item of items) {
      const updated = await Material.findOneAndUpdate(
        {
          _id: item.material,
          isActive: true,
          stockQuantity: { $gte: item.quantity },
        },
        { $inc: { stockQuantity: -item.quantity } },
        { new: true, session: session || undefined }
      );

      if (!updated) {
        const existing = await Material.findById(item.material).session(session || null);
        if (!existing || !existing.isActive) {
          throw new AppError(`Material "${item.name}" is unavailable.`, 400);
        }
        throw new AppError(
          `Insufficient stock for "${existing.name}". Available: ${existing.stockQuantity} ${existing.unit}, Requested: ${item.quantity} ${existing.unit}.`,
          400
        );
      }

      const previousStock = updated.stockQuantity + item.quantity;
      deducted.push({ materialId: updated._id, quantity: item.quantity });

      await StockTransaction.create(
        [
          {
            material: updated._id,
            type: 'OUT',
            quantity: item.quantity,
            previousStock,
            newStock: updated.stockQuantity,
            referenceType: 'Order',
            referenceId: orderNumber,
            reason: `Stock deducted for order ${orderNumber}`,
            performedBy: user?._id || null,
          },
        ],
        { session: session || undefined }
      );
    }
  } catch (err) {
    // Manual compensation if running without MongoDB transaction support
    if (!session) {
      for (const entry of deducted) {
        await Material.findByIdAndUpdate(entry.materialId, {
          $inc: { stockQuantity: entry.quantity },
        }).catch(() => {});
      }
    }
    throw err;
  }
}

async function restoreStockForItems(items, orderNumber, user, session) {
  for (const item of items) {
    const updated = await Material.findByIdAndUpdate(
      item.material,
      { $inc: { stockQuantity: item.quantity } },
      { new: true, session: session || undefined }
    );
    if (updated) {
      const previousStock = updated.stockQuantity - item.quantity;
      await StockTransaction.create(
        [
          {
            material: updated._id,
            type: 'RETURN',
            quantity: item.quantity,
            previousStock,
            newStock: updated.stockQuantity,
            referenceType: 'Order',
            referenceId: orderNumber,
            reason: `Stock restored from cancelled order ${orderNumber}`,
            performedBy: user?._id || null,
          },
        ],
        { session: session || undefined }
      );
    }
  }
}

export async function createOrder({ customerId, items, shippingAddress, notes = '', status = 'Pending', user }) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('Order must include at least one material item.', 400);
  }

  const order = await runWithOptionalTransaction(async (session) => {
    const customer = await Customer.findById(customerId).session(session || null);
    if (!customer) {
      throw new AppError('Customer not found.', 404);
    }

    // Aggregate duplicate material lines cleanly
    const mergedQuantities = new Map();
    for (const raw of items) {
      const id = String(raw.materialId || raw.material);
      const qty = Number(raw.quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        throw new AppError('Item quantity must be a positive integer.', 400);
      }
      mergedQuantities.set(id, (mergedQuantities.get(id) || 0) + qty);
    }

    const materialIds = Array.from(mergedQuantities.keys());
    const materials = await Material.find({ _id: { $in: materialIds }, isActive: true }).session(
      session || null
    );
    if (materials.length !== materialIds.length) {
      throw new AppError('One or more selected materials were not found or are inactive.', 400);
    }

    const materialMap = new Map(materials.map((m) => [String(m._id), m]));
    const orderItems = [];
    let totalAmount = 0;

    for (const [id, quantity] of mergedQuantities.entries()) {
      const mat = materialMap.get(id);
      if (mat.stockQuantity < quantity) {
        throw new AppError(
          `Insufficient stock for "${mat.name}". Available: ${mat.stockQuantity} ${mat.unit}, Requested: ${quantity} ${mat.unit}.`,
          400
        );
      }
      const subtotal = Number((mat.unitPrice * quantity).toFixed(2));
      totalAmount += subtotal;
      orderItems.push({
        material: mat._id,
        name: mat.name,
        sku: mat.sku,
        unit: mat.unit,
        unitPrice: mat.unitPrice,
        quantity,
        subtotal,
      });
    }

    totalAmount = Number(totalAmount.toFixed(2));
    const orderNumber = generateOrderNumber();
    const shouldDeduct = DEDUCT_ON_STATUSES.has(status);

    if (shouldDeduct) {
      await deductStockForItems(orderItems, orderNumber, user, session);
    }

    const [createdOrder] = await Order.create(
      [
        {
          orderNumber,
          customer: customer._id,
          createdBy: user?._id || null,
          items: orderItems,
          totalAmount,
          status,
          stockDeducted: shouldDeduct,
          shippingAddress,
          notes,
          statusHistory: [
            {
              status,
              changedBy: user?._id || null,
              changedByUsername: user?.username || 'system',
              changedAt: new Date(),
              note: 'Order created',
            },
          ],
        },
      ],
      { session: session || undefined }
    );

    await Customer.findByIdAndUpdate(
      customer._id,
      {
        $inc: {
          totalOrders: 1,
          totalSpent: totalAmount,
        },
      },
      { session: session || undefined }
    );

    return createdOrder;
  });

  await logActivity({
    actor: user,
    action: 'ORDER_CREATED',
    entityType: 'Order',
    entityId: order._id,
    details: `Order ${order.orderNumber} created (${order.status}) — ৳${order.totalAmount}`,
  });

  return Order.findById(order._id).populate('customer', 'name companyName email phone address');
}

export async function updateOrderStatus({ orderId, newStatus, note = '', user }) {
  if (!ORDER_STATUSES.includes(newStatus)) {
    throw new AppError(`Invalid order status: ${newStatus}`, 400);
  }

  const updatedOrder = await runWithOptionalTransaction(async (session) => {
    const order = await Order.findById(orderId).session(session || null);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    if (order.status === 'Cancelled') {
      throw new AppError('Cancelled orders cannot be transitioned to another status.', 400);
    }
    if (order.status === 'Delivered' && newStatus !== 'Delivered') {
      throw new AppError('Delivered orders cannot be modified.', 400);
    }

    if (user.role === 'customer') {
      if (!user.customerId || String(order.customer) !== String(user.customerId)) {
        throw new AppError('You are not authorized to update this order.', 403);
      }
      if (newStatus !== 'Cancelled' || order.status !== 'Pending') {
        throw new AppError('Customers may only cancel their own Pending orders.', 403);
      }
    }

    if (order.status === newStatus) {
      return order;
    }

    // Deduct stock if transitioning into a confirmed/active fulfillment state and not yet deducted
    if (DEDUCT_ON_STATUSES.has(newStatus) && !order.stockDeducted) {
      await deductStockForItems(order.items, order.orderNumber, user, session);
      order.stockDeducted = true;
    }

    // Restore stock if cancelling an order whose stock was previously deducted
    if (newStatus === 'Cancelled') {
      if (order.stockDeducted) {
        await restoreStockForItems(order.items, order.orderNumber, user, session);
        order.stockDeducted = false;
      }
      await Customer.findByIdAndUpdate(
        order.customer,
        {
          $inc: {
            totalSpent: -order.totalAmount,
          },
        },
        { session: session || undefined }
      );
    }

    order.status = newStatus;
    order.statusHistory.push({
      status: newStatus,
      changedBy: user?._id || null,
      changedByUsername: user?.username || 'system',
      changedAt: new Date(),
      note: note || `Status changed to ${newStatus}`,
    });

    await order.save({ session: session || undefined });
    return order;
  });

  await logActivity({
    actor: user,
    action: 'ORDER_STATUS_UPDATED',
    entityType: 'Order',
    entityId: updatedOrder._id,
    details: `Order ${updatedOrder.orderNumber} status updated to ${newStatus}`,
  });

  return Order.findById(updatedOrder._id).populate('customer', 'name companyName email phone address');
}
