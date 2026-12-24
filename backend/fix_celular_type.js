const { pool } = require('./src/config/db');

async function fix() {
    try {
        console.log('🔄 Changing "Celular" column type to VARCHAR...');
        await pool.query('ALTER TABLE "OlvidarContraseña" ALTER COLUMN "Celular" TYPE VARCHAR(50)');
        console.log('✅ Success!');
    } catch (e) {
        console.error('❌ Error:', e.message);
    } finally {
        pool.end();
    }
}

fix();
