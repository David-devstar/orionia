const { pool } = require('./src/config/db');
const fs = require('fs');
const path = require('path');

async function migrateCartTables() {
    try {
        console.log('🚀 Iniciando migración de tablas de carrito...');

        // Leer el archivo SQL
        const sqlFile = path.join(__dirname, 'create_cart_table.sql');
        const sql = fs.readFileSync(sqlFile, 'utf8');

        // Ejecutar la migración
        await pool.query(sql);

        console.log('✅ Migración completada exitosamente');
        console.log('📊 Tablas creadas:');
        console.log('   - carrito (carrito de compras por usuario)');
        console.log('   - favoritos (productos favoritos por usuario)');
        console.log('   - índices para mejor rendimiento');

        // Verificar que las tablas se crearon
        const result = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('carrito', 'favoritos')
            ORDER BY table_name
        `);

        console.log('🔍 Tablas verificadas:', result.rows.map(row => row.table_name));

        process.exit(0);
    } catch (error) {
        console.error('❌ Error en la migración:', error);
        process.exit(1);
    }
}

// Ejecutar migración
migrateCartTables();