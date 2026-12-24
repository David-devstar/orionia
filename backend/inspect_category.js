const { pool } = require('./src/config/db');

async function checkCols() {
    try {
        const res = await pool.query(`
            SELECT column_name, is_nullable, column_default 
            FROM information_schema.columns 
            WHERE table_name = 'Categoria'
        `);
        console.log('COUNT:', res.rows.length);
        const report = res.rows.map(r => `${r.column_name}:${r.is_nullable}:${r.column_default || 'NONE'}`).join(' | ');
        console.log('SCHEMA:', report);

    } catch (e) {
        console.error('ERROR:', e.message);
    } finally {
        pool.end();
    }
}

checkCols();
