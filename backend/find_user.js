const { pool } = require('./src/config/db');

async function run() {
    try {
        console.log('--- Searching for User in Register (Upper) ---');
        const r1 = await pool.query('SELECT * FROM "Register" WHERE "Email" = \'david.neira97@outlook.com\'');
        console.log(r1.rows);

        console.log('\n--- Searching for User in register (lower) ---');
        const r2 = await pool.query('SELECT * FROM register WHERE email = \'david.neira97@outlook.com\'');
        console.log(r2.rows);

        console.log('\n--- Checking all records in register (lower) ---');
        const r3 = await pool.query('SELECT * FROM register');
        console.log(r3.rows);

    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

run();
