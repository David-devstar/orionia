const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function addCategoryColumn() {
    try {
        console.log('Adding Categoria column to CrearProducto table...');

        const query = `
            ALTER TABLE "CrearProducto" 
            ADD COLUMN IF NOT EXISTS "Categoria" VARCHAR(255) DEFAULT 'general';
        `;

        await pool.query(query);
        console.log('Column Categoria added successfully.');
    } catch (err) {
        console.error('Error adding column:', err);
    } finally {
        pool.end();
    }
}

addCategoryColumn();
