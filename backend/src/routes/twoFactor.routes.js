const express = require('express');
const router = express.Router();
const twoFactorController = require('../controllers/twoFactor.controller');
const verifyToken = require('../middleware/auth.middleware');

// Rutas protegidas con JWT
router.get('/status', verifyToken, twoFactorController.getStatus);
router.post('/setup', verifyToken, twoFactorController.setup2FA);
router.post('/verify', verifyToken, twoFactorController.verify2FA);
router.post('/disable', verifyToken, twoFactorController.disable2FA);

// Ruta pública: verificar código 2FA durante login con PIN (sin JWT previo)
router.post('/verify-login', twoFactorController.verifyLoginCode);

module.exports = router;
