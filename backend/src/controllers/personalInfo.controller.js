const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

// Configuración de nodemailer
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Función para enviar notificación de actualización de correo
const sendEmailUpdateNotification = async (oldEmail, newEmail, nombreCompleto) => {
    const mailOptions = {
        from: `"OrionIA Security" <${process.env.SMTP_USER}>`,
        to: oldEmail,
        subject: 'Actualización Importante: Tu cuenta de OrionIA ha sido actualizada',
        html: `
            <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0a0e27; padding: 40px 20px; color: #ffffff;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #1a1f3a; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1);">
                    <div style="background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%); padding: 40px; text-align: center;">
                        <h1 style="margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -1px; color: #ffffff;">OrionIA</h1>
                        <p style="margin: 10px 0 0; font-size: 16px; opacity: 0.9; color: #ffffff;">Seguridad y Cloud Computing</p>
                    </div>
                    <div style="padding: 40px; line-height: 1.6;">
                        <h2 style="color: #60a5fa; margin-top: 0; font-size: 24px;">Notificación de Cambio de Cuenta</h2>
                        <p style="font-size: 16px;">Hola, <strong style="color: #ffffff;">${nombreCompleto}</strong>,</p>
                        <p style="font-size: 16px; color: #d1d5db;">Te informamos que tu dirección de correo electrónico vinculada a OrionIA ha sido actualizada exitosamente.</p>
                        
                        <div style="background: rgba(255,255,255,0.05); padding: 25px; border-radius: 12px; margin: 30px 0; border: 1px solid rgba(255,255,255,0.1);">
                            <p style="margin: 0 0 10px; font-size: 14px; color: #9ca3af; text-transform: uppercase; letter-spacing: 1px;">Nuevo Correo Electrónico:</p>
                            <p style="margin: 0; font-size: 20px; font-weight: 700; color: #60a5fa;">${newEmail}</p>
                        </div>

                        <p style="font-size: 14px; color: #9ca3af; margin-top: 30px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 20px;">
                            A partir de este momento, deberás utilizar tu nueva dirección con extensión <strong>@orionia.com</strong> para acceder a todos nuestros servicios.
                        </p>
                        <p style="font-size: 14px; color: #9ca3af;">Si no realizaste este cambio, por favor contacta a nuestro equipo de soporte de inmediato.</p>
                    </div>
                    <div style="background: rgba(0,0,0,0.2); padding: 20px; text-align: center; font-size: 12px; color: #6b7280;">
                        &copy; 2026 OrionIA Cloud. Innovación sin límites.
                    </div>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('✅ Notificación de actualización enviada a:', oldEmail);
    } catch (error) {
        console.error('❌ Error enviando notificación a email antiguo:', error);
    }
};

// Función para enviar correo de bienvenida a OrionIA
const sendWelcomeOrioniaEmail = async (newEmail, nombreCompleto, dbClient = null) => {
    const now = new Date();
    const formattedDate = new Intl.DateTimeFormat('es-CO', {
        dateStyle: 'full',
        timeStyle: 'medium',
        timeZone: 'America/Bogota'
    }).format(now);

    const messageContent = `Es un placer darte la bienvenida oficial a la familia OrionIA. Tu cuenta ha sido validada y ahora formas parte de nuestro ecosistema tecnológico de élite.\n\nTu Credencial OrionIA: ${newEmail}\nActivación realizada el: ${formattedDate}\n\nCon tu nueva cuenta @orionia.com, tienes acceso ilimitado a nuestra infraestructura, servicios de IA y herramientas de gestión avanzada.`;

    // 1. Enviar correo externo (Gmail)
    const mailOptions = {
        from: `"OrionIA Cloud" <${process.env.SMTP_USER}>`,
        to: newEmail,
        subject: '¡Bienvenido a la Familia OrionIA Cloud!',
        html: `
            <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0a0e27; padding: 40px 20px; color: #ffffff;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #1a1f3a; border-radius: 20px; overflow: hidden; box-shadow: 0 25px 50px rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.1);">
                    <div style="background: linear-gradient(135deg, #f97316 0%, #facc15 100%); padding: 60px 40px; text-align: center;">
                        <h1 style="margin: 0; font-size: 40px; font-weight: 900; letter-spacing: -2px; color: #0a0e27;">¡Bienvenido!</h1>
                        <p style="margin: 10px 0 0; font-size: 18px; font-weight: 600; color: #0a0e27; opacity: 0.8;">Tu nueva identidad digital está lista</p>
                    </div>
                    <div style="padding: 50px 40px; line-height: 1.8;">
                        <p style="font-size: 18px; margin-top: 0;">Hola, <strong style="color: #fb923c;">${nombreCompleto}</strong>,</p>
                        <p style="font-size: 16px; color: #d1d5db;">Es un placer darte la bienvenida oficial a la familia <strong style="color: #ffffff;">OrionIA</strong>. Tu cuenta ha sido validada y ahora formas parte de nuestro ecosistema tecnológico de élite.</p>
                        
                        <div style="background: linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%); padding: 30px; border-radius: 16px; margin: 35px 0; border: 1px solid rgba(255,255,255,0.1); text-align: center;">
                            <p style="margin: 0 0 10px; font-size: 14px; color: #9ca3af; text-transform: uppercase; letter-spacing: 2px;">Tu Credencial OrionIA:</p>
                            <p style="margin: 0; font-size: 24px; font-weight: 800; color: #f97316; letter-spacing: 0.5px;">${newEmail}</p>
                            <p style="margin: 20px 0 0; font-size: 13px; color: #6b7280;">Activación realizada el:<br><span style="color: #9ca3af; font-weight: 500;">${formattedDate}</span></p>
                        </div>

                        <p style="font-size: 16px; color: #d1d5db;">Con tu nueva cuenta @orionia.com, tienes acceso ilimitado a nuestra infraestructura, servicios de IA y herramientas de gestión avanzada.</p>
                        
                        <div style="text-align: center; margin-top: 40px;">
                            <a href="#" style="background: #f97316; color: #0a0e27; padding: 16px 40px; border-radius: 12px; font-weight: 800; text-decoration: none; font-size: 16px; display: inline-block; transition: all 0.3s ease; box-shadow: 0 10px 20px rgba(249, 115, 22, 0.3);">Explorar mi Panel</a>
                        </div>
                    </div>
                    <div style="background: rgba(0,0,0,0.3); padding: 30px; text-align: center; font-size: 12px; color: #4b5563; border-top: 1px solid rgba(255,255,255,0.05);">
                        Este es un mensaje automático del sistema de gestión de identidades de OrionIA Cloud.<br>
                        Por favor no respondas a este correo.
                    </div>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('✅ Correo de bienvenida externo enviado a:', newEmail);
    } catch (error) {
        console.error('❌ Error enviando bienvenida externa:', error);
    }

    // 2. Insertar correo interno (Bandeja de entrada de la App)
    if (dbClient) {
        try {
            await dbClient.query(
                `INSERT INTO "Correo" ("Destino", "Asunto", "Categoria", "Descripcion", "Remitente", "Leido", "Imagen", "Archivo") 
                 VALUES ($1, $2, $3, $4, $5, false, '', '')`,
                [newEmail, '¡Bienvenido a la Familia OrionIA Cloud!', 'Servicios', messageContent, 'system@orionia.com']
            );
            console.log('✅ Correo de bienvenida interno registrado en DB para:', newEmail);
        } catch (dbError) {
            console.error('❌ Error registrando correo interno en DB:', dbError);
        }
    }
};

