const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function inspectCategories() {
    try {
        const query = `SELECT * FROM "Categoria" LIMIT 10;`;
        const res = await pool.query(query);
        console.log('Categories:', res.rows);
    } catch (err) {
        console.error('Error querying categories:', err);
    } finally {
        pool.end();
    }
}

inspectCategories();
