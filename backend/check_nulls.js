const { pool } = require('./src/config/db');

async function run() {
    try {
        const res = await pool.query(`
            SELECT column_name, is_nullable 
            FROM information_schema.columns 
            WHERE table_name = 'OlvidarContraseña'
        `);
        console.log('--- Column Nullability ---');
        res.rows.forEach(c => console.log(`${c.column_name}: ${c.is_nullable}`));
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

run();
