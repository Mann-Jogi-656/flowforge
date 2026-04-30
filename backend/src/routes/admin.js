/**
 * Admin Routes – protected by authenticate + requireAdmin
 */
const express  = require('express');
const router   = express.Router();
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');
const jwt      = require('jsonwebtoken');
const User     = require('../models/User');

const { authenticate, requireAdmin }  = require('../middleware/auth');
const { asyncHandler }                = require('../middleware/errorHandler');
const {
  getStats, getUsers, updateUser, deleteUser,
  getAllWorkflows, uploadFile, getUploads, deleteUpload,
} = require('../controllers/adminController');

// Ensure uploads dir exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename:    (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10_485_760 },
  fileFilter: (_req, file, cb) => {
    const allowedExts  = /\.(jpeg|jpg|png|gif|webp|svg|mp4|mov|pdf)$/i;
    const allowedMimes = /^(image|video|application\/pdf)/;
    if (allowedExts.test(file.originalname) || allowedMimes.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'));
    }
  },
});

// All admin routes require authentication + admin role
router.use(authenticate, requireAdmin);

router.get('/stats',                            getStats);
router.get('/users',                            getUsers);
router.put('/users/:id',                        updateUser);
router.delete('/users/:id',                     deleteUser);
router.get('/workflows',                        getAllWorkflows);
router.post('/upload',  upload.single('file'),  uploadFile);
router.get('/uploads',                          getUploads);
router.delete('/uploads/:filename',             deleteUpload);

// POST /api/admin/impersonate/:userId
// Admin logs in as another user (returns short-lived JWT for that user)
router.post('/impersonate/:userId', asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.userId).lean();
  if (!target) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const token = jwt.sign(
    { id: target._id, impersonatedBy: req.user._id },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({ success: true, token, user: target });
}));

module.exports = router;
