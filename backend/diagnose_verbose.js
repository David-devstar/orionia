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
        console.log('Fetching original products...');
        const resultOriginal = await pool.query(`
            SELECT p.*, c."NombreCategoria" as categoria_nombre 
            FROM producto p
            LEFT JOIN "Categoria" c ON p.id_categoria = c."Id_Categoria"
        `);

        console.log(`Original rows: ${resultOriginal.rows.length}`);

        const mappedOriginal = resultOriginal.rows.map((row, i) => {
            try {
                return {
                    id: row.id_producto || row.id,
                    name: row.nombre_producto || row.Nombre_producto || row.Titulo,
                    price: row.precio || row.Precio,
                    category: row.categoria_nombre || 'electronics',
                    description: row.descripcion || row.Descripcion || '',
                    visual: row.visual || row.Visual || 'default',
                    features: typeof (row.caracteristicas || row.Caracteristicas) === 'string'
                        ? JSON.parse(row.caracteristicas || row.Caracteristicas || '[]')
                        : (row.caracteristicas || row.Caracteristicas || [])
                };
            } catch (err) {
                console.error(`Mapping error in productsOriginal at row ${i}:`, err.message);
                console.error(`Problematic row:`, JSON.stringify(row));
                throw err;
            }
        });

        console.log('Fetching custom products...');
        const resultCustom = await pool.query(`SELECT * FROM "CrearProducto"`);
        console.log(`Custom rows: ${resultCustom.rows.length}`);

        const mappedCustom = resultCustom.rows.map((row, i) => {
            try {
                return {
                    id: `custom_${row.Id_CrearProducto}`,
                    name: row.Titulo,
                    price: row.Precio,
                    category: row.Categoria || 'created',
                    description: row.Caracteristicas,
                    visual: row.Imagen || 'custom-product',
                    features: [row.Caracteristicas],
                    isCustom: true
                };
            } catch (err) {
                console.error(`Mapping error in productsCustom at row ${i}:`, err.message);
                throw err;
            }
        });

        console.log('SUCCESS: All products mapped correctly.');
        console.log(`Total: ${mappedOriginal.length + mappedCustom.length}`);

    } catch (err) {
        console.error('\n--- FINAL ERROR DETECTED ---');
        console.error(err.message);
        console.error(err.stack);
    } finally {
        pool.end();
    }
}

diagnose();
