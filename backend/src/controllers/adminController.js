/**
 * Admin Controller – user management, stats, file uploads
 */
const User      = require('../models/User');
const Workflow  = require('../models/Workflow');
const Execution = require('../models/Execution');
const { asyncHandler } = require('../middleware/errorHandler');
const path = require('path');
const fs   = require('fs');

// GET /api/admin/stats
const getStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalWorkflows, totalExecutions, recentExecutions, execStats] =
    await Promise.all([
      User.countDocuments(),
      Workflow.countDocuments(),
      Execution.countDocuments(),
      Execution.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('owner',    'name email')
        .populate('workflow', 'name')
        .lean(),
      Execution.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

  const executionsByStatus = execStats.reduce(
    (acc, s) => ({ ...acc, [s._id]: s.count }),
    {}
  );

  res.json({
    success: true,
    stats: { totalUsers, totalWorkflows, totalExecutions, executionsByStatus, recentExecutions },
  });
});

// GET /api/admin/users
const getUsers = asyncHandler(async (req, res) => {
  const { search, role, page = 1, limit = 50 } = req.query;
  const query = {};

  if (search) {
    query.$or = [
      { name:  { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (role) query.role = role;

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
    User.countDocuments(query),
  ]);

  res.json({ success: true, users, pagination: { total, page: Number(page), limit: Number(limit) } });
});

// PUT /api/admin/users/:id
const updateUser = asyncHandler(async (req, res) => {
  const { role, isActive, plan } = req.body;
  const updates = {};
  if (role      !== undefined) updates.role     = role;
  if (isActive  !== undefined) updates.isActive  = isActive;
  if (plan      !== undefined) updates.plan      = plan;

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).lean();
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  res.json({ success: true, user });
});

// DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === String(req.user._id)) {
    return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
  }

  await Promise.all([
    User.findByIdAndDelete(req.params.id),
    Workflow.deleteMany({ owner: req.params.id }),
    Execution.deleteMany({ owner: req.params.id }),
  ]);

  res.json({ success: true, message: 'User and all associated data deleted' });
});

// GET /api/admin/workflows
const getAllWorkflows = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const [workflows, total] = await Promise.all([
    Workflow.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('owner', 'name email')
      .lean(),
    Workflow.countDocuments(),
  ]);

  res.json({ success: true, workflows, pagination: { total } });
});

// POST /api/admin/upload
const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  const base = process.env.WEBHOOK_BASE_URL || 'http://localhost:5000';
  const url  = `${base}/uploads/${req.file.filename}`;

  res.json({
    success: true,
    file: {
      filename:     req.file.filename,
      originalName: req.file.originalname,
      size:         req.file.size,
      mimetype:     req.file.mimetype,
      url,
    },
  });
});

// GET /api/admin/uploads
const getUploads = asyncHandler(async (req, res) => {
  const uploadPath = path.join(__dirname, '../../uploads');
  if (!fs.existsSync(uploadPath)) return res.json({ success: true, files: [] });

  const base  = process.env.WEBHOOK_BASE_URL || 'http://localhost:5000';
  const files = fs.readdirSync(uploadPath)
    .filter((f) => f !== '.gitkeep')
    .map((filename) => {
      const stat = fs.statSync(path.join(uploadPath, filename));
      return { filename, size: stat.size, url: `${base}/uploads/${filename}`, createdAt: stat.birthtime };
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ success: true, files });
});

// DELETE /api/admin/uploads/:filename
const deleteUpload = asyncHandler(async (req, res) => {
  // Prevent path traversal
  const filename = path.basename(req.params.filename);
  const filePath = path.join(__dirname, '../../uploads', filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'File not found' });
  }

  fs.unlinkSync(filePath);
  res.json({ success: true, message: 'File deleted' });
});

module.exports = { getStats, getUsers, updateUser, deleteUser, getAllWorkflows, uploadFile, getUploads, deleteUpload };
