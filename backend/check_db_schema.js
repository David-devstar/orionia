const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URI,
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'novax_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres12345',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function checkTables() {
    try {
        const client = await pool.connect();

        console.log('--- ALL Tables ---');
        const resTables = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        resTables.rows.forEach(row => console.log(`Table: ${row.table_name}`));

        console.log('\n--- Searching for Producto columns ---');
        const resSchema = await client.query(`
            SELECT table_name, column_name, data_type 
            FROM information_schema.columns 
            WHERE table_schema = 'public' AND table_name ILIKE '%product%'
        `);

        resSchema.rows.forEach(row => {
            console.log(`${row.table_name}.${row.column_name} (${row.data_type})`);
        });

        client.release();
    } catch (err) {
        console.error('Connection error:', err);
    } finally {
        pool.end();
    }
}

checkTables();
