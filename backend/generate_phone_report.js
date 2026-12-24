const { pool } = require('./src/config/db');
const fs = require('fs');

async function run() {
    try {
        let output = '';

        output += '--- DATA DUMP: informacion_personal (lower) ---\n';
        const r1 = await pool.query('SELECT * FROM informacion_personal');
        output += JSON.stringify(r1.rows, null, 2) + '\n\n';

        output += '--- DATA DUMP: Información_Personal (Upper/Accent) ---\n';
        const r2 = await pool.query('SELECT * FROM "Información_Personal"');
        output += JSON.stringify(r2.rows, null, 2) + '\n\n';

        fs.writeFileSync('phone_data_report.txt', output);
        console.log('✅ Generated phone_data_report.txt');

    } catch (e) {
        console.error('Error:', e.message);
    } finally {
        pool.end();
    }
}

run();
