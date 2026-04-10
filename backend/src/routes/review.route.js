const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Thêm đánh giá mới (Cần đăng nhập)
router.post('/', authMiddleware, reviewController.addReview);

module.exports = router;
