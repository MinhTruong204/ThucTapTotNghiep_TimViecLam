const reviewModel = require('../models/review.model');
const db = require('../config/db');

const addReview = async (req, res) => {
    try {
        const { cong_viec_id, so_sao, nhan_xet } = req.body;
        const khach_hang_id = req.user.id;

        if (req.user.vai_tro !== 'customer') {
            return res.status(403).json({ message: 'Chỉ khách hàng mới có thể đánh giá' });
        }

        if (!cong_viec_id || so_sao === undefined || so_sao < 1 || so_sao > 5) {
            return res.status(400).json({ message: 'Vui lòng cung cấp công việc và số sao hợp lệ (1-5)' });
        }

        // Lấy thông tin công việc để check quyền và lấy nguoi_giup_viec_id
        const { rows: jobRows } = await db.query('SELECT khach_hang_id, nguoi_giup_viec_id, trang_thai FROM CONG_VIEC WHERE id = ?', [cong_viec_id]);
        if (jobRows.length === 0) {
            return res.status(404).json({ message: 'Không tìm thấy công việc' });
        }

        const job = jobRows[0];
        if (job.khach_hang_id !== khach_hang_id) {
            return res.status(403).json({ message: 'Bạn không có quyền đánh giá công việc này' });
        }

        if (job.trang_thai !== 'HOAN_THANH') {
            return res.status(400).json({ message: 'Chỉ có thể đánh giá công việc đã hoàn thành' });
        }

        if (!job.nguoi_giup_viec_id) {
            return res.status(400).json({ message: 'Công việc này chưa có người giúp việc' });
        }

        // Thêm đánh giá và tính toán lại điểm
        const result = await reviewModel.addReviewAndUpdateRating(
            cong_viec_id, 
            khach_hang_id, 
            job.nguoi_giup_viec_id, 
            so_sao, 
            nhan_xet
        );

        res.status(201).json({
            message: 'Thêm đánh giá thành công',
            review: result
        });
    } catch (error) {
        console.error('Lỗi khi thêm đánh giá:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

module.exports = {
    addReview
};
