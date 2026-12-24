const { pool } = require('./src/config/db');

async function inspectSchema() {
    try {
        console.log('--- Inspecting Table: carrito ---');
        const cartCols = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'carrito'");
        console.log('Columns:', cartCols.rows);

        console.log('\n--- Inspecting Table: favoritos ---');
        const favCols = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'favoritos'");
        console.log('Columns:', favCols.rows);

        console.log('\n--- Checking for Triggers ---');
        const triggers = await pool.query("SELECT trigger_name, event_manipulation, event_object_table, action_statement FROM information_schema.triggers");
        console.log('Triggers:', triggers.rows);

        console.log('\n--- Checking for Shared Sequences in Defaults ---');
        const defaults = await pool.query("SELECT table_name, column_name, column_default FROM information_schema.columns WHERE column_default LIKE '%nextval%'");
        console.log('Sequences:', defaults.rows);

    } catch (err) {
        console.error('Error during inspection:', err);
    } finally {
        await pool.end();
    }
}

inspectSchema();
