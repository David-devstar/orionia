const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function main() {
    try {
        console.log('--- Columns: producto ---');
        const r1 = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'producto'");
        r1.rows.forEach(c => console.log(c.column_name + ' (' + c.data_type + ')'));

        console.log('\n--- Columns: CrearProducto ---');
        const r2 = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'CrearProducto'");
        r2.rows.forEach(c => console.log(c.column_name + ' (' + c.data_type + ')'));
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
main();
