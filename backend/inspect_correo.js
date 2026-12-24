const { pool } = require('./src/config/db');

async function inspect() {
    try {
        console.log('--- Inspecting Correo Table ---');
        const query = `
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'Correo';
        `;
        const res = await pool.query(query);
        console.table(res.rows);
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

inspect();
