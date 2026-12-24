const { pool } = require('./src/config/db');

async function check() {
    try {
        const res = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'OlvidarContraseña'
        `);
        console.log('--- EXACT COLUMNS FOR OlvidarContraseña ---');
        res.rows.forEach(c => console.log(`"${c.column_name}" (${c.data_type})`));
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

check();
