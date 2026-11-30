import Material from '../models/Material.js';
import StockTransaction from '../models/StockTransaction.js';
import { AppError } from '../utils/AppError.js';
import { logActivity } from '../utils/activityLogger.js';

export async function adjustMaterialStock({ materialId, type, quantity, reason = '', user }) {
  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    throw new AppError('Quantity must be a positive number.', 400);
  }

  const material = await Material.findById(materialId);
  if (!material) {
    throw new AppError('Material not found.', 404);
  }

  const previousStock = material.stockQuantity;
  let newStock = previousStock;

  if (type === 'IN' || type === 'RETURN') {
    newStock = previousStock + qty;
  } else if (type === 'OUT') {
    if (previousStock < qty) {
      throw new AppError(
        `Cannot deduct ${qty} ${material.unit}. Current stock is ${previousStock} ${material.unit}.`,
        400
      );
    }
    newStock = previousStock - qty;
  } else if (type === 'ADJUSTMENT') {
    newStock = qty;
  } else {
    throw new AppError('Invalid stock transaction type.', 400);
  }

  if (newStock < 0) {
    throw new AppError('Stock quantity cannot be negative.', 400);
  }

  material.stockQuantity = newStock;
  await material.save();

  const tx = await StockTransaction.create({
    material: material._id,
    type,
    quantity: qty,
    previousStock,
    newStock,
    referenceType: 'Manual',
    reason: reason || `Manual ${type} adjustment`,
    performedBy: user?._id || null,
  });

  await logActivity({
    actor: user,
    action: 'STOCK_ADJUSTED',
    entityType: 'Material',
    entityId: material._id,
    details: `${material.name} (${material.sku}): ${previousStock} -> ${newStock} ${material.unit} (${type})`,
  });

  return { material, transaction: tx };
}
