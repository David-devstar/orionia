const { pool } = require('./src/config/db');

async function fix() {
    try {
        console.log('🔄 Making "Correo" and "Celular" columns nullable...');
        await pool.query('ALTER TABLE "OlvidarContraseña" ALTER COLUMN "Correo" DROP NOT NULL');
        await pool.query('ALTER TABLE "OlvidarContraseña" ALTER COLUMN "Celular" DROP NOT NULL');
        console.log('✅ Success! Columns are now nullable.');
    } catch (e) {
        console.error('❌ Error:', e.message);
    } finally {
        pool.end();
    }
}

fix();
