/**
 * Workflow Model
 * Stores nodes, edges, webhook token, execution stats
 */
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const nodeSchema = new mongoose.Schema({
  id:       { type: String, required: true },
  type:     { type: String, required: true },
  label:    { type: String, required: true },
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
  },
  data: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { _id: false });

const edgeSchema = new mongoose.Schema({
  id:           { type: String, required: true },
  source:       { type: String, required: true },
  target:       { type: String, required: true },
  sourceHandle: { type: String, default: null },
  targetHandle: { type: String, default: null },
}, { _id: false });

const workflowSchema = new mongoose.Schema({
  name: {
    type:      String,
    required:  [true, 'Workflow name is required'],
    trim:      true,
    maxlength: 200,
  },
  description:    { type: String, trim: true, default: '' },
  owner:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  nodes:          [nodeSchema],
  edges:          [edgeSchema],
  isActive:       { type: Boolean, default: false },
  webhookToken:   { type: String, default: null },
  tags:           [{ type: String, trim: true }],
  executionCount: { type: Number, default: 0 },
  lastExecutedAt: { type: Date, default: null },
}, { timestamps: true });

// Auto-generate webhook token when a webhookTrigger node is present
workflowSchema.pre('save', function (next) {
  const hasWebhook = this.nodes.some((n) => n.type === 'webhookTrigger');
  if (hasWebhook && !this.webhookToken) {
    this.webhookToken = uuidv4();
  }
  next();
});

// Compound index for owner queries; sparse unique for webhook token
workflowSchema.index({ owner: 1, createdAt: -1 });
workflowSchema.index({ webhookToken: 1 }, { sparse: true, unique: true });

module.exports = mongoose.model('Workflow', workflowSchema);