// Obtener información personal del usuario autenticado
const getPersonalInfo = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const result = await pool.query(
            'SELECT * FROM informacion_personal WHERE user_id = $1',
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Información personal no encontrada'
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error al obtener información personal:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener información personal',
            error: error.message
        });
    }
};

// Crear o actualizar información personal del usuario autenticado
const upsertPersonalInfo = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const userEmail = req.user.email;
        const { nombre_completo, telefono, ubicacion, cargo, foto_perfil } = req.body;

        // Validaciones
        if (!nombre_completo) {
            return res.status(400).json({
                success: false,
                message: 'El nombre completo es obligatorio'
            });
        }

        // Verificar si ya existe información personal para este usuario
        const existingInfo = await pool.query(
            'SELECT id FROM informacion_personal WHERE user_id = $1',
            [userId]
        );

        let result;
        if (existingInfo.rows.length > 0) {
            // Actualizar información existente
            result = await pool.query(
                `UPDATE informacion_personal 
                 SET nombre_completo = $1, telefono = $2, ubicacion = $3, cargo = $4, 
                     foto_perfil = $5, updated_at = CURRENT_TIMESTAMP
                 WHERE user_id = $6 
                 RETURNING *`,
                [nombre_completo, telefono, ubicacion, cargo, foto_perfil, userId]
            );
        } else {
            // Crear nueva información personal
            result = await pool.query(
                `INSERT INTO informacion_personal 
                 (nombre_completo, email, telefono, ubicacion, cargo, foto_perfil, user_id) 
                 VALUES ($1, $2, $3, $4, $5, $6, $7) 
                 RETURNING *`,
                [nombre_completo, userEmail, telefono, ubicacion, cargo, foto_perfil, userId]
            );
        }

        res.json({
            success: true,
            message: existingInfo.rows.length > 0 ? 'Información actualizada' : 'Información creada',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error al guardar información personal:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al guardar información personal',
            error: error.message
        });
    }
};

