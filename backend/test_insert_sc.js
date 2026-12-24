const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'novax_db',
  password: 'postgres12345',
  port: 5432,
});

async function run() {
  try {
    const query = `
        INSERT INTO "ServicioCliente" ("Tipo_Solicitud", "Archivo", "Fecha_Servicio", "Hora_Servicio", "Estado_Servicio", "Nombre_Solicitante")
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *;
    `;
    const values = ['Test', '[]', '2023-10-10', '10:00:00', 'Pendiente', 'Test User'];
    const res = await pool.query(query, values);
    console.log("INSERT SUCCESS:", res.rows[0]);
  } catch (e) {
    console.error("INSERT ERROR:", e.message);
  } finally {
    pool.end();
  }
}
run();
