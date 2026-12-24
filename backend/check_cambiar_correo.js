const { pool } = require('./src/config/db');

async function check() {
    try {
        const res = await pool.query(`
            SELECT column_name, data_type, column_default 
            FROM information_schema.columns 
            WHERE table_name = 'CambiarCorreo';
        `);
        console.log("Columns in CambiarCorreo:", res.rows);
    } catch(e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
check();
