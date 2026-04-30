/**
 * MongoDB connection – Mongoose 8+ (no deprecated options)
 */
const mongoose = require('mongoose');
const logger   = require('./logger');

let isConnected = false;

const connectDB = async () => {
  if (isConnected) return;

  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/flowforge';
    const conn = await mongoose.connect(uri);

    isConnected = true;
    logger.info(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    logger.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  logger.warn('⚠️  MongoDB disconnected – will retry on next request');
});

mongoose.connection.on('error', (err) => {
  logger.error(`MongoDB runtime error: ${err.message}`);
});

mongoose.connection.on('reconnected', () => {
  isConnected = true;
  logger.info('✅ MongoDB reconnected');
});

module.exports = connectDB;
