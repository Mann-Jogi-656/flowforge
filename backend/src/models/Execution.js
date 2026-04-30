/**
 * Execution Model
 * Tracks workflow execution history and logs
 */

const mongoose = require('mongoose');

const logEntrySchema = new mongoose.Schema({
  nodeId: { type: String },
  nodeName: { type: String },
  nodeType: { type: String },
  status: { type: String, enum: ['running', 'success', 'error', 'skipped'] },
  input: { type: mongoose.Schema.Types.Mixed },
  output: { type: mongoose.Schema.Types.Mixed },
  error: { type: String },
  duration: { type: Number }, // milliseconds
  timestamp: { type: Date, default: Date.now },
}, { _id: false });

const executionSchema = new mongoose.Schema({
  workflow: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workflow',
    required: true,
  },
  workflowName: { type: String },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['running', 'success', 'error', 'cancelled'],
    default: 'running',
  },
  trigger: {
    type: String,
    enum: ['webhook', 'timer', 'manual', 'api'],
    default: 'manual',
  },
  triggerData: { type: mongoose.Schema.Types.Mixed },
  logs: [logEntrySchema],
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  duration: { type: Number }, // total milliseconds
  error: { type: String },
}, {
  timestamps: true,
});

executionSchema.index({ workflow: 1, createdAt: -1 });
executionSchema.index({ owner: 1, createdAt: -1 });
executionSchema.index({ status: 1 });

module.exports = mongoose.model('Execution', executionSchema);
