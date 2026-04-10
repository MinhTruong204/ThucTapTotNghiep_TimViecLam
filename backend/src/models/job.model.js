const db = require('../config/db');

const createJob = async (khach_hang_id, dich_vu_id, thoi_gian_bat_dau, dia_chi_lam_viec) => {
    const { rows: serviceRows } = await db.query('SELECT gia_tham_khao FROM DICH_VU WHERE id = ?', [dich_vu_id]);
    const tong_tien = serviceRows.length > 0 ? serviceRows[0].gia_tham_khao : null;

    const connection = await db.getConnection();
    try {
        const query = `
            INSERT INTO CONG_VIEC (khach_hang_id, dich_vu_id, thoi_gian_bat_dau, dia_chi_lam_viec, trang_thai, tong_tien)
            VALUES (?, ?, ?, ?, 'CHO_XAC_NHAN', ?)
        `;
        const values = [khach_hang_id, dich_vu_id, thoi_gian_bat_dau, dia_chi_lam_viec, tong_tien];
        const [result] = await connection.query(query, values);
        
        const [[job]] = await connection.query('SELECT * FROM CONG_VIEC WHERE id = ?', [result.insertId]);
        return job;
    } finally {
        connection.release();
    }
};

const getJobById = async (jobId) => {
    const { rows } = await db.query('SELECT * FROM CONG_VIEC WHERE id = ?', [jobId]);
    return rows[0];
};

const checkHelperAvailability = async (nguoi_giup_viec_id, thoi_gian_bat_dau) => {
    const { rows: helperRows } = await db.query('SELECT trang_thai FROM NGUOI_GIUP_VIEC WHERE id = ?', [nguoi_giup_viec_id]);
    if (helperRows.length === 0) return { available: false, reason: 'Không tìm thấy người giúp việc' };
    if (helperRows[0].trang_thai === 'dang_ban') return { available: false, reason: 'Người giúp việc đang ở trạng thái bận' };

    const conflictQuery = `
        SELECT id FROM CONG_VIEC 
        WHERE nguoi_giup_viec_id = ? 
          AND trang_thai IN ('DA_NHAN', 'DANG_LAM')
          AND ABS(TIMESTAMPDIFF(SECOND, thoi_gian_bat_dau, ?)) < 7200
    `;
    const { rows: conflictRows } = await db.query(conflictQuery, [nguoi_giup_viec_id, thoi_gian_bat_dau]);
    if (conflictRows.length > 0) {
        return { available: false, reason: 'Người giúp việc đã có lịch làm việc trùng với thời gian này' };
    }

    return { available: true };
};

const assignHelperToJob = async (jobId, nguoi_giup_viec_id) => {
    const connection = await db.getConnection();
    try {
        const query = `
            UPDATE CONG_VIEC 
            SET nguoi_giup_viec_id = ?, trang_thai = 'DA_NHAN'
            WHERE id = ?
        `;
        await connection.query(query, [nguoi_giup_viec_id, jobId]);
        
        const [[job]] = await connection.query('SELECT * FROM CONG_VIEC WHERE id = ?', [jobId]);
        return job;
    } finally {
        connection.release();
    }
};

const completeJob = async (jobId) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        
        const jobQuery = `
            UPDATE CONG_VIEC 
            SET trang_thai = 'HOAN_THANH'
            WHERE id = ?
        `;
        await connection.query(jobQuery, [jobId]);
        
        const [[job]] = await connection.query('SELECT * FROM CONG_VIEC WHERE id = ?', [jobId]);
        if (!job) throw new Error('Không tìm thấy công việc');

        const invoiceQuery = `
            INSERT INTO HOA_DON (cong_viec_id, so_tien, trang_thai_thanh_toan)
            VALUES (?, ?, 'CHUA_THANH_TOAN')
        `;
        const [invResult] = await connection.query(invoiceQuery, [job.id, job.tong_tien]);
        const [[invoice]] = await connection.query('SELECT * FROM HOA_DON WHERE id = ?', [invResult.insertId]);

        await connection.commit();
        return { job, invoice };
    } catch (e) {
        await connection.rollback();
        throw e;
    } finally {
        connection.release();
    }
};

const startJob = async (jobId) => {
    const connection = await db.getConnection();
    try {
        const query = `
            UPDATE CONG_VIEC 
            SET trang_thai = 'DANG_LAM'
            WHERE id = ?
        `;
        await connection.query(query, [jobId]);
        
        const [[job]] = await connection.query('SELECT * FROM CONG_VIEC WHERE id = ?', [jobId]);
        return job;
    } finally {
        connection.release();
    }
};

const getJobsHistory = async (userId, userRole) => {
    let query = `
        SELECT c.*, d.ten_dich_vu 
        FROM CONG_VIEC c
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

    query += ` ORDER BY c.created_at DESC`;
    
    const { rows } = await db.query(query, params);
    return rows;
};

module.exports = {
    createJob,
    getJobById,
    checkHelperAvailability,
    assignHelperToJob,
    completeJob,
    startJob,
    getJobsHistory
};
