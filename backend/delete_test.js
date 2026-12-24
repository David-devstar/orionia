const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'novax_db',
  password: 'postgres12345',
  port: 5432,
});

pool.query("DELETE FROM \"ServicioCliente\" WHERE \"Tipo_Solicitud\" = 'Test'").then(() => pool.end());
