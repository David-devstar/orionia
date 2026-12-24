const { pool } = require('./src/config/db');

async function listColumns() {
    try {
        const fs = require('fs');
        let output = '';
        const tables = ['favoritos', 'carrito'];
        for (const table of tables) {
            const result = await pool.query(`
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = $1
            `, [table]);
            output += `--- TABLE: ${table} ---\n`;
            result.rows.forEach(row => {
                output += `  > ${row.column_name}: ${row.data_type}\n`;
            });
            output += '\n';
        }
        fs.writeFileSync('schema_results.txt', output);
        console.log('Results written to schema_results.txt');

        // Also check some data
        const dataResult = await pool.query('SELECT producto_id FROM favoritos LIMIT 5');
        console.log('\nSAMPLE producto_id DATA:');
        dataResult.rows.forEach(row => {
            console.log(`- ${row.producto_id} (Type: ${typeof row.producto_id})`);
        });

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

listColumns();
