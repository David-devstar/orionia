const { Pool } = require('pg');
const pool = new Pool({ database: 'novax_db', user: 'postgres', password: 'postgres12345' });

async function updateDB() {
    const client = await pool.connect();
    try {
        console.log("Adding columns to Usuario...");
        try {
            await client.query(`ALTER TABLE "Usuario" ADD COLUMN id_plan INTEGER DEFAULT 1`);
            console.log("Added id_plan to Usuario");
        } catch(e) { console.log(e.message) }

        try {
            await client.query(`ALTER TABLE "Usuario" ADD COLUMN fecha_inicio_plan TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);
            console.log("Added fecha_inicio_plan to Usuario");
        } catch(e) { console.log(e.message) }

        console.log("Checking Plan table...");
        const planQuery = await client.query(`SELECT * FROM "Plan"`);
        if (planQuery.rows.length === 0) {
            console.log("Inserting default plans...");
            await client.query(`INSERT INTO "Plan" ("Id_Plan", "Plan") VALUES (1, 'Starter')`);
            await client.query(`INSERT INTO "Plan" ("Id_Plan", "Plan") VALUES (2, 'Pro')`);
            await client.query(`INSERT INTO "Plan" ("Id_Plan", "Plan") VALUES (3, 'Team')`);
        } else {
            console.log("Plans already exist");
        }
    } catch(e) {
        console.error(e);
    } finally {
        client.release();
        pool.end();
    }
}
updateDB();
