const fs = require('fs');
const path = require('path');
const { pool } = require('./src/config/db');

const runMigration = async () => {
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'add_user_id_to_crearproducto.sql'), 'utf8');
        await pool.query(sql);
        console.log('Migration executed successfully: "user_id" column added to "CrearProducto" table.');
    } catch (error) {
        console.error('Error running migration:', error);
    } finally {
        pool.end();
    }
};

runMigration();
