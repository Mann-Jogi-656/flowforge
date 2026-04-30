/**
 * Workflow Controller – CRUD + execute + import/export
 */
const Workflow        = require('../models/Workflow');
const Execution       = require('../models/Execution');
const { asyncHandler } = require('../middleware/errorHandler');
const executionEngine  = require('../services/executionEngine');
const { v4: uuidv4 }  = require('uuid');

// GET /api/workflows
const getWorkflows = asyncHandler(async (req, res) => {
  const { search, tag, page = 1, limit = 20 } = req.query;
  const query = { owner: req.user._id };

  if (search) {
    query.$or = [
      { name:        { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }
  if (tag) query.tags = tag;

  const skip = (Number(page) - 1) * Number(limit);
  const [workflows, total] = await Promise.all([
    Workflow.find(query).sort({ updatedAt: -1 }).skip(skip).limit(Number(limit)).lean(),
    Workflow.countDocuments(query),
  ]);

  res.json({
    success: true,
    workflows,
    pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
  });
});

// POST /api/workflows
const createWorkflow = asyncHandler(async (req, res) => {
  const { name, description, nodes = [], edges = [], tags = [] } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Workflow name is required' });

  const workflow = await Workflow.create({ name, description, nodes, edges, tags, owner: req.user._id });
  res.status(201).json({ success: true, workflow });
});

// GET /api/workflows/:id
const getWorkflow = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findOne({ _id: req.params.id, owner: req.user._id }).lean();
  if (!workflow) return res.status(404).json({ success: false, message: 'Workflow not found' });
  res.json({ success: true, workflow });
});

// PUT /api/workflows/:id
const updateWorkflow = asyncHandler(async (req, res) => {
  const { name, description, nodes, edges, tags, isActive } = req.body;

  const workflow = await Workflow.findOne({ _id: req.params.id, owner: req.user._id });
  if (!workflow) return res.status(404).json({ success: false, message: 'Workflow not found' });

  if (name        !== undefined) workflow.name        = name;
  if (description !== undefined) workflow.description = description;
  if (nodes       !== undefined) workflow.nodes       = nodes;
  if (edges       !== undefined) workflow.edges       = edges;
  if (tags        !== undefined) workflow.tags        = tags;
  if (isActive    !== undefined) workflow.isActive    = isActive;

  // Re-generate webhook token if nodes now include a webhookTrigger
  const hasWebhook = (workflow.nodes || []).some((n) => n.type === 'webhookTrigger');
  if (hasWebhook && !workflow.webhookToken) {
    workflow.webhookToken = uuidv4();
  }

  await workflow.save();
  res.json({ success: true, workflow });
});

// DELETE /api/workflows/:id
const deleteWorkflow = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!workflow) return res.status(404).json({ success: false, message: 'Workflow not found' });

  // Clean up executions
  await Execution.deleteMany({ workflow: req.params.id });

  res.json({ success: true, message: 'Workflow deleted' });
});

// POST /api/workflows/:id/execute
const executeWorkflow = asyncHandler(async (req, res) => {
  const workflow = await Workflow.findOne({ _id: req.params.id, owner: req.user._id }).lean();
  if (!workflow) return res.status(404).json({ success: false, message: 'Workflow not found' });

  const execution = await executionEngine.run(workflow, 'manual', req.body || {}, req.user._id);
  res.json({ success: true, execution });
});

// GET /api/workflows/:id/executions
const getExecutions = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const [executions, total] = await Promise.all([
    Execution.find({ workflow: req.params.id, owner: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Execution.countDocuments({ workflow: req.params.id, owner: req.user._id }),
  ]);

  res.json({ success: true, executions, pagination: { total, page: Number(page), limit: Number(limit) } });
});

// POST /api/workflows/:id/duplicate
const duplicateWorkflow = asyncHandler(async (req, res) => {
  const source = await Workflow.findOne({ _id: req.params.id, owner: req.user._id }).lean();
  if (!source) return res.status(404).json({ success: false, message: 'Workflow not found' });

  const copy = await Workflow.create({
    name:        `${source.name} (Copy)`,
    description: source.description,
    nodes:       source.nodes,
    edges:       source.edges,
    tags:        source.tags,
    owner:       req.user._id,
  });

  res.status(201).json({ success: true, workflow: copy });
});

// POST /api/workflows/import
const importWorkflow = asyncHandler(async (req, res) => {
  const { data } = req.body;
  if (!data) return res.status(400).json({ success: false, message: 'No workflow data provided' });

  const workflow = await Workflow.create({
    name:        data.name        || 'Imported Workflow',
    description: data.description || '',
    nodes:       data.nodes       || [],
    edges:       data.edges       || [],
    tags:        data.tags        || [],
    owner:       req.user._id,
  });

  res.status(201).json({ success: true, workflow });
});

module.exports = {
  getWorkflows, createWorkflow, getWorkflow, updateWorkflow,
  deleteWorkflow, executeWorkflow, getExecutions, duplicateWorkflow, importWorkflow,
};
