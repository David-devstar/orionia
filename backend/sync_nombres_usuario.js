// Script para poblar el campo NombreUsuario en la tabla Usuario usando los datos de la tabla register
const { pool } = require('./src/config/db');

async function syncNombreUsuario() {
  try {
    const result = await pool.query(
      'UPDATE "Usuario" u SET "NombreUsuario" = r.nombre_completo FROM register r WHERE u."Id_Usuario" = r.id'
    );
    console.log('Nombres sincronizados correctamente:', result.rowCount);
  } catch (error) {
    console.error('Error al sincronizar nombres:', error);
  } finally {
    pool.end();
  }
}

syncNombreUsuario();
