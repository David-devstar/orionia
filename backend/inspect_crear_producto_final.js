const { pool } = require('./src/config/db');
const fs = require('fs');

async function inspectTable() {
    try {
        const res = await pool.query(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'CrearProducto'
            OR table_name = 'crearproducto'
            ORDER BY ordinal_position;
        `);
        fs.writeFileSync('crear_producto_schema.json', JSON.stringify(res.rows, null, 2));
        console.log('Schema written to crear_producto_schema.json');
    } catch (err) {
        console.error('Error inspecting table:', err);
    } finally {
        pool.end();
    }
}

inspectTable();
