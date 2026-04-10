const helperModel = require('../models/helper.model');

// ==================== USER / PUBLIC ====================

// Tìm kiếm người giúp việc với các bộ lọc
// GET /api/helpers?dich_vu=&chi_san_sang=true&sap_xep_diem=desc&khu_vuc=
const searchHelpers = async (req, res) => {
    try {
        const { dich_vu, chi_san_sang, sap_xep_diem, khu_vuc } = req.query;

        const helpers = await helperModel.getHelpers({
            dich_vu,
            chi_san_sang,
            sap_xep_diem,
            khu_vuc  // Thêm filter khu vực
        });

        res.json({
            message: 'Lấy danh sách người giúp việc thành công',
            total: helpers.length,
            helpers
        });
    } catch (error) {
        console.error('Lỗi khi lấy danh sách người giúp việc:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// Xem chi tiet mot nguoi giup viec theo id (public)
// GET /api/helpers/:id
const getHelperPublicDetail = async (req, res) => {
    try {
        const helper = await helperModel.getHelperPublicDetail(req.params.id);
        if (!helper) {
            return res.status(404).json({ message: 'Khong tim thay nguoi giup viec' });
        }

        res.json({
            message: 'Lay chi tiet nguoi giup viec thanh cong',
            helper
        });
    } catch (error) {
        console.error('Loi khi lay chi tiet nguoi giup viec:', error);
        res.status(500).json({ message: 'Loi server' });
    }
};

// Cập nhật hồ sơ cá nhân (chỉ dành cho người giúp việc tự sửa)
// PUT /api/helpers/profile
const updateProfile = async (req, res) => {
    try {
        if (req.user.vai_tro !== 'helper') {
            return res.status(403).json({ message: 'Chỉ có người giúp việc mới được cập nhật hồ sơ' });
        }

        const { ky_nang, trang_thai } = req.body;
        
        if (!trang_thai || !['san_sang', 'dang_ban'].includes(trang_thai)) {
            return res.status(400).json({ message: 'Trạng thái không hợp lệ (san_sang hoặc dang_ban)' });
        }

        const updatedProfile = await helperModel.updateProfile(req.user.id, ky_nang || '', trang_thai);

        res.json({
            message: 'Cập nhật hồ sơ thành công',
            profile: updatedProfile
        });
    } catch (error) {
        console.error('Lỗi khi cập nhật hồ sơ giúp việc:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// ==================== ADMIN ====================

// Admin: Xem danh sách tất cả người giúp việc (có thể lọc theo trạng thái tài khoản)
// GET /api/helpers/admin?trang_thai_tai_khoan=hoat_dong
const listHelpersForAdmin = async (req, res) => {
    try {
        if (req.user.vai_tro !== 'admin') {
            return res.status(403).json({ message: 'Chỉ Admin mới có quyền truy cập' });
        }

        const { trang_thai_tai_khoan } = req.query;
        const helpers = await helperModel.getAllHelpersForAdmin({ trang_thai_tai_khoan });

        res.json({
            message: 'Lấy danh sách người giúp việc thành công',
            total: helpers.length,
            helpers
        });
    } catch (error) {
        console.error('Lỗi khi lấy danh sách (admin):', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// Admin: Xem chi tiết một người giúp việc
// GET /api/helpers/admin/:id
const getHelperDetailForAdmin = async (req, res) => {
    try {
        if (req.user.vai_tro !== 'admin') {
            return res.status(403).json({ message: 'Chỉ Admin mới có quyền truy cập' });
        }

        const helper = await helperModel.getHelperDetail(req.params.id);
        if (!helper) {
            return res.status(404).json({ message: 'Không tìm thấy người giúp việc' });
        }

        res.json({ helper });
    } catch (error) {
        console.error('Lỗi khi lấy chi tiết (admin):', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// Admin: Chỉnh sửa thông tin người giúp việc
// PUT /api/helpers/admin/:id
const editHelperByAdmin = async (req, res) => {
    try {
        if (req.user.vai_tro !== 'admin') {
            return res.status(403).json({ message: 'Chỉ Admin mới có quyền chỉnh sửa' });
        }

        const { ho_ten, so_dien_thoai, dia_chi, ky_nang } = req.body;
        const updatedHelper = await helperModel.updateHelperByAdmin(req.params.id, { ho_ten, so_dien_thoai, dia_chi, ky_nang });

        res.json({
            message: 'Cập nhật thông tin người giúp việc thành công',
            helper: updatedHelper
        });
    } catch (error) {
        console.error('Lỗi khi chỉnh sửa thông tin (admin):', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// Admin: Khóa hoặc mở tài khoản người giúp việc
// PATCH /api/helpers/admin/:id/toggle-lock
const lockUnlockHelper = async (req, res) => {
    try {
        if (req.user.vai_tro !== 'admin') {
            return res.status(403).json({ message: 'Chỉ Admin mới có quyền khóa/mở tài khoản' });
        }

        const result = await helperModel.toggleHelperLock(req.params.id);
        const action = result.trang_thai_tai_khoan === 'bi_khoa' ? 'Khóa' : 'Mở khóa';

        res.json({
            message: `${action} tài khoản thành công`,
            trang_thai_tai_khoan: result.trang_thai_tai_khoan
        });
    } catch (error) {
        console.error('Lỗi khi khóa/mở tài khoản:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// Admin: Xem lịch sử công việc của một người giúp việc
// GET /api/helpers/admin/:id/jobs
const helperJobHistory = async (req, res) => {
    try {
        if (req.user.vai_tro !== 'admin') {
            return res.status(403).json({ message: 'Chỉ Admin mới có quyền xem' });
        }

        const jobs = await helperModel.getHelperJobHistory(req.params.id);
        res.json({
            message: 'Lấy lịch sử công việc thành công',
            total: jobs.length,
            jobs
        });
    } catch (error) {
        console.error('Lỗi khi lấy lịch sử công việc (admin):', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

module.exports = {
    searchHelpers,
    getHelperPublicDetail,
    updateProfile,
    listHelpersForAdmin,
    getHelperDetailForAdmin,
    editHelperByAdmin,
    lockUnlockHelper,
    helperJobHistory
};
