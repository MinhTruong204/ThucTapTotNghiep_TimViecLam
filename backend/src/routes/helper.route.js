const express = require('express');
const router = express.Router();
const helperController = require('../controllers/helper.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// ====== PUBLIC / USER ======

// Tìm kiếm người giúp việc (hỗ trợ filter: dich_vu, chi_san_sang, sap_xep_diem, khu_vuc)
// GET /api/helpers?dich_vu=nau_an&khu_vuc=quan1&chi_san_sang=true&sap_xep_diem=desc
router.get('/', helperController.searchHelpers);

// Người giúp việc tự cập nhật hồ sơ của mình
// PUT /api/helpers/profile
router.put('/profile', authMiddleware, helperController.updateProfile);

// ====== ADMIN ======

// Admin: Xem toàn bộ danh sách người giúp việc (có thể lọc theo trang_thai_tai_khoan)
// GET /api/helpers/admin?trang_thai_tai_khoan=bi_khoa
router.get('/admin', authMiddleware, helperController.listHelpersForAdmin);

// Admin: Xem chi tiết một người giúp việc theo nguoi_giup_viec_id
// GET /api/helpers/admin/:id
router.get('/admin/:id', authMiddleware, helperController.getHelperDetailForAdmin);

// Admin: Chỉnh sửa thông tin người giúp việc
// PUT /api/helpers/admin/:id
router.put('/admin/:id', authMiddleware, helperController.editHelperByAdmin);

// Admin: Khóa hoặc mở khóa tài khoản (toggle)
// PATCH /api/helpers/admin/:id/toggle-lock
router.patch('/admin/:id/toggle-lock', authMiddleware, helperController.lockUnlockHelper);

// Admin: Xem lịch sử công việc của một người giúp việc
// GET /api/helpers/admin/:id/jobs
router.get('/admin/:id/jobs', authMiddleware, helperController.helperJobHistory);

// Chi tiet nguoi giup viec cho trang cong khai
// GET /api/helpers/:id
router.get('/:id', helperController.getHelperPublicDetail);

module.exports = router;
