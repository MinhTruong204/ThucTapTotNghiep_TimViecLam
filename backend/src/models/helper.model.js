const db = require('../config/db');

// Tìm kiếm người giúp việc (dành cho người dùng)
const getHelpers = async ({ dich_vu, chi_san_sang, sap_xep_diem, khu_vuc }) => {
    let query = `
        SELECT 
            gv.id AS nguoi_giup_viec_id,
            nd.id AS nguoi_dung_id,
            nd.ho_ten,
            nd.so_dien_thoai,
            nd.dia_chi,
            gv.ky_nang,
            gv.trang_thai,
            gv.diem_trung_binh
        FROM NGUOI_GIUP_VIEC gv
        JOIN NGUOI_DUNG nd ON gv.nguoi_dung_id = nd.id
        WHERE nd.trang_thai_tai_khoan = 'hoat_dong'
    `;
    
    const values = [];

    // Lọc theo trạng thái sẵn sàng
    if (chi_san_sang === 'true') {
        query += ` AND gv.trang_thai = 'san_sang'`;
    }

    // Lọc theo kỹ năng / dịch vụ
    if (dich_vu) {
        query += ` AND gv.ky_nang LIKE ?`;
        values.push(`%${dich_vu}%`);
    }

    // Lọc theo khu vực (địa chỉ của người dùng)
    if (khu_vuc) {
        query += ` AND nd.dia_chi LIKE ?`;
        values.push(`%${khu_vuc}%`);
    }

    // Sắp xếp theo điểm trung bình
    if (sap_xep_diem === 'desc') {
        query += ` ORDER BY gv.diem_trung_binh DESC`;
    } else if (sap_xep_diem === 'asc') {
        query += ` ORDER BY gv.diem_trung_binh ASC`;
    } else {
        query += ` ORDER BY gv.diem_trung_binh DESC`;
    }

    const { rows } = await db.query(query, values);
    return rows;
};

const getHelperPublicDetail = async (nguoi_giup_viec_id) => {
    const { rows } = await db.query(
        `
        SELECT
            gv.id AS nguoi_giup_viec_id,
            nd.id AS nguoi_dung_id,
            nd.ho_ten,
            nd.so_dien_thoai,
            nd.dia_chi,
            gv.ky_nang,
            gv.trang_thai,
            gv.diem_trung_binh,
            COALESCE(review_stats.total_reviews, 0) AS total_reviews
        FROM NGUOI_GIUP_VIEC gv
        JOIN NGUOI_DUNG nd ON gv.nguoi_dung_id = nd.id
        LEFT JOIN (
            SELECT nguoi_giup_viec_id, COUNT(*) AS total_reviews
            FROM DANH_GIA
            GROUP BY nguoi_giup_viec_id
        ) review_stats ON review_stats.nguoi_giup_viec_id = gv.id
        WHERE gv.id = ?
          AND nd.trang_thai_tai_khoan = 'hoat_dong'
        LIMIT 1
    `,
        [nguoi_giup_viec_id]
    );

    return rows[0] || null;
};

// Cập nhật hồ sơ (dành cho người giúp việc tự cập nhật)
const updateProfile = async (nguoi_dung_id, ky_nang, trang_thai) => {
    const connection = await db.getConnection();
    try {
        const query = `
            UPDATE NGUOI_GIUP_VIEC 
            SET ky_nang = ?, trang_thai = ?
            WHERE nguoi_dung_id = ?
        `;
        await connection.query(query, [ky_nang, trang_thai, nguoi_dung_id]);
        
        const [[helper]] = await connection.query('SELECT * FROM NGUOI_GIUP_VIEC WHERE nguoi_dung_id = ?', [nguoi_dung_id]);
        return helper;
    } finally {
        connection.release();
    }
};

// ================== ADMIN FUNCTIONS ==================

// Lấy danh sách TẤT CẢ người giúp việc (kể cả bị khóa)
const getAllHelpersForAdmin = async ({ trang_thai_tai_khoan }) => {
    let query = `
        SELECT 
            gv.id AS nguoi_giup_viec_id,
            nd.id AS nguoi_dung_id,
            nd.ho_ten,
            nd.email,
            nd.so_dien_thoai,
            nd.dia_chi,
            nd.trang_thai_tai_khoan,
            nd.created_at AS ngay_tao,
            gv.ky_nang,
            gv.trang_thai,
            gv.diem_trung_binh
        FROM NGUOI_GIUP_VIEC gv
        JOIN NGUOI_DUNG nd ON gv.nguoi_dung_id = nd.id
        WHERE 1=1
    `;
    const values = [];

    // Lọc theo trạng thái tài khoản (hoat_dong / bi_khoa)
    if (trang_thai_tai_khoan) {
        query += ` AND nd.trang_thai_tai_khoan = ?`;
        values.push(trang_thai_tai_khoan);
    }

    query += ` ORDER BY nd.created_at DESC`;
    const { rows } = await db.query(query, values);
    return rows;
};

