const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('postgres://postgres:1234@localhost:5432/postgres', {
  logging: false
});

async function run() {
  try {
    const res = await sequelize.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'ServicioCliente'`);
    console.log("Columns:", res[0]);
  } catch (err) {
    console.error(err);
  } finally {
    await sequelize.close();
  }
}
run();
