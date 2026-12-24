const express = require('express');
const router = express.Router();
const { getSessionConfig, updateSessionConfig } = require('../controllers/sessionExpiration.controller');
const verifyToken = require('../middleware/auth.middleware');

/**
 * Rutas para la configuración de expiración de sesión
 * Todas las rutas requieren autenticación (verifyToken)
 */

// GET /api/session-expiration - Obtener configuración actual
router.get('/', verifyToken, getSessionConfig);

// PUT /api/session-expiration - Actualizar configuración
router.put('/', verifyToken, updateSessionConfig);

module.exports = router;
