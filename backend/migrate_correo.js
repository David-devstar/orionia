const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'novax_db',
    user: 'postgres',
    password: 'postgres12345'
});

const migrate = async () => {
    try {
        const client = await pool.connect();
        
        console.log('--- Altering table "Correo" ---');
        
        await client.query(`
            ALTER TABLE "Correo" 
            ADD COLUMN IF NOT EXISTS "Remitente" TEXT,
            ADD COLUMN IF NOT EXISTS "EsDestacado" BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS "EsBorrador" BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS "EsArchivado" BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS "EsPapelera" BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS "Leido" BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        `);
        
        console.log('✅ Columns added successfully');
        
        client.release();
        process.exit(0);
    } catch (err) {
        console.error('❌ Error during migration:', err);
        process.exit(1);
    }
};

migrate();
