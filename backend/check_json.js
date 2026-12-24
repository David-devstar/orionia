const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function checkJson() {
    try {
        const res = await pool.query('SELECT id_producto, caracteristicas FROM producto');
        for (const row of res.rows) {
            const val = row.caracteristicas;
            if (typeof val === 'string' && val.trim().length > 0) {
                try {
                    JSON.parse(val);
                } catch (e) {
                    console.error(`Invalid JSON in id_producto ${row.id_producto}:`, val);
                }
            }
        }
        console.log('Finished checking JSON.');
    } catch (err) {
        console.error(err);
    } finally {
        pool.end();
    }
}

checkJson();
