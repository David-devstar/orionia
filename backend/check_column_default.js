const { pool } = require('./src/config/db');

async function run() {
    try {
        const res = await pool.query(`
            SELECT column_name, column_default 
            FROM information_schema.columns 
            WHERE table_name = 'OlvidarContraseña' AND column_name = 'Id_OlvidarContraseña'
        `);
        console.log('Column Default:', res.rows[0]?.column_default || 'NULL (No default value)');
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

run();
