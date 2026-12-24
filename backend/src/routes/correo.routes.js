const express = require('express');
const router = express.Router();
const multer = require('multer');
const correoController = require('../controllers/correo.controller');
const verifyToken = require('../middleware/auth.middleware');

router.use(verifyToken);

// Usar multer con memoryStorage para que el controller pueda acceder al .buffer de los archivos y enviarlos por email sin guardarlos en disco.
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const cpUpload = upload.fields([
    { name: 'imagen', maxCount: 1 }, 
    { name: 'archivo', maxCount: 1 }
]);

router.post('/', cpUpload, correoController.enviarCorreo);
router.get('/', correoController.getEmails);
router.get('/counts', correoController.getCounts);
router.put('/:id/trash', correoController.moveToTrash);

module.exports = router;
