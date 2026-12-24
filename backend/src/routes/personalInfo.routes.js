const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth.middleware');
const personalInfoController = require('../controllers/personalInfo.controller');

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Obtener notificaciones del usuario (inicios de sesión y correos nuevos)
router.get('/notifications', personalInfoController.getNotifications);

// Obtener información personal del usuario autenticado
router.get('/', personalInfoController.getPersonalInfo);

// Crear o actualizar información personal del usuario autenticado
router.post('/', personalInfoController.upsertPersonalInfo);

// Actualizar correo electrónico del usuario (con validación @orionia.com)
router.put('/email', personalInfoController.updateUserEmail);

module.exports = router;
