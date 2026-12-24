const { pool } = require('./src/config/db');

async function fixSchema() {
    try {
        console.log('Applying auto-increment fix to Id_Categoria...');

        // 1. Create sequence
        await pool.query('CREATE SEQUENCE IF NOT EXISTS "Categoria_Id_Categoria_seq"');

        // 2. Set default to nextval of that sequence
        await pool.query('ALTER TABLE "Categoria" ALTER COLUMN "Id_Categoria" SET DEFAULT nextval(\'"Categoria_Id_Categoria_seq"\'::regclass)');

        // 3. Sync sequence with existing data (if any, though it's empty now)
        await pool.query('SELECT setval(\'"Categoria_Id_Categoria_seq"\', COALESCE((SELECT MAX("Id_Categoria") FROM "Categoria"), 0) + 1, false)');

        console.log('✅ DATABASE FIX APPLIED');

        // Test insertion without ID
        const res = await pool.query('INSERT INTO "Categoria" ("NombreCategoria") VALUES ($1) RETURNING *', ['Auto-Test-' + Date.now()]);
        console.log('INSERT SUCCESS WITH AUTO-INCREMENT:', JSON.stringify(res.rows[0]));

        // Cleanup
        await pool.query('DELETE FROM "Categoria" WHERE "Id_Categoria" = $1', [res.rows[0].Id_Categoria]);

    } catch (e) {
        console.error('ERROR APPLYING FIX:', e.message);
        if (e.detail) console.log('DETAIL:', e.detail);
    } finally {
        pool.end();
    }
}

fixSchema();
