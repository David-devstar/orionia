const { pool } = require('./src/config/db');

async function check() {
    try {
        const res = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_name ILIKE 'cambiarcorreo';
        `);
        console.log("Table names found:", res.rows);
    } catch(e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
check();
