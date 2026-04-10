const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoice.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Lấy danh sách hóa đơn của tôi
router.get('/', authMiddleware, invoiceController.getMyInvoices);

// Trả tiền hóa đơn
router.post('/:id/pay', authMiddleware, invoiceController.payInvoice);

module.exports = router;
