const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth.middleware');
const { setupPin, loginWithPin } = require('../controllers/pinAccess.controller');

// Configurar/actualizar PIN de acceso (requiere JWT válido)
router.post('/setup', verifyToken, setupPin);

// Iniciar sesión con PIN (NO requiere JWT — es el método de acceso)
router.post('/login', loginWithPin);

module.exports = router;
