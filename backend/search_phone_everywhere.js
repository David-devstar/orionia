const { pool } = require('./src/config/db');

async function run() {
    try {
        const columns = await pool.query(`
            SELECT table_name, column_name 
            FROM information_schema.columns 
            WHERE table_schema = 'public' 
            AND (column_name ILIKE '%telefono%' OR column_name ILIKE '%celular%' OR column_name ILIKE '%phone%')
        `);

        console.log('--- TABLES WITH PHONE COLUMNS ---');
        for (const col of columns.rows) {
            try {
                const res = await pool.query(`SELECT * FROM "${col.table_name}"`);
                if (res.rows.length > 0) {
                    console.log(`Table: ${col.table_name} | Column: ${col.column_name}`);
                    console.log(res.rows);
                }
            } catch (e) {
                // Ignore errors (like table not found)
            }
        }
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

run();
