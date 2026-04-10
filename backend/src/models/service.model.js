const db = require('../config/db');

const getAllServices = async () => {
    const { rows } = await db.query('SELECT * FROM DICH_VU ORDER BY id ASC');
    return rows;
};

const createService = async (ten_dich_vu, mo_ta, gia_tham_khao) => {
    const connection = await db.getConnection();
    try {
        const query = `
            INSERT INTO DICH_VU (ten_dich_vu, mo_ta, gia_tham_khao)
            VALUES (?, ?, ?)
        `;
        const [result] = await connection.query(query, [ten_dich_vu, mo_ta, gia_tham_khao]);
        const [[service]] = await connection.query('SELECT * FROM DICH_VU WHERE id = ?', [result.insertId]);
        return service;
    } finally {
        connection.release();
    }
};

const updateService = async (id, ten_dich_vu, mo_ta, gia_tham_khao) => {
    const connection = await db.getConnection();
    try {
        const query = `
            UPDATE DICH_VU 
            SET ten_dich_vu = ?, mo_ta = ?, gia_tham_khao = ?
            WHERE id = ?
        `;
        await connection.query(query, [ten_dich_vu, mo_ta, gia_tham_khao, id]);
        const [[service]] = await connection.query('SELECT * FROM DICH_VU WHERE id = ?', [id]);
        return service;
    } finally {
        connection.release();
    }
};

const deleteService = async (id) => {
    const connection = await db.getConnection();
    try {
        await connection.query('DELETE FROM DICH_VU WHERE id = ?', [id]);
        return true;
    } finally {
        connection.release();
    }
};

module.exports = {
    getAllServices,
    createService,
    updateService,
    deleteService
};
