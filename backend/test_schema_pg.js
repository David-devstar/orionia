const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'novax_db',
  password: 'postgres12345',
  port: 5432,
});

async function checkSchema() {
  try {
    const res = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'ServicioCliente' OR table_name = 'serviciocliente' OR table_name = 'servicio_cliente' OR table_name = 'Servicio_Cliente'");
    console.log("Schema columns:", res.rows);
  } catch (e) {
    console.error("Error:", e);
  } finally {
    await pool.end();
  }
}
checkSchema();
