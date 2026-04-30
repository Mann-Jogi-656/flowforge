/**
 * Auth Routes
 */
const express = require('express');
const router  = express.Router();

const { authenticate }                             = require('../middleware/auth');
const { register, login, getMe, updateProfile, changePassword } =
  require('../controllers/authController');

router.post('/register',         register);
router.post('/login',            login);
router.get('/me',    authenticate, getMe);
router.put('/profile', authenticate, updateProfile);
router.put('/change-password', authenticate, changePassword);

module.exports = router;
