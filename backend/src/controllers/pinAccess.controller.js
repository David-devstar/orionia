const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const { createDefaultConfig } = require('./sessionExpiration.controller');

// Configuración de nodemailer
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Función para enviar email con el PIN de acceso
const sendPinSetupEmail = async (email, pin) => {
    const mailOptions = {
        from: `"OrionIA Security" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'Seguridad OrionIA - Tu PIN de acceso ha sido configurado',
        html: `
            <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0a0e27; padding: 40px 20px; color: #ffffff;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #1a1f3a; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1);">
                    <div style="background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%); padding: 40px; text-align: center;">
                        <h1 style="margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -1px; color: #ffffff;">OrionIA</h1>
                        <p style="margin: 10px 0 0; font-size: 16px; opacity: 0.9; color: #ffffff;">Seguridad y Acceso</p>
                    </div>
                    <div style="padding: 40px; line-height: 1.6;">
                        <h2 style="color: #60a5fa; margin-top: 0; font-size: 24px;">Configuración de PIN de Acceso Exitosa</h2>
                        <p style="font-size: 16px;">Hola,</p>
                        <p style="font-size: 16px; color: #d1d5db;">Te informamos que tu PIN de acceso para ingresar a la plataforma OrionIA ha sido configurado o actualizado correctamente.</p>
                        
                        <div style="background: rgba(255,255,255,0.05); padding: 25px; border-radius: 12px; margin: 30px 0; border: 1px solid rgba(255,255,255,0.1); text-align: center;">
                            <p style="margin: 0 0 10px; font-size: 14px; color: #9ca3af; text-transform: uppercase; letter-spacing: 1px;">Tu PIN de acceso de 4 dígitos es:</p>
                            <p style="margin: 0; font-size: 36px; font-weight: 800; color: #60a5fa; letter-spacing: 6px;">${pin}</p>
                        </div>

                        <p style="font-size: 16px; color: #d1d5db; font-weight: 700;">⚠️ IMPORTANTE:</p>
                        <p style="font-size: 15px; color: #9ca3af; margin-top: 10px; line-height: 1.5;">
                            A partir de este momento, <strong>cada vez que inicies sesión en OrionIA, deberás utilizar este PIN de acceso de 4 dígitos</strong> en lugar de tu correo y contraseña habituales.
                        </p>
                        <p style="font-size: 14px; color: #9ca3af; margin-top: 20px;">Si no realizaste esta configuración, por favor ponte en contacto con nuestro equipo de soporte técnico de inmediato.</p>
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
        console.log('✅ Correo de confirmación de PIN enviado a:', email);
    } catch (error) {
        console.error('❌ Error enviando correo de confirmación de PIN:', error);
    }
};

/**
 * PIN de Acceso - Controlador con máxima seguridad
 *
 * Medidas de seguridad implementadas:
 * 1. Verificación del token JWT (middleware verifyToken)
 * 2. Validación de que el correo corresponde al usuario autenticado
 * 3. Verificación de la contraseña actual antes de guardar el PIN
 * 4. PIN almacenado como hash bcrypt (nunca en texto plano)
 * 5. Contraseña almacenada como hash bcrypt en el historial
 * 6. Rate limiting implícito: solo se puede guardar si la contraseña es correcta
 * 7. El PIN solo acepta exactamente 4 dígitos numéricos
 */

const setupPin = async (req, res) => {
    const { email, currentPassword, pin, securityQuestion } = req.body;
    const userId = req.user.user_id;

    // ── Validación de entrada ─────────────────────────────────────────────────
    if (!email || !currentPassword || !pin || !securityQuestion) {
        return res.status(400).json({
            success: false,
            message: 'Todos los campos son requeridos.'
        });
    }

    // El PIN debe ser exactamente 4 dígitos numéricos
    if (!/^\d{4}$/.test(pin)) {
        return res.status(400).json({
            success: false,
            message: 'El PIN debe tener exactamente 4 dígitos numéricos.'
        });
    }

    if (securityQuestion.trim().length < 5) {
        return res.status(400).json({
            success: false,
            message: 'La pregunta de seguridad debe tener al menos 5 caracteres.'
        });
    }

    try {
        // ── Seguridad capa 1: Verificar que el correo pertenece al usuario del token ──
        const userResult = await pool.query(
            'SELECT id, email, "contraseña" FROM register WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado.'
            });
        }

        const userRow = userResult.rows[0];

        if (userRow.email !== email) {
            return res.status(403).json({
                success: false,
                message: 'El correo no coincide con tu cuenta registrada.'
            });
        }

        // ── Seguridad capa 2: Verificar contraseña actual ─────────────────────
        const passwordMatch = await bcrypt.compare(currentPassword, userRow.contraseña);
        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'La contraseña actual es incorrecta.'
            });
        }

        // ── Seguridad capa 3: Encriptar PIN y contraseña antes de guardar ─────
        // El PIN se guarda como hash, NUNCA en texto plano
        const salt = await bcrypt.genSalt(12); // Salt alto (12 rondas)
        const hashedPin = await bcrypt.hash(pin, salt);
        const hashedCurrentPassword = await bcrypt.hash(currentPassword, salt);

        // ── Verificar si el usuario ya tiene PIN configurado ──────────────────
        const existingPin = await pool.query(
            'SELECT "Id_PinAcceso" FROM "PinAcceso" WHERE "Correo" = $1',
            [email]
        );

        if (existingPin.rows.length > 0) {
            // Actualizar PIN existente
            await pool.query(
                `UPDATE "PinAcceso" 
                 SET "ContraseñaActual" = $1, "PIN" = $2, "PreguntaSeguridad" = $3
                 WHERE "Correo" = $4`,
                [hashedCurrentPassword, hashedPin, securityQuestion.trim(), email]
            );
        } else {
            // Insertar nuevo PIN
            await pool.query(
                `INSERT INTO "PinAcceso" ("Correo", "ContraseñaActual", "PIN", "PreguntaSeguridad")
                 VALUES ($1, $2, $3, $4)`,
                [email, hashedCurrentPassword, hashedPin, securityQuestion.trim()]
            );
        }

        console.log(`✅ PIN configurado exitosamente para: ${email}`);

        // Enviar email de forma asíncrona (no bloqueante)
        sendPinSetupEmail(email, pin);

        return res.json({
            success: true,
            message: 'PIN de acceso configurado exitosamente.'
        });

    } catch (error) {
        console.error('❌ Error en setupPin:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor al configurar el PIN.'
        });
    }
};

