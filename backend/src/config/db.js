const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 3306,
});

module.exports = {
    // Wrapper to keep { rows } interface similar to pg for existing simple SELECTs
    query: async (text, params) => {
        const [rows] = await pool.query(text, params);
        return { rows };
    },
    pool,
    // Return connection to use for transactions
    getConnection: async () => await pool.getConnection()
};
