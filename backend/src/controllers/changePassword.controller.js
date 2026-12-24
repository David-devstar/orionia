const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

// Almacén en memoria para códigos de verificación. En producción, usar Redis o la tabla de DB.
// format: { email: { code: '123456', expiresAt: 123456789 } }
const verificationCodes = new Map();

const generateCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString(); // 6 dígitos
};

const sendCodeEmail = async (email, code) => {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.error('❌ ERROR: Faltan credenciales SMTP');
        return false;
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    // Magic link: contiene el código y el email codificados en la URL
    const appUrl = process.env.APP_URL || 'http://localhost:5173';
    const magicLink = `${appUrl}/profile?pwcode=${code}&pwemail=${encodeURIComponent(email)}`;

    const mailOptions = {
        from: `"OrionIA Cloud Security" <${process.env.SMTP_USER}>`,
        to: email,
        subject: '🔐 Cambio de Contraseña - OrionIA Cloud',
        html: `
            <div style="font-family: 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0e27; color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 25px 50px rgba(0,0,0,0.5);">
                <!-- Header -->
                <div style="background: linear-gradient(135deg, #1a1f3a 0%, #0f1629 100%); padding: 40px 40px 30px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.08);">
                    <div style="display: inline-block; background: linear-gradient(135deg, #3b82f6, #8b5cf6); border-radius: 16px; padding: 12px 24px; margin-bottom: 16px;">
                        <span style="font-size: 28px; font-weight: 900; letter-spacing: 2px; color: white;">OrionIA</span>
                    </div>
                    <p style="color: rgba(255,255,255,0.5); margin: 0; font-size: 13px; letter-spacing: 1px; text-transform: uppercase;">Cloud Security Center</p>
                </div>

                <!-- Body -->
                <div style="padding: 40px;">
                    <h2 style="margin: 0 0 12px; font-size: 22px; font-weight: 700; color: #ffffff;">Solicitud de Cambio de Contraseña</h2>
                    <p style="color: rgba(255,255,255,0.6); margin: 0 0 30px; font-size: 15px; line-height: 1.6;">
                        Recibimos una solicitud para cambiar la contraseña de tu cuenta. Haz clic en el botón de abajo para verificar tu identidad y continuar de forma automática.
                    </p>

                    <!-- Magic Link Button -->
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${magicLink}"
                           style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%); color: white; text-decoration: none; padding: 16px 40px; border-radius: 12px; font-size: 16px; font-weight: 700; letter-spacing: 0.5px; box-shadow: 0 8px 25px rgba(59,130,246,0.4);">
                            🔐 Verificar y Cambiar Contraseña
                        </a>
                    </div>

                    <p style="color: rgba(255,255,255,0.4); font-size: 13px; text-align: center; margin: 20px 0 0;">
                        Al hacer clic en el botón, serás redirigido automáticamente a la plataforma y el código se validará solo.
                    </p>

                <!-- Divider -->
                <div style="border-top: 1px solid rgba(255,255,255,0.06); margin: 30px 0;"></div>

                <p style="color: rgba(255,255,255,0.5); font-size: 13px; margin-bottom: 10px;">Código de seguridad generado (para tu evidencia):</p>
                <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 16px; text-align: center;">
                    <span style="font-size: 32px; font-weight: 900; color: #60a5fa; letter-spacing: 8px; font-family: monospace;">${code}</span>
                </div>
                <p style="color: rgba(255,255,255,0.3); font-size: 12px; margin-top: 12px; text-align: center;">
                    ⏱️ Este código expira en <strong style="color: rgba(255,255,255,0.5);">10 minutos</strong>. Si no solicitaste este cambio, ignora este correo.
                </p>
            </div>

            <!-- Footer -->
            <div style="background: rgba(255,255,255,0.03); border-top: 1px solid rgba(255,255,255,0.05); padding: 20px 40px; text-align: center;">
                <p style="color: rgba(255,255,255,0.2); font-size: 11px; margin: 0;">© 2026 OrionIA Cloud Computing. Todos los derechos reservados.</p>
            </div>
        </div>
    `
    };

    try {
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('❌ Error enviando email de código:', error);
        return false;
    }
};

