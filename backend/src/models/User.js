/**
 * User Model - Enhanced with SaaS subscription fields
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar: { type: String, default: null },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: null },
  plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
  planExpiresAt: { type: Date, default: null },
  usage: {
    workflowCount: { type: Number, default: 0 },
    executionCount: { type: Number, default: 0 },
    monthlyExecutions: { type: Number, default: 0 },
    lastResetAt: { type: Date, default: Date.now },
  },
  onboarded: { type: Boolean, default: false },
  settings: {
    theme: { type: String, enum: ['light', 'dark'], default: 'dark' },
    notifications: { type: Boolean, default: true },
  },
}, { timestamps: true });

userSchema.methods.getPlanLimits = function () {
  const limits = {
    free: { maxWorkflows: 3, maxExecutionsPerMonth: 100 },
    pro: { maxWorkflows: 50, maxExecutionsPerMonth: 10000 },
    enterprise: { maxWorkflows: 999, maxExecutionsPerMonth: 999999 },
  };
  return limits[this.plan] || limits.free;
};

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (pw) {
  return bcrypt.compare(pw, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
