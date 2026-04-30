/**
 * FlowForge Backend – Entry Point
 * Express + Socket.io + MongoDB
 */
require('dotenv').config();

const express  = require('express');
const http     = require('http');
const cors     = require('cors');
const helmet   = require('helmet');
const morgan   = require('morgan');
const path     = require('path');
const { Server } = require('socket.io');

const connectDB            = require('./utils/db');
const logger               = require('./utils/logger');
const { errorHandler }     = require('./middleware/errorHandler');
const { setupScheduler }   = require('./services/schedulerService');
const { seedTemplates }    = require('./controllers/templateController');

// ── Routes ──────────────────────────────────────────────────
const authRoutes      = require('./routes/auth');
const workflowRoutes  = require('./routes/workflows');
const webhookRoutes   = require('./routes/webhooks');
const adminRoutes     = require('./routes/admin');
const executionRoutes = require('./routes/executions');
const templateRoutes  = require('./routes/templates');

// ── App & Server ────────────────────────────────────────────
const app    = express();
const server = http.createServer(app);

// ── Socket.io ───────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:3000',
  'http://localhost:5173',
];

const io = new Server(server, {
  cors: {
    origin: (origin, cb) => {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(null, true); // permissive in dev; tighten in production
    },
    methods: ['GET', 'POST'],
    credentials: true,
  },
});
global.io = io;

// ── Database ─────────────────────────────────────────────────
connectDB().then(async () => {
  try {
    await seedTemplates();
  } catch (e) {
    logger.warn('Template seed skipped: ' + e.message);
  }
});

// ── Middleware ───────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy:  { policy: 'cross-origin' },
  crossOriginEmbedderPolicy:  false,
}));

// CORS – allow frontend origins
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    // In production, restrict: cb(new Error('CORS not allowed'))
    cb(null, true);
  },
  credentials: true,
}));

// Request logging (skip in test)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined', {
    stream: { write: (msg) => logger.info(msg.trim()) },
    skip: (req) => req.url === '/api/health',
  }));
}

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file serving for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ── API Routes ───────────────────────────────────────────────
app.use('/api/auth',       authRoutes);
app.use('/api/workflows',  workflowRoutes);
app.use('/api/webhook',    webhookRoutes);
app.use('/api/admin',      adminRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/templates',  templateRoutes);

// Health check (used by Render/Railway uptime checks)
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
    version: '2.0.0',
  });
});

// 404 for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});

// ── Socket.io Events ─────────────────────────────────────────
io.on('connection', (socket) => {
  logger.info(`Socket connected: ${socket.id}`);

  socket.on('join:execution', (executionId) => {
    socket.join(`execution:${executionId}`);
  });

  socket.on('join:workflow', (workflowId) => {
    socket.join(`workflow:${workflowId}`);
  });

  socket.on('disconnect', (reason) => {
    logger.info(`Socket disconnected: ${socket.id} (${reason})`);
  });
});

// ── Global Error Handler ──────────────────────────────────────
app.use(errorHandler);

// ── Scheduler (timer triggers) ────────────────────────────────
setupScheduler();

// ── Start Server ──────────────────────────────────────────────
const PORT = parseInt(process.env.PORT) || 5000;
server.listen(PORT, '0.0.0.0', () => {
  logger.info(`🚀 FlowForge API running on port ${PORT}`);
  logger.info(`   Environment : ${process.env.NODE_ENV || 'development'}`);
  logger.info(`   CORS origin : ${allowedOrigins.join(', ')}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received – shutting down gracefully');
  server.close(() => process.exit(0));
});

module.exports = { app, server };
