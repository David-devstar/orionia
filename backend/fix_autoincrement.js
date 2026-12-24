const { pool } = require('./src/config/db');

async function migrate() {
    try {
        console.log("Fixing CambiarCorreo table to make Id_CambiarCorreo autoincrement...");
        
        // 1. Crear la secuencia
        await pool.query('CREATE SEQUENCE IF NOT EXISTS cambiar_correo_id_seq');
        
        // 2. Establecer la secuencia como valor por defecto
        await pool.query('ALTER TABLE "CambiarCorreo" ALTER COLUMN "Id_CambiarCorreo" SET DEFAULT nextval(\'cambiar_correo_id_seq\')');
        
        // 3. Sincronizar el valor de la secuencia con el máximo ID actual
        await pool.query('SELECT setval(\'cambiar_correo_id_seq\', COALESCE((SELECT MAX("Id_CambiarCorreo") FROM "CambiarCorreo"), 0) + 1)');
        
        console.log("Successfully fixed Id_CambiarCorreo autoincrement!");
    } catch(e) {
        console.error("Migration failed:", e.message);
        console.error(e);
    } finally {
        process.exit(0);
    }
}
migrate();
