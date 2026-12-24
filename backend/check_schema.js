const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'novax_db',
    user: 'postgres',
    password: 'postgres12345'
});

const checkSchema = async () => {
    try {
        const client = await pool.connect();
        const result = await client.query(`
            SELECT table_name, column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name IN ('Correo', 'register', 'iniciar_sesion')
            ORDER BY table_name, ordinal_position
        `);
        console.log('--- Database Schema ---');
        console.log(JSON.stringify(result.rows, null, 2));
        client.release();
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

checkSchema();
