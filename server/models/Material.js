import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Material name is required'],
      trim: true,
      maxlength: 160,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MaterialCategory',
      required: [true, 'Category is required'],
      index: true,
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: [true, 'Supplier is required'],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      trim: true,
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    stockQuantity: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock quantity cannot be negative'],
      default: 0,
    },
    minStockThreshold: {
      type: Number,
      required: true,
      min: [0, 'Minimum stock threshold cannot be negative'],
      default: 20,
    },
    specifications: {
      type: Map,
      of: String,
      default: {},
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '/images/materials/default-material.svg',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

materialSchema.index({ name: 'text', description: 'text', sku: 'text' });
materialSchema.index({ unitPrice: 1, stockQuantity: 1 });

export default mongoose.model('Material', materialSchema);
