const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const { getTemplates, getTemplate, useTemplate, createTemplate, updateTemplate, deleteTemplate } = require('../controllers/templateController');

// Public (authenticated users)
router.get('/', authenticate, getTemplates);
router.get('/:id', authenticate, getTemplate);
router.post('/:id/use', authenticate, useTemplate);

// Admin only
router.post('/', authenticate, requireAdmin, createTemplate);
router.put('/:id', authenticate, requireAdmin, updateTemplate);
router.delete('/:id', authenticate, requireAdmin, deleteTemplate);

module.exports = router;
