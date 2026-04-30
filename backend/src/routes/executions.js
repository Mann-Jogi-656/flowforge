/**
 * Execution Routes
 */
const express   = require('express');
const router    = express.Router();
const Execution = require('../models/Execution');
const { authenticate }    = require('../middleware/auth');
const { asyncHandler }    = require('../middleware/errorHandler');

router.use(authenticate);

// GET /api/executions
router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const query = { owner: req.user._id };
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [executions, total] = await Promise.all([
    Execution.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('workflow', 'name')
      .lean(),
    Execution.countDocuments(query),
  ]);

  res.json({ success: true, executions, pagination: { total, page: Number(page), limit: Number(limit) } });
}));

// GET /api/executions/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const execution = await Execution
    .findOne({ _id: req.params.id, owner: req.user._id })
    .populate('workflow', 'name nodes edges')
    .lean();

  if (!execution) return res.status(404).json({ success: false, message: 'Execution not found' });
  res.json({ success: true, execution });
}));

// DELETE /api/executions/:id
router.delete('/:id', asyncHandler(async (req, res) => {
  const execution = await Execution.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!execution) return res.status(404).json({ success: false, message: 'Execution not found' });
  res.json({ success: true, message: 'Execution deleted' });
}));

module.exports = router;
