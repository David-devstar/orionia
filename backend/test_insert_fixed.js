const { pool } = require('./src/config/db');

async function check() {
    try {
        console.log('Attempting manual insert with fix...');
        const res = await pool.query(
            `INSERT INTO "Correo" ("Destino", "Asunto", "Categoria", "Descripcion", "Remitente", "Leido", "Imagen", "Archivo") 
             VALUES ($1, $2, $3, $4, $5, false, '', '') RETURNING *`,
            ['test@orionia.com', 'Manual Test Fixed', 'Servicios', 'Test body fixed', 'system@orionia.com']
        );
        console.log('Insert success:', res.rows[0]);
    } catch(e) {
        console.error('Insert error:', e);
    } finally {
        process.exit(0);
    }
}
check();
