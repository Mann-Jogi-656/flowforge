/**
 * Template Model
 * Pre-built workflow templates available to all users
 */

const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  category: {
    type: String,
    enum: ['lead', 'email', 'crm', 'ecommerce', 'notification', 'data', 'custom'],
    default: 'custom',
  },
  icon: { type: String, default: '⚡' },
  color: { type: String, default: '#6366f1' },
  nodes: { type: mongoose.Schema.Types.Mixed, default: [] },
  edges: { type: mongoose.Schema.Types.Mixed, default: [] },
  tags: [{ type: String }],
  usageCount: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Template', templateSchema);
