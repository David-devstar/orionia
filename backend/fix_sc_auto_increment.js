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
    // 1. Create a sequence if it doesn't exist
    await pool.query('CREATE SEQUENCE IF NOT EXISTS "ServicioCliente_Id_seq";');
    
    // 2. Set the default value of the column to use the sequence
    await pool.query('ALTER TABLE "ServicioCliente" ALTER COLUMN "Id_ServicioCliente" SET DEFAULT nextval(\'"ServicioCliente_Id_seq"\');');
    
    // 3. Update the sequence to the maximum existing ID (if any)
    await pool.query('SELECT setval(\'"ServicioCliente_Id_seq"\', COALESCE((SELECT MAX("Id_ServicioCliente") + 1 FROM "ServicioCliente"), 1), false);');
    
    console.log("Auto-increment fixed successfully.");
  } catch (e) {
    console.error("ERROR:", e.message);
  } finally {
    pool.end();
  }
}
run();
