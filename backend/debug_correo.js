const { pool } = require('./src/config/db');

async function debug() {
    try {
        const query = `
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'Correo';
            `;
        const res = await pool.query(query);
        console.log("Columns:", JSON.stringify(res.rows, null, 2));
        
        // Let's try to insert a dummy row and catch the exact error
        try {
            await pool.query(`INSERT INTO "Correo" ("Destino", "Asunto", "Categoria", "Imagen", "Descripcion", "Archivo") VALUES ('a', 'b', 'c', 'd', 'e', 'f')`);
            console.log("Insert success!");
            await pool.query(`DELETE FROM "Correo" WHERE "Destino" = 'a'`);
        } catch(e) {
            console.log("Insert error details:", e.message);
        }
        
    } catch(e) {
        console.error("error", e);
    } finally {
        process.exit();
    }
}
debug();
