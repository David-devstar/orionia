const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const servicioClienteController = require('../controllers/servicioCliente.controller');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/servicio_cliente/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'sc-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB max file size
});

const verifyToken = require('../middleware/auth.middleware');

router.post('/', verifyToken, upload.array('archivos', 5), servicioClienteController.crearSolicitud);
router.get('/', verifyToken, servicioClienteController.obtenerHistorial);
router.delete('/:id', verifyToken, servicioClienteController.eliminarSolicitud);

module.exports = router;
