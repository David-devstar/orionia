const { pool } = require('./src/config/db');

async function fixConstraints() {
    try {
        console.log('--- Applying SQL Fixes ---');

        // 1. Ensure Usuario.Id_Usuario is unique
        await pool.query(`
            ALTER TABLE "Usuario" DROP CONSTRAINT IF EXISTS usuario_id_usuario_unique;
            ALTER TABLE "Usuario" ADD CONSTRAINT usuario_id_usuario_unique UNIQUE ("Id_Usuario");
        `);
        console.log('✅ Added UNIQUE constraint to "Usuario"."Id_Usuario"');

        // 2. Ensure informacion_personal.user_id is unique
        await pool.query(`
            ALTER TABLE informacion_personal DROP CONSTRAINT IF EXISTS info_personal_user_id_unique;
            ALTER TABLE informacion_personal ADD CONSTRAINT info_personal_user_id_unique UNIQUE (user_id);
        `);
        console.log('✅ Added UNIQUE constraint to "informacion_personal"."user_id"');

        console.log('--- Done ---');
    } catch (err) {
        console.error('❌ Error applying fixes:', err.message);
    } finally {
        await pool.end();
    }
}

fixConstraints();
