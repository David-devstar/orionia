const express = require('express');
const router = express.Router();
const { registerUser, getAllUsers, checkEmail } = require('../controllers/register.controller');

// POST /api/register - Registrar nuevo usuario
router.post('/', registerUser);

// GET /api/register - Obtener todos los usuarios (para administración)
router.get('/', getAllUsers);

// GET /api/register/check-email/:email - Verificar si email existe
router.get('/check-email/:email', checkEmail);

module.exports = router;