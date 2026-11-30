import ContactMessage from '../models/ContactMessage.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, phone = '', subject, message } = req.body;
  const created = await ContactMessage.create({ name, email, phone, subject, message });
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Your inquiry has been received. Our engineering team will respond shortly.',
    data: created,
  });
});

export const getContactMessages = asyncHandler(async (req, res) => {
  const status = req.query.status;
  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }
  const messages = await ContactMessage.find(filter).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, { data: messages });
});

export const updateContactMessageStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['New', 'Read', 'Replied'].includes(status)) {
    throw new AppError('Invalid status value.', 400);
  }
  const updated = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );
  if (!updated) throw new AppError('Message not found.', 404);
  return sendSuccess(res, { message: 'Message status updated', data: updated });
});
