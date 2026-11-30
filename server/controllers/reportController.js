import ActivityLog from '../models/ActivityLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { getDashboardStats, generateReports } from '../services/reportService.js';

export const getDashboardHandler = asyncHandler(async (req, res) => {
  const stats = await getDashboardStats(req.user);
  return sendSuccess(res, { data: stats });
});

export const getReportsHandler = asyncHandler(async (req, res) => {
  const { type = 'sales', startDate, endDate } = req.query;
  const report = await generateReports({ type, startDate, endDate });
  return sendSuccess(res, { data: report });
});

export const getActivityLogsHandler = asyncHandler(async (_req, res) => {
  const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(50).lean();
  return sendSuccess(res, { data: logs });
});
