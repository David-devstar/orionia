const { pool } = require('./src/config/db');
const fs = require('fs');
const path = require('path');

/**
 * Script para crear la tabla PinAcceso en la base de datos
 * Ejecutar: node setup_pin_access_table.js
 */

async function setupPinAccessTable() {
    try {
        console.log('🔧 Iniciando configuración de tabla PinAcceso...');

        // Leer el archivo SQL
        const sqlPath = path.join(__dirname, 'create_pin_access_table.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        // Ejecutar el script SQL
        await pool.query(sql);

        console.log('✅ Tabla PinAcceso creada exitosamente');
        console.log('✅ Índices creados');
        console.log('✅ Triggers configurados');
        console.log('✅ Foreign key constraint aplicado');

        // Verificar que la tabla existe
        const result = await pool.query(`
            SELECT table_name, column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'PinAcceso'
            ORDER BY ordinal_position
        `);

        console.log('\n📋 Estructura de la tabla PinAcceso:');
        result.rows.forEach(row => {
            console.log(`   - ${row.column_name}: ${row.data_type}`);
        });

        console.log('\n🎉 Configuración completada exitosamente');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error al configurar la tabla PinAcceso:', error.message);
        console.error('Detalles:', error);
        process.exit(1);
    }
}

setupPinAccessTable();
