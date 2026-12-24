const { pool } = require('./src/config/db');

async function check() {
    try {
        const res = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
        console.log('Tables in public schema:', res.rows.map(r => r.table_name).join(', '));

        const catCheck = await pool.query("SELECT * FROM information_schema.columns WHERE table_name = 'Categoria'");
        if (catCheck.rows.length > 0) {
            console.log('✅ Table Categoria exists');
            console.log('Columns:', catCheck.rows.map(c => c.column_name).join(', '));
        } else {
            // Check case sensitive
            const catCheck2 = await pool.query("SELECT * FROM information_schema.columns WHERE table_name = 'Categoria'");
            console.log('❌ Table Categoria NOT found');
        }
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        process.exit();
    }
}

check();
