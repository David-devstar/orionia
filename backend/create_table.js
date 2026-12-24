const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'novax_db',
    user: 'postgres',
    password: 'postgres12345'
});

async function createTable() {
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'create_table.sql'), 'utf8');
        await pool.query(sql);
        console.log('✅ Tabla informacion_personal creada exitosamente');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error al crear la tabla:', error.message);
        process.exit(1);
    }
}

createTable();