/**
 * Iniciar sesión con PIN de acceso
 *
 * Flujo:
 * 1. Recibe el correo del usuario y el PIN de 4 dígitos
 * 2. Busca el registro en PinAcceso por correo
 * 3. Verifica el PIN con bcrypt
 * 4. Si es correcto, busca el usuario en register y emite un JWT
 */
const jwt = require('jsonwebtoken');

const loginWithPin = async (req, res) => {
    const { email, pin } = req.body;

    // Validación básica
    if (!email || !pin) {
        return res.status(400).json({
            success: false,
            message: 'El correo y el PIN son requeridos.'
        });
    }

    if (!/^\d{4}$/.test(pin)) {
        return res.status(400).json({
            success: false,
            message: 'El PIN debe ser de exactamente 4 dígitos.'
        });
    }

    try {
        // Buscar el PIN registrado para este correo
        const pinResult = await pool.query(
            'SELECT "PIN" FROM "PinAcceso" WHERE "Correo" = $1',
            [email]
        );

        if (pinResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No tienes un PIN de acceso configurado para este correo.'
            });
        }

        const storedHashedPin = pinResult.rows[0].PIN;

        // Verificar el PIN ingresado contra el hash
        const isPinValid = await bcrypt.compare(pin, storedHashedPin);
        if (!isPinValid) {
            return res.status(401).json({
                success: false,
                message: 'PIN incorrecto. Verifica los 4 dígitos e intenta nuevamente.'
            });
        }

        // PIN correcto → obtener datos del usuario desde register
        const userResult = await pool.query(
            'SELECT id, nombre_completo, email FROM register WHERE email = $1',
            [email]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado en el sistema.'
            });
        }

        const user = userResult.rows[0];

        // Verificar si el usuario tiene 2FA activado
        const twoFAResult = await pool.query(
            'SELECT "Activo" FROM "VerificacionPasos" WHERE "Id_Usuario" = $1 AND "Activo" = TRUE',
            [user.id]
        );

        const has2FA = twoFAResult.rows.length > 0;

        // Si tiene 2FA activado, no emitir el token todavía
        if (has2FA) {
            console.log(`⚠️  Usuario ${email} tiene 2FA activado, requiere verificación adicional`);
            return res.json({
                success: true,
                message: 'PIN verificado. Se requiere código de autenticación de dos factores.',
                requires2FA: true,
                data: {
                    email: user.email,
                    nombre_completo: user.nombre_completo
                }
            });
        }

        // Si NO tiene 2FA, generar el token directamente
        const token = jwt.sign(
            { user_id: user.id, email: user.email },
            process.env.JWT_SECRET || 'your_jwt_secret_key_here',
            { expiresIn: process.env.JWT_EXPIRE || '24h' }
        );

        // Crear configuración de expiración de sesión por defecto si no existe
        await createDefaultConfig(user.id);

        console.log(`✅ Inicio de sesión por PIN exitoso para: ${email}`);

        return res.json({
            success: true,
            message: 'Inicio de sesión con PIN exitoso.',
            requires2FA: false,
            data: {
                id: user.id,
                nombre_completo: user.nombre_completo,
                email: user.email,
                login_time: new Date().toISOString()
            },
            token
        });

    } catch (error) {
        console.error('❌ Error en loginWithPin:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor al verificar el PIN.'
        });
    }
};

module.exports = { setupPin, loginWithPin };
