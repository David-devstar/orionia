const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function inspectData() {
    try {
        const query = `
            SELECT "Id_CrearProducto", "Titulo", "Categoria", "Precio"
            FROM "CrearProducto"
            ORDER BY "Id_CrearProducto" DESC
            LIMIT 5;
        `;
        const res = await pool.query(query);
        console.log('Recent Products:', res.rows);
    } catch (err) {
        console.error('Error querying data:', err);
    } finally {
        pool.end();
    }
}

inspectData();
