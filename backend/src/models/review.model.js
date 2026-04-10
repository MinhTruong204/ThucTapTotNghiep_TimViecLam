const db = require('../config/db');

const addReviewAndUpdateRating = async (cong_viec_id, khach_hang_id, nguoi_giup_viec_id, so_sao, nhan_xet) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // Thêm đánh giá
        const insertReviewQuery = `
            INSERT INTO DANH_GIA (cong_viec_id, khach_hang_id, nguoi_giup_viec_id, so_sao, nhan_xet)
            VALUES (?, ?, ?, ?, ?)
        `;
        const [reviewResult] = await connection.query(insertReviewQuery, [cong_viec_id, khach_hang_id, nguoi_giup_viec_id, so_sao, nhan_xet]);
        
        const [[newReview]] = await connection.query('SELECT * FROM DANH_GIA WHERE id = ?', [reviewResult.insertId]);

        // Tính lại điểm trung bình
        const avgQuery = `
            SELECT AVG(so_sao) as avg_rating 
            FROM DANH_GIA 
            WHERE nguoi_giup_viec_id = ?
        `;
        const [[avgRows]] = await connection.query(avgQuery, [nguoi_giup_viec_id]);
        let newAvg = avgRows && avgRows.avg_rating ? avgRows.avg_rating : 0;
        newAvg = parseFloat(newAvg).toFixed(2);

        // Cập nhật điểm người giúp việc
        const updateHelperQuery = `
            UPDATE NGUOI_GIUP_VIEC 
            SET diem_trung_binh = ? 
            WHERE id = ?
        `;
        await connection.query(updateHelperQuery, [newAvg, nguoi_giup_viec_id]);

        await connection.commit();
        return newReview;
    } catch (e) {
        await connection.rollback();
        throw e;
    } finally {
        connection.release();
    }
};

module.exports = {
   addReviewAndUpdateRating
};
