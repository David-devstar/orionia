const { pool } = require('./src/config/db');
const fs = require('fs');

async function debug() {
    let out = '';
    try {
        const query = `
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'Correo';
            `;
        const res = await pool.query(query);
        out += "Columns:\n" + JSON.stringify(res.rows, null, 2) + "\n\n";
        
        try {
            await pool.query(`INSERT INTO "Correo" ("Destino", "Asunto", "Categoria", "Imagen", "Descripcion", "Archivo") VALUES ('a', 'b', 'c', 'd', 'e', 'f')`);
            out += "Insert success!\n";
            await pool.query(`DELETE FROM "Correo" WHERE "Destino" = 'a'`);
        } catch(e) {
            out += "Insert error details:\n" + e.message + "\n";
        }
    } catch(e) {
        out += "error\n" + e.message;
    } finally {
        fs.writeFileSync('debug_out8.txt', out, 'utf8');
        process.exit();
    }
}
debug();
