const serviceModel = require('../models/service.model');

const getAllServices = async (req, res) => {
    try {
        const services = await serviceModel.getAllServices();
        res.json({
            message: 'Lấy danh sách dịch vụ thành công',
            total: services.length,
            services
        });
    } catch (error) {
        console.error('Lỗi khi lấy danh sách dịch vụ:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

const createService = async (req, res) => {
    try {
        if (req.user.vai_tro !== 'admin') {
            return res.status(403).json({ message: 'Chỉ Admin mới có quyền thêm dịch vụ' });
        }

        const { ten_dich_vu, mo_ta, gia_tham_khao } = req.body;
        if (!ten_dich_vu || !gia_tham_khao) {
            return res.status(400).json({ message: 'Tên dịch vụ và giá tham khảo là bắt buộc' });
        }

        const newService = await serviceModel.createService(ten_dich_vu, mo_ta || '', gia_tham_khao);
        res.status(201).json({
            message: 'Thêm dịch vụ thành công',
            service: newService
        });
    } catch (error) {
        console.error('Lỗi khi thêm dịch vụ:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

const updateService = async (req, res) => {
    try {
        if (req.user.vai_tro !== 'admin') {
            return res.status(403).json({ message: 'Chỉ Admin mới có quyền sửa dịch vụ' });
        }

        const { id } = req.params;
        const { ten_dich_vu, mo_ta, gia_tham_khao } = req.body;

        const updatedService = await serviceModel.updateService(id, ten_dich_vu, mo_ta, gia_tham_khao);
        res.json({
            message: 'Cập nhật dịch vụ thành công',
            service: updatedService
        });
    } catch (error) {
        console.error('Lỗi khi cập nhật dịch vụ:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

const deleteService = async (req, res) => {
    try {
        if (req.user.vai_tro !== 'admin') {
            return res.status(403).json({ message: 'Chỉ Admin mới có quyền xóa dịch vụ' });
        }

        const { id } = req.params;
        await serviceModel.deleteService(id);
        
        res.json({
            message: 'Xóa dịch vụ thành công'
        });
    } catch (error) {
        console.error('Lỗi khi xóa dịch vụ:', error);
        res.status(500).json({ message: 'Lỗi server (Có thể do dịch vụ đã được sử dụng)' });
    }
};

module.exports = {
    getAllServices,
    createService,
    updateService,
    deleteService
};
