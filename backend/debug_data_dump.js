const { pool } = require('./src/config/db');

async function run() {
    try {
        console.log('--- DATA DUMP: informacion_personal (lower) ---');
        const r1 = await pool.query('SELECT * FROM informacion_personal');
        console.log(JSON.stringify(r1.rows, null, 2));

        console.log('\n--- DATA DUMP: Información_Personal (Upper/Accent) ---');
        const r2 = await pool.query('SELECT * FROM "Información_Personal"');
        console.log(JSON.stringify(r2.rows, null, 2));

        console.log('\n--- DATA DUMP: Register (Upper) ---');
        const r3 = await pool.query('SELECT * FROM "Register"');
        console.log(JSON.stringify(r3.rows, null, 2));

        console.log('\n--- DATA DUMP: register (lower) ---');
        const r4 = await pool.query('SELECT * FROM register');
        console.log(JSON.stringify(r4.rows, null, 2));

    } catch (e) {
        console.error('Error:', e.message);
    } finally {
        pool.end();
    }
}

run();
