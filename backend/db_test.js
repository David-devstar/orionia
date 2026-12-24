const { Pool } = require('pg');
const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'novax_db',
    user: 'postgres',
    password: 'postgres12345'
});

async function main() {
    try {
        const client = await pool.connect();
        
        console.log("Checking Plan table:");
        const planQuery = await client.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'plan' OR table_name = 'Plan'
        `);
        console.log(planQuery.rows);

        console.log("\nChecking Usuarios table for plan references:");
        const userQuery = await client.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'usuarios' OR table_name = 'Usuarios'
        `);
        console.log(userQuery.rows);

        client.release();
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

main();
