const { pool } = require('../config/db');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

const enviarCorreo = async (req, res) => {
    try {
        const { destino, asunto, categoria, descripcion } = req.body;
        
        // Ensure values are present, default to empty string if not provided
        const categoriaVal = categoria || '';
        const descripcionVal = descripcion || '';

        // Extract filenames if provided
        let imagenFn = '';
        let archivoFn = '';
        
        if (req.files && req.files['imagen'] && req.files['imagen'].length > 0) {
            imagenFn = req.files['imagen'][0].originalname;
        }
        if (req.files && req.files['archivo'] && req.files['archivo'].length > 0) {
            archivoFn = req.files['archivo'][0].originalname;
        }

        // Validate
        if (!destino || !asunto) {
            return res.status(400).json({ success: false, message: 'El Destino y Asunto son campos obligatorios.' });
        }

        const query = `
            INSERT INTO "Correo" ("Destino", "Asunto", "Categoria", "Imagen", "Descripcion", "Archivo", "Remitente") 
            VALUES ($1, $2, $3, $4, $5, $6, $7) 
            RETURNING *;
        `;
        const values = [destino, asunto, categoriaVal, imagenFn, descripcionVal, archivoFn, req.user.email];
        
        let dbResponse;
        try {
            dbResponse = await pool.query(query, values);
        } catch (dbError) {
            console.error('Error insertando en la tabla Correo:', dbError);
            return res.status(500).json({ success: false, message: 'Error al registrar en la base de datos', error: dbError.message });
        }

        const mailOptions = {
            from: `"${req.user.email}" <${process.env.SMTP_USER}>`,
            replyTo: req.user.email,
            to: destino,
            subject: asunto,
            text: descripcionVal,
            attachments: []
        };

        if (req.files && req.files['imagen'] && req.files['imagen'].length > 0) {
            mailOptions.attachments.push({
                filename: req.files['imagen'][0].originalname,
                content: req.files['imagen'][0].buffer
            });
        }
        if (req.files && req.files['archivo'] && req.files['archivo'].length > 0) {
            mailOptions.attachments.push({
                filename: req.files['archivo'][0].originalname,
                content: req.files['archivo'][0].buffer
            });
        }

        let emailSent = false;
        try {
            await transporter.sendMail(mailOptions);
            emailSent = true;
        } catch (mailError) {
            console.error('Error enviando el correo:', mailError);
            // It was saved in DB, so we return 200 but notify of the email failure
            return res.status(200).json({ 
                success: true, 
                message: 'Correo registrado pero no se pudo enviar el email debido a un error de conexión.', 
                data: dbResponse.rows[0],
            });
        }

        return res.status(200).json({ 
            success: true, 
            message: 'Correo enviado y registrado correctamente', 
            data: dbResponse.rows[0] 
        });

    } catch (error) {
        console.error('General error en enviarCorreo:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor', error: error.message });
    }
};

const getCounts = async (req, res) => {
    try {
        const userEmail = req.user.email;

        const query = `
            SELECT 
                COUNT(*) FILTER (WHERE "Destino" = $1 AND "EsPapelera" = false AND "EsArchivado" = false) AS inbox,
                COUNT(*) FILTER (WHERE ("Destino" = $1 OR "Remitente" = $1) AND "EsDestacado" = true AND "EsPapelera" = false) AS starred,
                COUNT(*) FILTER (WHERE "Remitente" = $1 AND "EsBorrador" = false AND "EsPapelera" = false AND "EsArchivado" = false) AS sent,
                COUNT(*) FILTER (WHERE "Remitente" = $1 AND "EsBorrador" = true AND "EsPapelera" = false) AS drafts,
                COUNT(*) FILTER (WHERE ("Destino" = $1 OR "Remitente" = $1) AND "EsArchivado" = true AND "EsPapelera" = false) AS archived,
                COUNT(*) FILTER (WHERE ("Destino" = $1 OR "Remitente" = $1) AND "EsPapelera" = true) AS trash,
                0 AS snoozed
            FROM "Correo"
        `;

        const result = await pool.query(query, [userEmail]);
        const counts = result.rows[0];

        // Convert counts to integers (PG returns strings for COUNT)
        Object.keys(counts).forEach(key => {
            counts[key] = parseInt(counts[key]) || 0;
        });

        res.json({
            success: true,
            data: counts
        });

    } catch (error) {
        console.error('Error en getCounts:', error);
        res.status(500).json({ success: false, message: 'Error al obtener conteos de correo', error: error.message });
    }
};

const getEmails = async (req, res) => {
    try {
        const userEmail = req.user.email;
        const { folder = 'inbox' } = req.query;

        let query = 'SELECT * FROM "Correo" WHERE ';
        let params = [userEmail];

        switch (folder) {
            case 'sent':
                query += '"Remitente" = $1 AND "EsBorrador" = false AND "EsPapelera" = false AND "EsArchivado" = false';
                break;
            case 'starred':
                query += '("Destino" = $1 OR "Remitente" = $1) AND "EsDestacado" = true AND "EsPapelera" = false';
                break;
            case 'drafts':
                query += '"Remitente" = $1 AND "EsBorrador" = true AND "EsPapelera" = false';
                break;
            case 'archived':
                query += '("Destino" = $1 OR "Remitente" = $1) AND "EsArchivado" = true AND "EsPapelera" = false';
                break;
            case 'trash':
                query += '("Destino" = $1 OR "Remitente" = $1) AND "EsPapelera" = true';
                break;
            default: // inbox
                query += '"Destino" = $1 AND "EsPapelera" = false AND "EsArchivado" = false';
                break;
        }

        query += ' ORDER BY created_at DESC';

        const result = await pool.query(query, params);

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error('Error en getEmails:', error);
        res.status(500).json({ success: false, message: 'Error al obtener correos', error: error.message });
    }
};

// Mover correo a papelera
const moveToTrash = async (req, res) => {
    try {
        const { id } = req.params;
        const userEmail = req.user.email;

        // Verificar que el correo pertenezca al usuario (ya sea como remitente o destino)
        const checkQuery = 'SELECT "Destino", "Remitente" FROM "Correo" WHERE "Id_Correo" = $1';
        const checkResult = await pool.query(checkQuery, [id]);

        if (checkResult.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Correo no encontrado' });
        }

        const correoInfo = checkResult.rows[0];
        if (correoInfo.Destino !== userEmail && correoInfo.Remitente !== userEmail) {
            return res.status(403).json({ success: false, message: 'No tienes permiso para eliminar este correo' });
        }

        // Actualizar EsPapelera a true
        const updateQuery = 'UPDATE "Correo" SET "EsPapelera" = true WHERE "Id_Correo" = $1 RETURNING *';
        await pool.query(updateQuery, [id]);

        res.json({ success: true, message: 'Correo movido a la papelera' });
    } catch (error) {
        console.error('Error en moveToTrash:', error);
        res.status(500).json({ success: false, message: 'Error al mover el correo a la papelera', error: error.message });
    }
};

module.exports = {
    enviarCorreo,
    getCounts,
    getEmails,
    moveToTrash
};
