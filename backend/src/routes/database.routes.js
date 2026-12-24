const express = require('express');
const router = express.Router();
const { initializeDatabase, checkTables } = require('../controllers/database.controller');

// POST /api/database/init - Inicializar base de datos
router.post('/init', initializeDatabase);

// GET /api/database/tables - Verificar estructura de tablas
router.get('/tables', checkTables);

module.exports = router;