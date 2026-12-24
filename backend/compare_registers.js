const { pool } = require('./src/config/db');

async function run() {
    try {
        console.log('--- Checking register (lowercase) ---');
        const r1 = await pool.query('SELECT email FROM register LIMIT 10');
        console.log(r1.rows);

        console.log('\n--- Checking Register (Uppercase) ---');
        const r2 = await pool.query('SELECT "Email" FROM "Register" LIMIT 10');
        console.log(r2.rows);
    } catch (e) {
        console.error('Error:', e.message);
    } finally {
        pool.end();
    }
}

run();
