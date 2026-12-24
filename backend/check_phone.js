const { pool } = require('./src/config/db');

async function run() {
    const phoneNumber = '3203652091';
    try {
        console.log(`--- Searching for phone: ${phoneNumber} ---`);

        // Check lowercase table
        try {
            const r1 = await pool.query("SELECT email, telefono FROM informacion_personal WHERE telefono = $1", [phoneNumber]);
            console.log('informacion_personal (lower):Found', r1.rows.length, 'records');
            if (r1.rows.length > 0) console.log(r1.rows);
        } catch (e) {
            console.log('Error querying informacion_personal:', e.message);
        }

        // Check Upper/Accent table
        try {
            const r2 = await pool.query('SELECT "Email", "Telefono" FROM "Información_Personal" WHERE "Telefono"::text = $1', [phoneNumber]);
            console.log('Información_Personal (Upper/Accent):Found', r2.rows.length, 'records');
            if (r2.rows.length > 0) console.log(r2.rows);
        } catch (e) {
            console.log('Error querying Información_Personal:', e.message);
        }

        // Check Register table just in case it has a telefono column
        try {
            const r3 = await pool.query('SELECT email FROM register WHERE email IN (SELECT email FROM informacion_personal WHERE telefono = $1)', [phoneNumber]);
            console.log('Link register-informacion_personal:', r3.rows.length, 'matches');
        } catch (e) {
            console.log('Error checking linkage:', e.message);
        }

    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

run();
