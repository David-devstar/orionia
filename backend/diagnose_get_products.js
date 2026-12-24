const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function diagnose() {
    try {
        console.log('--- Testing Original Products Query ---');
        try {
            const resOrig = await pool.query(`
                SELECT p.*, c."NombreCategoria" as categoria_nombre 
                FROM producto p
                LEFT JOIN "Categoria" c ON p.id_categoria = c."Id_Categoria"
            `);
            console.log('Original Query Success. Rows:', resOrig.rows.length);

            // Test mapping logic
            resOrig.rows.map((row, i) => {
                try {
                    const features = typeof (row.caracteristicas || row.Caracteristicas) === 'string'
                        ? JSON.parse(row.caracteristicas || row.Caracteristicas || '[]')
                        : (row.caracteristicas || row.Caracteristicas || []);
                } catch (e) {
                    console.error(`Mapping error at row ${i}:`, e.message);
                    console.log('Row content:', row.caracteristicas || row.Caracteristicas);
                }
            });

        } catch (e) {
            console.error('Original Query Failed:', e.message);
        }

        console.log('\n--- Testing Custom Products Query ---');
        try {
            const resCust = await pool.query(`SELECT * FROM "CrearProducto"`);
            console.log('Custom Query Success. Rows:', resCust.rows.length);
        } catch (e) {
            console.error('Custom Query Failed:', e.message);
        }

    } catch (err) {
        console.error('Fatal error:', err);
    } finally {
        pool.end();
    }
}

diagnose();