const sendSuccessEmail = async (email) => {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return false;

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    const mailOptions = {
        from: `"OrionIA Cloud Security" <${process.env.SMTP_USER}>`,
        to: email,
        subject: '✅ Contraseña Actualizada Exitosamente - OrionIA Cloud',
        html: `
        <div style="font-family: 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0e27; color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 25px 50px rgba(0,0,0,0.5);">
            <div style="background: linear-gradient(135deg, #1a1f3a 0%, #0f1629 100%); padding: 40px 40px 30px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.08);">
                <div style="display: inline-block; background: linear-gradient(135deg, #3b82f6, #8b5cf6); border-radius: 16px; padding: 12px 24px; margin-bottom: 16px;">
                    <span style="font-size: 28px; font-weight: 900; letter-spacing: 2px; color: white;">OrionIA</span>
                </div>
                <p style="color: rgba(255,255,255,0.5); margin: 0; font-size: 13px; letter-spacing: 1px; text-transform: uppercase;">Cloud Security Center</p>
            </div>
            <div style="padding: 40px; text-align: center;">
                <div style="font-size: 48px; margin-bottom: 20px;">✅</div>
                <h2 style="margin: 0 0 12px; font-size: 22px; font-weight: 700; color: #ffffff;">Contraseña Actualizada</h2>
                <p style="color: rgba(255,255,255,0.6); margin: 0 0 30px; font-size: 15px; line-height: 1.6;">
                    Te confirmamos que la contraseña de tu cuenta en OrionIA ha sido cambiada exitosamente.
                </p>
                <p style="color: rgba(255,255,255,0.4); font-size: 13px;">
                    Si tú no realizaste este cambio, por favor contacta inmediatamente a soporte técnico.
                </p>
            </div>
            <div style="background: rgba(255,255,255,0.03); border-top: 1px solid rgba(255,255,255,0.05); padding: 20px 40px; text-align: center;">
                <p style="color: rgba(255,255,255,0.2); font-size: 11px; margin: 0;">© 2026 OrionIA Cloud Computing. Todos los derechos reservados.</p>
            </div>
        </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        return false;
    }
};

const saveInternalEmail = async (email, subject, description) => {
    try {
        await pool.query(
            `INSERT INTO "Correo" ("Remitente", "Destino", "Asunto", "Categoria", "Imagen", "Descripcion", "Archivo", "EsDestacado", "EsBorrador", "EsArchivado", "EsPapelera", "Leido") 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
            [
                'security@orionia.com',
                email,
                subject,
                'Servicios',
                '',  // Imagen
                description,
                '',  // Archivo
                false, false, false, false, false
            ]
        );
    } catch (error) {
        console.error('Error guardando correo interno:', error);
    }
};

