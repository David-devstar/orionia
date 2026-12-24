const { pool } = require('./src/config/db');

async function run() {
    try {
        const res = await pool.query('SELECT * FROM "Información_Personal"');
        console.log('--- DATA IN Información_Personal ---');
        console.log(res.rows);
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

run();
