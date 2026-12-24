const { pool } = require('./src/config/db');

async function addPhotoColumn() {
    try {
        console.log('🔧 Agregando columna foto_perfil a la tabla informacion_personal...');

        // Agregar columna si no existe
        await pool.query(`
            ALTER TABLE informacion_personal 
            ADD COLUMN IF NOT EXISTS foto_perfil TEXT;
        `);

        console.log('✅ Columna foto_perfil agregada exitosamente');

        // Verificar columnas
        const result = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'informacion_personal'
            ORDER BY ordinal_position;
        `);

        console.log('\n📋 Columnas de la tabla informacion_personal:');
        result.rows.forEach(row => {
            console.log(`  - ${row.column_name}: ${row.data_type}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error al agregar columna:', error);
        process.exit(1);
    }
}

addPhotoColumn();
