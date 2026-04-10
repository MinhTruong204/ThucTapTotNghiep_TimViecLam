const db = require('../config/db');

const findUserById = async (id) => {
    const { rows } = await db.query('SELECT * FROM NGUOI_DUNG WHERE id = ?', [id]);
    return rows[0];
};

const findUserByEmail = async (email) => {
    const { rows } = await db.query('SELECT * FROM NGUOI_DUNG WHERE email = ?', [email]);
    return rows[0];
};

const createUser = async (ho_ten, email, hashedPassword, so_dien_thoai, vai_tro) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        
        // Tạo người dùng
        const insertUserText = `
            INSERT INTO NGUOI_DUNG (ho_ten, email, mat_khau, so_dien_thoai, vai_tro)
            VALUES (?, ?, ?, ?, ?)
        `;
        const userValues = [ho_ten, email, hashedPassword, so_dien_thoai, vai_tro];
        const [resUser] = await connection.query(insertUserText, userValues);
        
        const userId = resUser.insertId;

        if (vai_tro === 'helper') {
            const insertHelperText = `
                INSERT INTO NGUOI_GIUP_VIEC (nguoi_dung_id)
                VALUES (?)
            `;
            await connection.query(insertHelperText, [userId]);
        }

        await connection.commit();
        
        // Trả về đối tượng user đã tạo
        const [[user]] = await connection.query('SELECT * FROM NGUOI_DUNG WHERE id = ?', [userId]);
        return user;
    } catch (e) {
        await connection.rollback();
        throw e;
    } finally {
        connection.release();
    }
}

module.exports = {
    findUserById,
    findUserByEmail,
    createUser
};
