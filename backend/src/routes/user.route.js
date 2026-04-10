const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// GET /api/users/profile
router.get('/profile', authMiddleware, userController.getUserProfile);

module.exports = router;
