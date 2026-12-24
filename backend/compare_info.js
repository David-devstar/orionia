const { pool } = require('./src/config/db');

async function run() {
    try {
        console.log('--- Checking informacion_personal (lowercase) ---');
        const r1 = await pool.query('SELECT email, telefono FROM informacion_personal LIMIT 5');
        console.log(r1.rows);

        console.log('\n--- Checking Información_Personal (Uppercase + Accent) ---');
        const r2 = await pool.query('SELECT "Email", "Telefono" FROM "Información_Personal" LIMIT 5');
        console.log(r2.rows);
    } catch (e) {
        console.error('Error:', e.message);
    } finally {
        pool.end();
    }
}

run();