// Actualizar el correo electrónico del usuario en todas las tablas relacionadas
const updateUserEmail = async (req, res) => {
    const client = await pool.connect();
    try {
        const userId = req.user.user_id;
        const { currentEmail, newEmail, confirmEmail, password } = req.body;

        // Validaciones básicas
        if (!currentEmail || !newEmail || !confirmEmail || !password) {
            return res.status(400).json({
                success: false,
                message: 'Todos los campos son obligatorios'
            });
        }

        if (newEmail !== confirmEmail) {
            return res.status(400).json({
                success: false,
                message: 'Los nuevos correos electrónicos no coinciden'
            });
        }

        // Validar extensión @orionia.com
        if (!newEmail.toLowerCase().endsWith('@orionia.com')) {
            return res.status(400).json({
                success: false,
                message: 'El correo nuevo debe tener la extensión @orionia.com'
            });
        }

        // Obtener datos del usuario desde register
        const userResult = await client.query('SELECT email, contraseña FROM register WHERE id = $1', [userId]);
        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        const user = userResult.rows[0];

        // Validar correo actual
        if (user.email !== currentEmail) {
            return res.status(400).json({
                success: false,
                message: 'El correo electrónico actual es incorrecto'
            });
        }

        // Validar contraseña
        const isPasswordValid = await bcrypt.compare(password, user.contraseña);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'La contraseña es incorrecta'
            });
        }

        await client.query('BEGIN');

        // 1. Actualizar en la tabla register
        await client.query(
            'UPDATE register SET email = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
            [newEmail, userId]
        );

        // 2. Actualizar en la tabla iniciar_sesion
        await client.query(
            'UPDATE iniciar_sesion SET correo = $1 WHERE user_id = $2',
            [newEmail, userId]
        );

        // 3. Actualizar en la tabla informacion_personal
        // Primero verificamos si existe registro en informacion_personal
        const checkInfo = await client.query('SELECT id FROM informacion_personal WHERE user_id = $1', [userId]);
        if (checkInfo.rows.length > 0) {
            await client.query(
                'UPDATE informacion_personal SET email = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2',
                [newEmail, userId]
            );
        }

        // 4. Insertar en la nueva tabla CambiarCorreo como log (con contraseña encriptada)
        const hashedLogPassword = await bcrypt.hash(password, 10);
        await client.query(
            'INSERT INTO "CambiarCorreo" ("CorreoActual", "CorreoNuevo", "ConfirmarNuevoCorreo", "ConfirmarContraseña") VALUES ($1, $2, $3, $4)',
            [currentEmail, newEmail, confirmEmail, hashedLogPassword]
        );

        await client.query('COMMIT');

        // Enviar correos electrónicos de forma asíncrona (no bloqueante)
        const nombreCompleto = req.user.nombre_completo;
        sendEmailUpdateNotification(currentEmail, newEmail, nombreCompleto);
        sendWelcomeOrioniaEmail(newEmail, nombreCompleto, pool); // Pasamos pool para insertar en DB

        res.json({
            success: true,
            message: 'Correo electrónico actualizado correctamente y notificaciones enviadas',
            data: { email: newEmail }
        });

    } catch (error) {
        if (client) await client.query('ROLLBACK');
        console.error('Error al actualizar el correo electrónico:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al actualizar el correo electrónico',
            error: error.message
        });
    } finally {
        if (client) client.release();
    }
};

// Obtener notificaciones del usuario (inicios de sesión y correos nuevos)
const getNotifications = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const userEmail = req.user.email;

        // Obtener últimos inicios de sesión (ej. últimos 5)
        const loginQuery = `
            SELECT id, last_login 
            FROM iniciar_sesion 
            WHERE user_id = $1 
            ORDER BY last_login DESC 
            LIMIT 5
        `;
        const loginResult = await pool.query(loginQuery, [userId]);

        // Obtener correos no leídos
        const emailQuery = `
            SELECT "Id_Correo", "Asunto", "Remitente", "created_at" as "Fecha"
            FROM "Correo" 
            WHERE "Destino" = $1 AND "Leido" = false 
            ORDER BY "created_at" DESC

            LIMIT 5
        `;
        const emailResult = await pool.query(emailQuery, [userEmail]);

        res.json({
            success: true,
            data: {
                logins: loginResult.rows,
                emails: emailResult.rows
            }
        });
    } catch (error) {
        console.error('Error al obtener notificaciones:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener notificaciones',
            error: error.message
        });
    }
};

module.exports = {
    getPersonalInfo,
    upsertPersonalInfo,
    updateUserEmail,
    getNotifications
};