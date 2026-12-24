const { pool } = require('./src/config/db');

async function inspectProduct() {
    try {
        const res = await pool.query(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'producto'
        `);
        console.log('COLUMNS:', JSON.stringify(res.rows));

        const data = await pool.query('SELECT * FROM "producto" LIMIT 1');
        console.log('SAMPLE:', JSON.stringify(data.rows));
    } catch (e) {
        console.error('ERROR:', e.message);
    } finally {
        pool.end();
    }
}

inspectProduct();
