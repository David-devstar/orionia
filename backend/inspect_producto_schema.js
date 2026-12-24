const { pool } = require('./src/config/db');

async function inspectTable() {
    try {
        const res = await pool.query(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'producto'
            ORDER BY ordinal_position;
        `);
        console.log('Columns in producto:');
        console.log(JSON.stringify(res.rows, null, 2));
    } catch (err) {
        console.error('Error inspecting table:', err);
    } finally {
        pool.end();
    }
}

inspectTable();
