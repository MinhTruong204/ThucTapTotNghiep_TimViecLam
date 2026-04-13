const db = require('../config/db');

const getInvoicesByUser = async (userId, userRole) => {
    let query = `
        SELECT h.*, c.thoi_gian_bat_dau, d.ten_dich_vu
        FROM HOA_DON h
        JOIN CONG_VIEC c ON h.cong_viec_id = c.id
        JOIN DICH_VU d ON c.dich_vu_id = d.id
        WHERE 1=1
    `;
    const params = [];

    if (userRole === 'customer') {
        query += ` AND c.khach_hang_id = ?`;
        params.push(userId);
    } else if (userRole === 'helper') {
        const { rows: helperRows } = await db.query('SELECT id FROM NGUOI_GIUP_VIEC WHERE nguoi_dung_id = ?', [userId]);
        if (helperRows.length === 0) return [];
        query += ` AND c.nguoi_giup_viec_id = ?`;
        params.push(helperRows[0].id);
    }

    query += ` ORDER BY h.created_at DESC`;
    const { rows } = await db.query(query, params);
    return rows;
};

const payInvoice = async (invoiceId, phuong_thuc) => {
    const connection = await db.getConnection();
    try {
        const query = `
            UPDATE HOA_DON 
            SET trang_thai_thanh_toan = 'DA_THANH_TOAN', phuong_thuc_thanh_toan = ?
            WHERE id = ?
        `;
        await connection.query(query, [phuong_thuc, invoiceId]);
        
        const [[invoice]] = await connection.query('SELECT * FROM HOA_DON WHERE id = ?', [invoiceId]);
        return invoice;
    } finally {
        connection.release();
    }
};

const getInvoiceById = async (invoiceId) => {
    const { rows } = await db.query('SELECT * FROM HOA_DON WHERE id = ?', [invoiceId]);
    return rows[0];
};

module.exports = {
    getInvoicesByUser,
    payInvoice,
    getInvoiceById
};
