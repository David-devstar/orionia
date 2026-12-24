const { pool } = require('./src/config/db');

async function run() {
    try {
        console.log('--- TABLES ---');
        const tables = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
        console.log(tables.rows.map(r => r.table_name).join(', '));

        const targetTables = ['OlvidarContraseña', 'Register', 'Información_Persona', 'informacion_personal', 'informacion_persona'];

        for (const table of targetTables) {
            console.log(`\n--- COLUMNS FOR [${table}] ---`);
            const columns = await pool.query(
                "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1",
                [table]
            );

            if (columns.rows.length === 0) {
                // Try lowercase
                const lowerColumns = await pool.query(
                    "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1",
                    [table.toLowerCase()]
                );
                if (lowerColumns.rows.length > 0) {
                    console.log(`(Found as lowercase: ${table.toLowerCase()})`);
                    lowerColumns.rows.forEach(c => console.log(`  ${c.column_name}: ${c.data_type}`));
                } else {
                    console.log('NOT FOUND');
                }
            } else {
                columns.rows.forEach(c => console.log(`  ${c.column_name}: ${c.data_type}`));
            }
        }
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

run();
