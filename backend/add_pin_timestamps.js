const { pool } = require('./src/config/db');

/**
 * Script para agregar columnas de timestamp a la tabla PinAcceso
 * Ejecutar: node add_pin_timestamps.js
 */

async function addTimestamps() {
    try {
        console.log('🔧 Agregando columnas de timestamp a PinAcceso...');

        // Verificar si las columnas ya existen
        const checkColumns = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'PinAcceso' 
            AND column_name IN ('FechaCreacion', 'FechaActualizacion')
        `);

        const existingColumns = checkColumns.rows.map(row => row.column_name);

        // Agregar FechaCreacion si no existe
        if (!existingColumns.includes('FechaCreacion')) {
            await pool.query(`
                ALTER TABLE "PinAcceso" 
                ADD COLUMN "FechaCreacion" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            `);
            console.log('✅ Columna FechaCreacion agregada');
        } else {
            console.log('ℹ️  Columna FechaCreacion ya existe');
        }

        // Agregar FechaActualizacion si no existe
        if (!existingColumns.includes('FechaActualizacion')) {
            await pool.query(`
                ALTER TABLE "PinAcceso" 
                ADD COLUMN "FechaActualizacion" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            `);
            console.log('✅ Columna FechaActualizacion agregada');
        } else {
            console.log('ℹ️  Columna FechaActualizacion ya existe');
        }

        // Verificar el resultado
        const finalCheck = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'PinAcceso'
            ORDER BY ordinal_position
        `);

        console.log('\n📋 Estructura final de la tabla PinAcceso:');
        finalCheck.rows.forEach(row => {
            console.log(`   - ${row.column_name}: ${row.data_type}`);
        });

        console.log('\n🎉 Columnas de timestamp agregadas exitosamente');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error al agregar timestamps:', error.message);
        console.error('Detalles:', error);
        process.exit(1);
    }
}

addTimestamps();
