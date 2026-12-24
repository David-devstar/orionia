const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth.middleware');
const changePasswordController = require('../controllers/changePassword.controller');

// Enviar código al correo
router.post('/send-code', verifyToken, changePasswordController.sendCode);

// Validar código
router.post('/verify-code', verifyToken, changePasswordController.verifyCode);

// Ejecutar cambio de contraseña
router.post('/execute', verifyToken, changePasswordController.executeChange);

module.exports = router;
