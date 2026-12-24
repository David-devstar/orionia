const { pool } = require('./src/config/db');

async function inspectTable() {
    try {
        const res = await pool.query(`
            SELECT column_name, data_type, character_maximum_length, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'CrearProducto'
            OR table_name = 'crearproducto';
        `);
        console.log('Columns in CrearProducto:');
        console.table(res.rows);
    } catch (err) {
        console.error('Error inspecting table:', err);
    } finally {
        pool.end();
    }
}

inspectTable();
