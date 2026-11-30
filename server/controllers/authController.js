import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { logActivity } from '../utils/activityLogger.js';

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username: username.toLowerCase().trim() })
    .select('+passwordHash')
    .populate('customerId', 'name companyName email phone address');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid username or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('This account is currently disabled.', 403);
  }

  const token = signToken(user);

  await logActivity({
    actor: user,
    action: 'USER_LOGIN',
    entityType: 'User',
    entityId: user._id,
    details: `${user.username} (${user.role}) logged in`,
  });

  return sendSuccess(res, {
    message: 'Login successful',
    data: {
      token,
      user: user.toJSON(),
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate(
    'customerId',
    'name companyName email phone address'
  );
  return sendSuccess(res, {
    data: { user },
  });
});

export const logout = asyncHandler(async (req, res) => {
  await logActivity({
    actor: req.user,
    action: 'USER_LOGOUT',
    entityType: 'User',
    entityId: req.user._id,
    details: `${req.user.username} logged out`,
  });
  return sendSuccess(res, { message: 'Logged out successfully' });
});

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  return sendSuccess(res, { data: users });
});
