const express = require('express');
const router = express.Router();
const { loginUser, getLoginHistory, verifyAuth, logoutUser } = require('../controllers/login.controller');

// POST /api/login - Iniciar sesión
router.post('/', loginUser);

// GET /api/login/history - Obtener historial de inicios de sesión
router.get('/history', getLoginHistory);

// POST /api/login/verify-session - Verificar validez del token
router.post('/verify-session', verifyAuth);

// POST /api/login/logout - Cerrar sesión
router.post('/logout', logoutUser);

module.exports = router;