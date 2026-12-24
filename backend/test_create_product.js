const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function testCreateProduct() {
    try {
        console.log('Testing manual ID generation and insertion...');

        // Logic from product.controller.js
        const idResult = await pool.query('SELECT COALESCE(MAX("Id_CrearProducto"), 0) + 1 as next_id FROM "CrearProducto"');
        const nextId = idResult.rows[0].next_id;
        console.log('Generated Next ID:', nextId);

        const title = "Test Product " + nextId;
        const image = "test_image_base64_string";
        const features = "Test features";
        const price = 1000;

        const result = await pool.query(
            `INSERT INTO "CrearProducto" ("Id_CrearProducto", "Titulo", "Imagen", "Caracteristicas", "Precio") 
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [nextId, title, image, features, price]
        );

        console.log('Insert Successful:', result.rows[0]);
    } catch (err) {
        console.error('Insert Failed:', err);
    } finally {
        pool.end();
    }
}

testCreateProduct();
