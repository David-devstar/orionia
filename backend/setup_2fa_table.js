const { pool } = require('./src/config/db');
const fs = require('fs');
const path = require('path');

/**
 * Script para crear la tabla ActivacionPasos en la base de datos
 * Ejecutar: node setup_2fa_table.js
 */

async function setup2FATable() {
    try {
        console.log('🔧 Iniciando configuración de tabla ActivacionPasos (2FA)...');

        // Leer el archivo SQL
        const sqlPath = path.join(__dirname, 'create_2fa_table.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        // Ejecutar el script SQL
        await pool.query(sql);

        console.log('✅ Tabla activacion_pasos creada exitosamente');
        console.log('✅ Índices creados');
        console.log('✅ Triggers configurados');
        console.log('✅ Foreign key constraint aplicado');

        // Verificar que la tabla existe
        const result = await pool.query(`
            SELECT table_name, column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'activacion_pasos'
            ORDER BY ordinal_position
        `);

        console.log('\n📋 Estructura de la tabla activacion_pasos:');
        result.rows.forEach(row => {
            console.log(`   - ${row.column_name}: ${row.data_type}`);
        });

        console.log('\n🎉 Configuración de 2FA completada exitosamente');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error al configurar la tabla activacion_pasos:', error.message);
        console.error('Detalles:', error);
        process.exit(1);
    }
}

setup2FATable();
