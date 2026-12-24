const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth.middleware');
const { getSettings, saveSettings } = require('../controllers/userSettings.controller');

// Obtener la configuración del panel del usuario (protegida por token)
router.get('/', verifyToken, getSettings);

// Guardar la configuración del panel del usuario (protegida por token)
router.post('/save', verifyToken, saveSettings);

module.exports = router;
