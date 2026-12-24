const { pool } = require('./src/config/db');

async function check() {
    try {
        const res = await pool.query('SELECT * FROM "Correo" ORDER BY created_at DESC LIMIT 5');
        console.log('Recent emails:', res.rows);
    } catch(e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
check();
