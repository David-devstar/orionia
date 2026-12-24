const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function listCols() {
    try {
        const query = `
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'producto'
        `;
        const res = await pool.query(query);
        console.log('Columns of product table:', res.rows);
    } catch (err) {
        console.error(err);
    } finally {
        pool.end();
    }
}

listCols();
