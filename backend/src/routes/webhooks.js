/**
 * Webhook Routes – public, no auth required
 */
const express  = require('express');
const router   = express.Router();
const Workflow = require('../models/Workflow');
const executionEngine = require('../services/executionEngine');
const { asyncHandler }  = require('../middleware/errorHandler');
const logger = require('../utils/logger');

// POST /api/webhook/:token  – trigger a workflow
router.post('/:token', asyncHandler(async (req, res) => {
  const { token } = req.params;

  const workflow = await Workflow.findOne({ webhookToken: token }).lean();
  if (!workflow) {
    return res.status(404).json({ success: false, message: 'Webhook not found' });
  }
  if (!workflow.isActive) {
    return res.status(400).json({ success: false, message: 'Workflow is inactive' });
  }

  // Respond immediately (202 Accepted), execute async
  res.status(202).json({
    success: true,
    message: 'Webhook received – workflow execution started',
    workflowId: workflow._id,
  });

  const triggerData = {
    headers:    req.headers,
    body:       req.body,
    query:      req.query,
    ip:         req.ip,
    receivedAt: new Date().toISOString(),
  };

  // Fire-and-forget
  executionEngine.run(workflow, 'webhook', triggerData, workflow.owner)
    .catch((err) => logger.error(`Webhook execution error [${token}]: ${err.message}`));
}));

// GET /api/webhook/:token  – info / test endpoint
router.get('/:token', asyncHandler(async (req, res) => {
  const workflow = await Workflow.findOne({ webhookToken: req.params.token }).lean();
  if (!workflow) {
    return res.status(404).json({ success: false, message: 'Webhook not found' });
  }
  res.json({
    success: true,
    webhook: {
      workflowId:   workflow._id,
      workflowName: workflow.name,
      isActive:     workflow.isActive,
      method:       'POST',
      url:          `${process.env.WEBHOOK_BASE_URL || 'http://localhost:5000'}/api/webhook/${req.params.token}`,
    },
  });
}));

module.exports = router;
