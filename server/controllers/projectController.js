import Project from '../models/Project.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildPaginationMeta, sendSuccess } from '../utils/apiResponse.js';
import { logActivity } from '../utils/activityLogger.js';

export const getProjects = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const status = req.query.status;
  const category = req.query.category;
  const featured = req.query.featured;
  const search = (req.query.search || '').trim();

  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (category && category !== 'all') filter.category = category;
  if (featured === 'true') filter.isFeatured = true;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } },
    ];
  }

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .populate('requiredMaterials.material', 'name sku unit unitPrice')
      .sort({ startDate: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Project.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: projects,
    meta: buildPaginationMeta({ page, limit, total }),
  });
});

export const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('requiredMaterials.material', 'name sku unit unitPrice stockQuantity')
    .lean();

  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  return sendSuccess(res, { data: project });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create(req.body);

  await logActivity({
    actor: req.user,
    action: 'PROJECT_CREATED',
    entityType: 'Project',
    entityId: project._id,
    details: `Created project ${project.title} (${project.code})`,
  });

  const populated = await Project.findById(project._id).populate(
    'requiredMaterials.material',
    'name sku unit unitPrice'
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Project created successfully',
    data: populated,
  });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('requiredMaterials.material', 'name sku unit unitPrice');

  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  await logActivity({
    actor: req.user,
    action: 'PROJECT_UPDATED',
    entityType: 'Project',
    entityId: project._id,
    details: `Updated project ${project.title} (${project.progress}% — ${project.status})`,
  });

  return sendSuccess(res, {
    message: 'Project updated successfully',
    data: project,
  });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  await logActivity({
    actor: req.user,
    action: 'PROJECT_DELETED',
    entityType: 'Project',
    entityId: project._id,
    details: `Deleted project ${project.title} (${project.code})`,
  });

  return sendSuccess(res, { message: 'Project deleted successfully' });
});
