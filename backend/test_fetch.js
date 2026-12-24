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
    const res = await pool.query('SELECT * FROM "ServicioCliente"');
    console.log(JSON.stringify(res.rows, null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    pool.end();
  }
}
run();
