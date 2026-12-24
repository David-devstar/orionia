const { pool } = require('./db');

const migrateUserSettings = async () => {
    const client = await pool.connect();
    try {
        console.log('🔄 Starting migration: Creating user_panel_settings table...');

        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS user_panel_settings (
                id SERIAL PRIMARY KEY,
                user_id INTEGER UNIQUE REFERENCES register(id) ON DELETE CASCADE,
                card_states JSONB NOT NULL DEFAULT '{}',
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;

        await client.query(createTableQuery);
        console.log('✅ Success: user_panel_settings table is ready.');

    } catch (err) {
        console.error('❌ Migration failed:', err.message);
    } finally {
        client.release();
    }
};

if (require.main === module) {
    migrateUserSettings().then(() => process.exit());
}

module.exports = migrateUserSettings;
