const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate, isAdmin } = require('../middleware/authMiddleware');

// Публичные маршруты
router.post('/register', authController.register);
router.post('/login', authController.login);

// Защищенные маршруты
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, authController.updateProfile);
router.put('/progress', authenticate, authController.updateProgress);

// Админские маршруты
router.get('/users', authenticate, isAdmin, authController.getAllUsers);

module.exports = router;