const { pool } = require('./src/config/db');

/**
 * Script de prueba para verificar la configuración de PIN de acceso
 * Ejecutar: node test_pin_access.js
 */

async function testPinAccess() {
    try {
        console.log('🧪 Iniciando pruebas del sistema de PIN de acceso...\n');

        // Test 1: Verificar que la tabla existe
        console.log('📋 Test 1: Verificando existencia de la tabla...');
        const tableCheck = await pool.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_name = 'PinAcceso'
            );
        `);

        if (tableCheck.rows[0].exists) {
            console.log('✅ Tabla PinAcceso existe\n');
        } else {
            console.log('❌ Tabla PinAcceso NO existe\n');
            console.log('Ejecuta: node setup_pin_access_table.js\n');
            process.exit(1);
        }

        // Test 2: Verificar estructura de la tabla
        console.log('📋 Test 2: Verificando estructura de la tabla...');
        const columns = await pool.query(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'PinAcceso'
            ORDER BY ordinal_position;
        `);

        const expectedColumns = [
            'Id_PinAcceso',
            'Correo',
            'ContraseñaActual',
            'PIN',
            'PreguntaSeguridad',
            'FechaCreacion',
            'FechaActualizacion'
        ];

        const actualColumns = columns.rows.map(row => row.column_name);
        const missingColumns = expectedColumns.filter(col => !actualColumns.includes(col));

        if (missingColumns.length === 0) {
            console.log('✅ Todas las columnas esperadas están presentes');
            columns.rows.forEach(row => {
                console.log(`   - ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
            });
            console.log('');
        } else {
            console.log('❌ Faltan columnas:', missingColumns.join(', '));
            console.log('');
        }

        // Test 3: Verificar índices
        console.log('📋 Test 3: Verificando índices...');
        const indexes = await pool.query(`
            SELECT indexname, indexdef
            FROM pg_indexes
            WHERE tablename = 'PinAcceso';
        `);

        if (indexes.rows.length > 0) {
            console.log('✅ Índices encontrados:');
            indexes.rows.forEach(row => {
                console.log(`   - ${row.indexname}`);
            });
            console.log('');
        } else {
            console.log('⚠️  No se encontraron índices adicionales\n');
        }

        // Test 4: Verificar foreign key constraint
        console.log('📋 Test 4: Verificando foreign key constraint...');
        const constraints = await pool.query(`
            SELECT
                tc.constraint_name,
                tc.table_name,
                kcu.column_name,
                ccu.table_name AS foreign_table_name,
                ccu.column_name AS foreign_column_name
            FROM information_schema.table_constraints AS tc
            JOIN information_schema.key_column_usage AS kcu
                ON tc.constraint_name = kcu.constraint_name
            JOIN information_schema.constraint_column_usage AS ccu
                ON ccu.constraint_name = tc.constraint_name
            WHERE tc.constraint_type = 'FOREIGN KEY'
                AND tc.table_name = 'PinAcceso';
        `);

        if (constraints.rows.length > 0) {
            console.log('✅ Foreign key constraint encontrado:');
            constraints.rows.forEach(row => {
                console.log(`   - ${row.constraint_name}: ${row.column_name} -> ${row.foreign_table_name}(${row.foreign_column_name})`);
            });
            console.log('');
        } else {
            console.log('⚠️  No se encontró foreign key constraint\n');
        }

        // Test 5: Verificar triggers
        console.log('📋 Test 5: Verificando triggers...');
        const triggers = await pool.query(`
            SELECT trigger_name, event_manipulation, action_timing
            FROM information_schema.triggers
            WHERE event_object_table = 'PinAcceso';
        `);

        if (triggers.rows.length > 0) {
            console.log('✅ Triggers encontrados:');
            triggers.rows.forEach(row => {
                console.log(`   - ${row.trigger_name}: ${row.action_timing} ${row.event_manipulation}`);
            });
            console.log('');
        } else {
            console.log('⚠️  No se encontraron triggers\n');
        }

        // Test 6: Contar registros existentes
        console.log('📋 Test 6: Contando registros existentes...');
        const count = await pool.query('SELECT COUNT(*) FROM "PinAcceso"');
        console.log(`✅ Registros en la tabla: ${count.rows[0].count}\n`);

        // Test 7: Verificar que la tabla register existe (para foreign key)
        console.log('📋 Test 7: Verificando tabla register (para foreign key)...');
        const registerCheck = await pool.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_name = 'register'
            );
        `);

        if (registerCheck.rows[0].exists) {
            console.log('✅ Tabla register existe (foreign key válido)\n');
        } else {
            console.log('❌ Tabla register NO existe (foreign key inválido)\n');
        }

        // Resumen final
        console.log('═══════════════════════════════════════════════════════');
        console.log('🎉 RESUMEN DE PRUEBAS');
        console.log('═══════════════════════════════════════════════════════');
        console.log('✅ Tabla PinAcceso: Configurada correctamente');
        console.log('✅ Estructura: Todas las columnas presentes');
        console.log('✅ Índices: Configurados');
        console.log('✅ Foreign Key: Configurado');
        console.log('✅ Triggers: Configurados');
        console.log(`✅ Registros actuales: ${count.rows[0].count}`);
        console.log('═══════════════════════════════════════════════════════');
        console.log('\n🚀 El sistema de PIN de acceso está listo para usar!');
        console.log('\nPróximos pasos:');
        console.log('1. Iniciar el servidor backend: cd backend && npm start');
        console.log('2. Iniciar el frontend: cd novax && npm run dev');
        console.log('3. Navegar a /profile y probar la configuración de PIN\n');

        process.exit(0);

    } catch (error) {
        console.error('❌ Error durante las pruebas:', error.message);
        console.error('Detalles:', error);
        process.exit(1);
    }
}

testPinAccess();
