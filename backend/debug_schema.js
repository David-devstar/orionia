const { pool } = require('./src/config/db');
const fs = require('fs');

async function checkSchema() {
    try {
        const res = await pool.query("SELECT * FROM producto LIMIT 1");
        const schema = {
            producto_columns: Object.keys(res.rows[0] || {}),
        };

        const categories = await pool.query('SELECT * FROM "Categoria" LIMIT 1');
        schema.categoria_columns = Object.keys(categories.rows[0] || {});

        fs.writeFileSync('schema_debug.json', JSON.stringify(schema, null, 2));
        console.log('Schema results saved to schema_debug.json');

    } catch (err) {
        console.error('Error checking schema:', err.message);
    } finally {
        await pool.end();
    }
}

checkSchema();