const sendCode = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ success: false, message: 'El correo es requerido' });
    }

    try {
        // Verificar que el correo pertenece al usuario autenticado (extra capa de seguridad)
        const userId = req.user.user_id;
        const userResult = await pool.query('SELECT email FROM register WHERE id = $1', [userId]);

        if (userResult.rows.length === 0 || userResult.rows[0].email !== email) {
            return res.status(400).json({ success: false, message: 'El correo no coincide con tu cuenta' });
        }

        const code = generateCode();
        // Expira en 10 minutos
        verificationCodes.set(email, {
            code,
            expiresAt: Date.now() + 10 * 60 * 1000
        });

        const emailSent = await sendCodeEmail(email, code);
        if (!emailSent) {
            return res.status(500).json({ success: false, message: 'Error enviando el correo con el código' });
        }

        // Guardar en la bandeja de entrada interna de OrionIA
        const internalDesc = `Hola, hemos recibido una solicitud para cambiar tu contraseña en OrionIA Cloud. Tu código de verificación es: ${code}. Este código expira en 10 minutos. Si no solicitaste este cambio, por favor ignora este mensaje por tu seguridad.`;
        await saveInternalEmail(email, '🔐 Código de Cambio de Contraseña - OrionIA Cloud', internalDesc);

        // Se envía el código en la respuesta para permitir el auto-completado en el frontend
        res.json({ success: true, message: 'Código enviado exitosamente', data: { code } });
    } catch (error) {
        console.error('Error in sendCode:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
};

const verifyCode = async (req, res) => {
    const { email, code } = req.body;

    if (!email || !code) {
        return res.status(400).json({ success: false, message: 'Faltan datos requeridos' });
    }

    const storedData = verificationCodes.get(email);

    if (!storedData) {
        return res.status(400).json({ success: false, message: 'No hay un código pendiente para este correo' });
    }

    if (Date.now() > storedData.expiresAt) {
        verificationCodes.delete(email);
        return res.status(400).json({ success: false, message: 'El código ha expirado' });
    }

    if (storedData.code !== code) {
        return res.status(400).json({ success: false, message: 'Código inválido' });
    }

    // Código válido, se puede proceder al cambio
    res.json({ success: true, message: 'Código validado correctamente' });
};

const executeChange = async (req, res) => {
    const { email, currentPassword, newPassword, code } = req.body;
    const userId = req.user.user_id;

    if (!email || !currentPassword || !newPassword || !code) {
        return res.status(400).json({ success: false, message: 'Faltan datos requeridos' });
    }

    // Doble verificación del código para evitar peticiones directas saltándose el paso
    const storedData = verificationCodes.get(email);
    if (!storedData || storedData.code !== code || Date.now() > storedData.expiresAt) {
        return res.status(400).json({ success: false, message: 'Código inválido o expirado' });
    }

    try {
        // Obtener la contraseña actual de la DB
        const userResult = await pool.query('SELECT contraseña FROM register WHERE id = $1', [userId]);
        if (userResult.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
        }

        const storedHashedPassword = userResult.rows[0].contraseña;

        // Verificar la contraseña actual
        const isMatch = await bcrypt.compare(currentPassword, storedHashedPassword);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'La contraseña actual es incorrecta' });
        }

        // Encriptar la nueva contraseña
        const salt = await bcrypt.genSalt(10);
        const hashedNewPassword = await bcrypt.hash(newPassword, salt);
        const hashedCurrentPassword = await bcrypt.hash(currentPassword, salt); // Para guardar en historial seguro

        // Iniciar transacción
        await pool.query('BEGIN');

        // Actualizar en register
        await pool.query(
            'UPDATE register SET "contraseña" = $1, "repetir_contraseña" = $1 WHERE id = $2',
            [hashedNewPassword, userId]
        );

        // Actualizar en iniciar_sesion
        await pool.query(
            'UPDATE iniciar_sesion SET "contraseña" = $1 WHERE user_id = $2',
            [hashedNewPassword, userId]
        );

        // Registrar en la nueva tabla CambioContraseña
        // NOTA: Se asume que la tabla existe con los campos mencionados. 
        // Se guardan las contraseñas encriptadas por seguridad.
        await pool.query(
            'INSERT INTO "CambioContraseña" ("Correo", "ContraseñaActual", "ContraseñaNueva") VALUES ($1, $2, $3)',
            [email, hashedCurrentPassword, hashedNewPassword]
        );

        await pool.query('COMMIT');

        // Eliminar código usado
        verificationCodes.delete(email);
        
        // Enviar correo de confirmación
        await sendSuccessEmail(email);

        // Guardar en la bandeja de entrada interna de OrionIA
        const internalSuccessDesc = `Hola, te confirmamos que la contraseña de tu cuenta en OrionIA Cloud ha sido actualizada exitosamente. Si tú no realizaste este cambio, por favor contacta inmediatamente a soporte técnico.`;
        await saveInternalEmail(email, '✅ Contraseña Actualizada Exitosamente - OrionIA Cloud', internalSuccessDesc);

        res.json({ success: true, message: 'La contraseña ha cambiado exitosamente' });

    } catch (error) {
        await pool.query('ROLLBACK');
        console.error('Error in executeChange:', error);
        res.status(500).json({ success: false, message: 'Error interno al cambiar la contraseña' });
    }
};

module.exports = {
    sendCode,
    verifyCode,
    executeChange
};
