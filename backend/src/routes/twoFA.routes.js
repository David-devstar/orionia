const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth.middleware');
const {
    setup2FA,
    activate2FA,
    verify2FA,
    get2FAStatus,
    disable2FA
} = require('../controllers/twoFA.controller');

// Configurar 2FA (generar QR) - requiere autenticación
router.post('/setup', verifyToken, setup2FA);

// Activar 2FA después de escanear QR y verificar código - requiere autenticación
router.post('/activate', verifyToken, activate2FA);

// Verificar código 2FA durante login - NO requiere autenticación previa
router.post('/verify', verify2FA);

// Obtener estado de 2FA del usuario - requiere autenticación
router.get('/status', verifyToken, get2FAStatus);

// Desactivar 2FA - requiere autenticación
router.post('/disable', verifyToken, disable2FA);

module.exports = router;
