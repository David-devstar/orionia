const { pool } = require('./src/config/db');
const fs = require('fs');

async function check() {
    try {
        const res = await pool.query(`
            SELECT table_name, column_name, data_type 
            FROM information_schema.columns 
            WHERE table_schema = 'public'
            ORDER BY table_name, ordinal_position
        `);

        let output = '--- FULL DB SCHEMA ---\n';
        let currentTable = '';

        res.rows.forEach(row => {
            if (row.table_name !== currentTable) {
                currentTable = row.table_name;
                output += `\nTable: ${currentTable}\n`;
            }
            output += `  - ${row.column_name} (${row.data_type})\n`;
        });

        fs.writeFileSync('db_full_report.txt', output);
        console.log('✅ Report generated in db_full_report.txt');
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

check();
