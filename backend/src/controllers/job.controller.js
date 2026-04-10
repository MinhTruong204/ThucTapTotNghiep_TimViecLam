const jobModel = require('../models/job.model');

// 1. Khách hàng tạo công việc
const createJob = async (req, res) => {
    try {
        const { dich_vu_id, thoi_gian_bat_dau, dia_chi_lam_viec } = req.body;
        
        // ID khách hàng lấy từ JWT
        const khach_hang_id = req.user.id;
        
        if (req.user.vai_tro !== 'customer') {
            return res.status(403).json({ message: 'Chỉ khách hàng mới có thể tạo công việc' });
        }

        if (!dich_vu_id || !thoi_gian_bat_dau || !dia_chi_lam_viec) {
            return res.status(400).json({ message: 'Vui lòng cung cấp đủ thông tin công việc' });
        }

        const newJob = await jobModel.createJob(khach_hang_id, dich_vu_id, thoi_gian_bat_dau, dia_chi_lam_viec);
        
        res.status(201).json({
            message: 'Tạo công việc thành công (Chờ xác nhận)',
            job: newJob
        });
    } catch (error) {
        console.error('Lỗi khi tạo công việc:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// 2. Gán người giúp việc cho công việc
const assignHelper = async (req, res) => {
    try {
        const { id: jobId } = req.params;
        const { nguoi_giup_viec_id } = req.body;

        if (!nguoi_giup_viec_id) {
            return res.status(400).json({ message: 'Vui lòng chọn người giúp việc' });
        }

        // Lấy thông tin công việc
        const job = await jobModel.getJobById(jobId);
        
        if (!job) {
            return res.status(404).json({ message: 'Không tìm thấy công việc' });
        }

        if (job.trang_thai !== 'CHO_XAC_NHAN') {
            return res.status(400).json({ message: 'Công việc này đã được nhận hoặc không thể gán' });
        }

        // Check if current user is the owner of the job
        if (req.user.vai_tro === 'customer' && job.khach_hang_id !== req.user.id) {
            return res.status(403).json({ message: 'Bạn không có quyền thao tác trên công việc này' });
        }

        // 3. Ràng buộc: Kiểm tra tính sẵn sàng của người giúp việc
        const availability = await jobModel.checkHelperAvailability(nguoi_giup_viec_id, job.thoi_gian_bat_dau);
        
        if (!availability.available) {
            return res.status(400).json({ message: availability.reason });
        }

        // Gán người giúp việc vào công việc và chuyển trạng thái DA_NHAN
        const updatedJob = await jobModel.assignHelperToJob(jobId, nguoi_giup_viec_id);

        res.json({
            message: 'Gán người giúp việc thành công',
            job: updatedJob
        });
    } catch (error) {
        console.error('Lỗi khi gán người giúp việc:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// 3. Hoàn thành công việc
const completeJob = async (req, res) => {
    try {
        const { id: jobId } = req.params;
        
        // Lấy thông tin công việc
        const job = await jobModel.getJobById(jobId);
        if (!job) {
            return res.status(404).json({ message: 'Không tìm thấy công việc' });
        }

        if (job.trang_thai === 'HOAN_THANH') {
            return res.status(400).json({ message: 'Công việc đã được hoàn thành từ trước' });
        }

        // Hoàn thành và sinh hóa đơn
        const result = await jobModel.completeJob(jobId);

        res.json({
            message: 'Hoàn thành công việc và tạo hóa đơn thành công',
            data: result
        });
    } catch (error) {
        console.error('Lỗi khi hoàn thành công việc:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// 4. Người giúp việc bắt đầu công việc
const startJob = async (req, res) => {
    try {
        const { id: jobId } = req.params;
        
        const job = await jobModel.getJobById(jobId);
        if (!job) return res.status(404).json({ message: 'Không tìm thấy công việc' });

        if (job.trang_thai !== 'DA_NHAN') {
            return res.status(400).json({ message: 'Chỉ có thể bắt đầu công việc đã được nhận (DA_NHAN)' });
        }

        const updatedJob = await jobModel.startJob(jobId);

        res.json({
            message: 'Đã cập nhật trạng thái thành ĐANG LÀM',
            job: updatedJob
        });
    } catch (error) {
        console.error('Lỗi khi bắt đầu công việc:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// 5. Xem lịch sử công việc
const getHistory = async (req, res) => {
    try {
        const jobs = await jobModel.getJobsHistory(req.user.id, req.user.vai_tro);
        res.json({
            message: 'Lấy lịch sử công việc thành công',
            total: jobs.length,
            jobs
        });
    } catch (error) {
        console.error('Lỗi khi lấy lịch sử công việc:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

module.exports = {
    createJob,
    assignHelper,
    completeJob,
    startJob,
    getHistory
};
