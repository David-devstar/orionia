const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Configuración de conexión a PostgreSQL
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'novax',
    password: process.env.DB_PASSWORD || 'Orin123456789**',
    port: process.env.DB_PORT || 5432
});

async function setupTable() {
    try {
        console.log('🔄 Conectando a la base de datos...');

        // Leer el archivo SQL
        const sqlFilePath = path.join(__dirname, 'create_session_expiration_table.sql');
        const sql = fs.readFileSync(sqlFilePath, 'utf8');

        // Ejecutar el SQL
        await pool.query(sql);

        console.log('✅ Tabla expiracion_sesion creada exitosamente con su trigger y función.');
        console.log('✅ Configuración por defecto: 15 minutos de inactividad, 60 segundos de advertencia.');

        // Verificar la estructura de la tabla
        const result = await pool.query(`
            SELECT column_name, data_type, column_default 
            FROM information_schema.columns 
            WHERE table_name = 'expiracion_sesion'
            ORDER BY ordinal_position;
        `);

        console.log('\n📋 Estructura de la tabla:');
        result.rows.forEach(row => {
            console.log(`  - ${row.column_name}: ${row.data_type}${row.column_default ? ` (default: ${row.column_default})` : ''}`);
        });

    } catch (error) {
        console.error('❌ Error al crear la tabla:', error.message);
        console.error(error);
    } finally {
        await pool.end();
    }
}

setupTable();
