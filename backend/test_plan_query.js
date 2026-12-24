const { Pool } = require('pg');
const pool = new Pool({ database: 'novax_db', user: 'postgres', password: 'postgres12345' });

async function run() {
    try {
        const res = await pool.query(`
            SELECT u.id_plan, u.fecha_inicio_plan, p."Plan" as plan_name 
            FROM "Usuario" u 
            JOIN "Plan" p ON u.id_plan = p."Id_Plan"
            WHERE u.id_usuario = $1
        `, [1]);
        console.log(res.rows);
    } catch(e) {
        console.error(e.message);
    } finally {
        pool.end();
    }
}
run();
