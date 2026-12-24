const { Pool } = require('pg');
const pool = new Pool({ database: 'novax_db', user: 'postgres', password: 'postgres12345' });
pool.query(`SELECT table_name FROM information_schema.tables WHERE table_schema='public'`).then(res => {
    console.log(res.rows.map(r => r.table_name));
    pool.end();
});
