const { pool } = require('./src/config/db');

async function check() {
    try {
        const tables = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log('--- ALL TABLES ---');
        console.log(tables.rows.map(r => r.table_name));

        const columns = await pool.query(`
            SELECT table_name, column_name, data_type 
            FROM information_schema.columns 
            WHERE table_schema = 'public' AND (table_name = 'OlvidarContraseña' OR table_name = 'olvidarcontraseña')
        `);
        console.log('\n--- COLUMNS FOR OlvidarContraseña ---');
        columns.rows.forEach(c => console.log(`${c.column_name}: ${c.data_type}`));
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

check();
