const invoiceModel = require('../models/invoice.model');
const jobModel = require('../models/job.model');

const getMyInvoices = async (req, res) => {
    try {
        const invoices = await invoiceModel.getInvoicesByUser(req.user.id, req.user.vai_tro);
        res.json({
            message: 'Lấy danh sách hóa đơn thành công',
            total: invoices.length,
            invoices
        });
    } catch (error) {
        console.error('Lỗi khi lấy hóa đơn:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

const payInvoice = async (req, res) => {
    try {
        const { id: invoiceId } = req.params;
        const { phuong_thuc_thanh_toan } = req.body || { phuong_thuc_thanh_toan: 'Tien mat' };

        if (req.user.vai_tro !== 'customer') {
            return res.status(403).json({ message: 'Chỉ khách hàng mới có thể thanh toán' });
        }

        const invoice = await invoiceModel.getInvoiceById(invoiceId);
        if (!invoice) return res.status(404).json({ message: 'Không tìm thấy hóa đơn' });

        if (invoice.trang_thai_thanh_toan === 'DA_THANH_TOAN') {
            return res.status(400).json({ message: 'Hóa đơn này đã được thanh toán' });
        }

        const job = await jobModel.getJobById(invoice.cong_viec_id);
        if (job.khach_hang_id !== req.user.id) {
            return res.status(403).json({ message: 'Không có quyền thanh toán hóa đơn này' });
        }

        const updatedInvoice = await invoiceModel.payInvoice(invoiceId, phuong_thuc_thanh_toan);

        res.json({
            message: 'Thanh toán thành công',
            invoice: updatedInvoice
        });
    } catch (error) {
        console.error('Lỗi khi thanh toán hóa đơn:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

module.exports = {
    getMyInvoices,
    payInvoice
};
