const { pool } = require('./src/config/db');

async function updateSchema() {
    try {
        console.log('🔄 Checking and updating schema for table: OlvidarContraseña...');

        // Add columns if they don't exist
        await pool.query(`
            ALTER TABLE "OlvidarContraseña" 
            ADD COLUMN IF NOT EXISTS codigo VARCHAR(10),
            ADD COLUMN IF NOT EXISTS expiracion TIMESTAMP,
            ADD COLUMN IF NOT EXISTS utilizado BOOLEAN DEFAULT FALSE
        `);

        // Check if there's a reference to register table
        const res = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'OlvidarContraseña' AND column_name = 'user_id'
        `);

        if (res.rows.length === 0) {
            console.log('Adding user_id foreign key...');
            await pool.query(`
                ALTER TABLE "OlvidarContraseña" 
                ADD COLUMN user_id INTEGER REFERENCES register(id) ON DELETE CASCADE
            `);
        }

        console.log('✅ Schema updated successfully');
    } catch (e) {
        console.error('❌ Error updating schema:', e.message);
    } finally {
        pool.end();
    }
}

updateSchema();
