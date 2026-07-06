const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();

const {
  registerUser,
  loginUser,
  refreshToken,
  logoutUser,
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controllers/userController');

const { protect, authorize } = require('../middlewares/authMiddleware');
const {
  validate,
  registerRules,
  loginRules,
  updateProfileRules,
  changePasswordRules,
} = require('../middlewares/validators');

// Slows down brute-force attempts on auth endpoints specifically
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { success: false, message: 'Too many attempts, please try again later' },
});

// --- Public routes ---
router.post('/register', authLimiter, registerRules, validate, registerUser);
router.post('/login', authLimiter, loginRules, validate, loginUser);
router.post('/refresh', refreshToken);

// --- Private routes (any logged-in user) ---
router.post('/logout', protect, logoutUser);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfileRules, validate, updateProfile);
router.put('/change-password', protect, changePasswordRules, validate, changePassword);
router.delete('/account', protect, deleteAccount);

// --- Admin-only routes ---
router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/:id', protect, authorize('admin'), getUserById);
router.put('/:id', protect, authorize('admin'), updateUser);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