// Xem chi tiết 1 người giúp việc
const getHelperDetail = async (nguoi_giup_viec_id) => {
    const { rows } = await db.query(`
        SELECT 
            gv.id AS nguoi_giup_viec_id,
            nd.id AS nguoi_dung_id,
            nd.ho_ten,
            nd.email,
            nd.so_dien_thoai,
            nd.dia_chi,
            nd.trang_thai_tai_khoan,
            nd.created_at AS ngay_tao,
            gv.ky_nang,
            gv.trang_thai,
            gv.diem_trung_binh
        FROM NGUOI_GIUP_VIEC gv
        JOIN NGUOI_DUNG nd ON gv.nguoi_dung_id = nd.id
        WHERE gv.id = ?
    `, [nguoi_giup_viec_id]);
    return rows[0];
};

// Admin cập nhật thông tin người giúp việc
const updateHelperByAdmin = async (nguoi_giup_viec_id, { ho_ten, so_dien_thoai, dia_chi, ky_nang }) => {
    const connection = await db.getConnection();
    try {
        // Lấy nguoi_dung_id từ NGUOI_GIUP_VIEC
        const [[helper]] = await connection.query('SELECT nguoi_dung_id FROM NGUOI_GIUP_VIEC WHERE id = ?', [nguoi_giup_viec_id]);
        if (!helper) throw new Error('Không tìm thấy người giúp việc');

        const { nguoi_dung_id } = helper;

        // Cập nhật bảng NGUOI_DUNG
        await connection.query(
            'UPDATE NGUOI_DUNG SET ho_ten = ?, so_dien_thoai = ?, dia_chi = ? WHERE id = ?',
            [ho_ten, so_dien_thoai, dia_chi, nguoi_dung_id]
        );

        // Cập nhật bảng NGUOI_GIUP_VIEC
        await connection.query(
            'UPDATE NGUOI_GIUP_VIEC SET ky_nang = ? WHERE id = ?',
            [ky_nang, nguoi_giup_viec_id]
        );

        return getHelperDetail(nguoi_giup_viec_id);
    } finally {
        connection.release();
    }
};

// Admin khóa hoặc mở tài khoản người giúp việc
const toggleHelperLock = async (nguoi_giup_viec_id) => {
    const connection = await db.getConnection();
    try {
        const [[helper]] = await connection.query(
            'SELECT nd.id, nd.trang_thai_tai_khoan FROM NGUOI_DUNG nd JOIN NGUOI_GIUP_VIEC gv ON nd.id = gv.nguoi_dung_id WHERE gv.id = ?',
            [nguoi_giup_viec_id]
        );
        if (!helper) throw new Error('Không tìm thấy người giúp việc');

        // Đổi trạng thái: hoat_dong <-> bi_khoa
        const trang_thai_moi = helper.trang_thai_tai_khoan === 'hoat_dong' ? 'bi_khoa' : 'hoat_dong';
        await connection.query('UPDATE NGUOI_DUNG SET trang_thai_tai_khoan = ? WHERE id = ?', [trang_thai_moi, helper.id]);

        return { trang_thai_tai_khoan: trang_thai_moi };
    } finally {
        connection.release();
    }
};

// Xem lịch sử công việc của một người giúp việc
const getHelperJobHistory = async (nguoi_giup_viec_id) => {
    const { rows } = await db.query(`
        SELECT 
            cv.id,
            cv.trang_thai,
            cv.thoi_gian_bat_dau,
            cv.dia_chi_lam_viec,
            cv.tong_tien,
            cv.ghi_chu,
            cv.created_at,
            nd.ho_ten AS ten_khach_hang,
            dv.ten_dich_vu
        FROM CONG_VIEC cv
        JOIN NGUOI_DUNG nd ON cv.khach_hang_id = nd.id
        JOIN DICH_VU dv ON cv.dich_vu_id = dv.id
        WHERE cv.nguoi_giup_viec_id = ?
        ORDER BY cv.created_at DESC
    `, [nguoi_giup_viec_id]);
    return rows;
};

module.exports = {
    getHelpers,
    getHelperPublicDetail,
    updateProfile,
    getAllHelpersForAdmin,
    getHelperDetail,
    updateHelperByAdmin,
    toggleHelperLock,
    getHelperJobHistory
};
