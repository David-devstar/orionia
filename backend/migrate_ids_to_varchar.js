const { pool } = require('./src/config/db');

async function migrate() {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        console.log('Altering favoritos table...');
        await client.query('ALTER TABLE favoritos ALTER COLUMN producto_id TYPE VARCHAR(255)');

        console.log('Altering carrito table...');
        await client.query('ALTER TABLE carrito ALTER COLUMN producto_id TYPE VARCHAR(255)');

        await client.query('COMMIT');
        console.log('Migration successful!');
        process.exit(0);
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Migration failed:', err);
        process.exit(1);
    } finally {
        client.release();
    }
}

migrate();
