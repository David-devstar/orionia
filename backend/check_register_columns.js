const { pool } = require('./src/config/db');

async function check() {
    try {
        const res = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'register';
        `);
        console.log("Columns in register:", res.rows.map(r => r.column_name));
    } catch(e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
check();
