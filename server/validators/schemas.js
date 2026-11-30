import { body, param } from 'express-validator';
import { ORDER_STATUSES } from '../models/Order.js';

export const loginValidator = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const materialValidator = [
  body('sku').trim().notEmpty().withMessage('SKU is required'),
  body('name').trim().notEmpty().withMessage('Material name is required'),
  body('category').isMongoId().withMessage('Valid category ID is required'),
  body('supplier').isMongoId().withMessage('Valid supplier ID is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('unit').trim().notEmpty().withMessage('Unit is required'),
  body('unitPrice').isFloat({ min: 0 }).withMessage('Unit price must be 0 or greater'),
  body('stockQuantity').isInt({ min: 0 }).withMessage('Stock quantity must be a non-negative integer'),
  body('minStockThreshold')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Minimum threshold must be a non-negative integer'),
];

export const stockAdjustValidator = [
  param('id').isMongoId().withMessage('Valid material ID is required'),
  body('type').isIn(['IN', 'OUT', 'ADJUSTMENT', 'RETURN']).withMessage('Invalid adjustment type'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
  body('reason').optional().trim().isLength({ max: 300 }),
];

export const categoryValidator = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('description').optional().trim(),
];

export const supplierValidator = [
  body('companyName').trim().notEmpty().withMessage('Company name is required'),
  body('contactPerson').trim().notEmpty().withMessage('Contact person is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('status').optional().isIn(['Active', 'Inactive']),
];

export const customerValidator = [
  body('name').trim().notEmpty().withMessage('Customer name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
];

export const createOrderValidator = [
  body('customerId').optional().isMongoId().withMessage('Valid customer ID is required'),
  body('shippingAddress').trim().notEmpty().withMessage('Shipping address is required'),
  body('items').isArray({ min: 1 }).withMessage('Order must contain at least one item'),
  body('items.*.materialId').optional().isMongoId().withMessage('Invalid material ID'),
  body('items.*.material').optional().isMongoId().withMessage('Invalid material ID'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
];

export const orderStatusValidator = [
  param('id').isMongoId().withMessage('Valid order ID is required'),
  body('status').isIn(ORDER_STATUSES).withMessage('Invalid order status'),
];

export const projectValidator = [
  body('code').trim().notEmpty().withMessage('Project code is required'),
  body('title').trim().notEmpty().withMessage('Project title is required'),
  body('category')
    .isIn([
      'Infrastructure Development',
      'Building Construction',
      'Road & Highway',
      'Bridge & Flyover',
      'Industrial Facility',
    ])
    .withMessage('Invalid project category'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('expectedCompletionDate').isISO8601().withMessage('Valid completion date is required'),
  body('budget').isFloat({ min: 0 }).withMessage('Budget must be 0 or greater'),
  body('projectManager').trim().notEmpty().withMessage('Project manager is required'),
  body('progress').optional().isInt({ min: 0, max: 100 }).withMessage('Progress must be 0–100'),
  body('status').optional().isIn(['Planned', 'Ongoing', 'On Hold', 'Completed']),
];

export const contactMessageValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
];
