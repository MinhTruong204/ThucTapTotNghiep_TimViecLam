const express = require('express');
const router = express.Router();
const jobController = require('../controllers/job.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Khách hàng tạo công việc (Yêu cầu đăng nhập)
router.post('/', authMiddleware, jobController.createJob);

// Lấy lịch sử công việc (Nên đặt trước các route có chứa :id để tránh lỗi nhận dạng nhầm :id = history)
router.get('/history', authMiddleware, jobController.getHistory);

// Gán người giúp việc vào công việc
router.post('/:id/assign', authMiddleware, jobController.assignHelper);

// Bắt đầu công việc
router.put('/:id/start', authMiddleware, jobController.startJob);

// Hoàn thành công việc
router.post('/:id/complete', authMiddleware, jobController.completeJob);

module.exports = router;
