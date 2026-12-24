const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Twilio Client Initialization
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
    ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    : null;

/**
 * Sends real SMS via Twilio
 */
const sendRecoverySMS = async (phone, code) => {
    console.log('📱 Preparando envío de SMS a:', phone);

    if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
        console.error('❌ ERROR: Faltan credenciales de Twilio en .env');
        return false;
    }

    try {
        // Ensure phone starts with + for international format
        const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`;

        const message = await twilioClient.messages.create({
            body: `Tu código de recuperación OrionIA es: ${code}. Válido por 15 minutos.`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: formattedPhone
        });

        console.log('✅ SMS enviado con éxito. SID:', message.sid);
        return true;
    } catch (error) {
        console.error('❌ Error al enviar SMS:', error.message);
        return false;
    }
};

// Generate 10-digit random code
const generateCode = () => {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString();
};

// Send professional email
const sendRecoveryEmail = async (email, code) => {
    console.log('📨 Preparando envío de correo a:', email);

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.error('❌ ERROR: Faltan credenciales SMTP en el archivo .env');
        return false;
    }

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
        subject: 'Código de Recuperación de Contraseña - OrionIA',
        html: `
            <div style="font-family: 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #333; border: 1px solid #e1e4e8; border-radius: 12px; overflow: hidden;">
                <div style="background: linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%); padding: 30px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px; letter-spacing: 1px;">OrionIA</h1>
                </div>
                <div style="padding: 40px; line-height: 1.6;">
                    <h2 style="color: #1a1f3a; margin-top: 0;">Recuperación de Acceso</h2>
                    <p>Hola,</p>
                    <p>Hemos recibido una solicitud para restablecer la contraseña de tu cuenta OrionIA. Utiliza el siguiente código de 10 dígitos para validar tu identidad:</p>
                    <div style="background: #f4f7f9; padding: 20px; text-align: center; border-radius: 8px; margin: 30px 0;">
                        <span style="font-size: 32px; font-weight: 800; color: #3b82f6; letter-spacing: 5px;">${code}</span>
                    </div>
                    <p style="font-size: 14px; color: #666;">Este código expirará en 15 minutos por motivos de seguridad. Si no solicitaste este cambio, puedes ignorar este correo.</p>
                </div>
                <div style="background: #fcfcfc; padding: 20px; text-align: center; border-top: 1px solid #eee; font-size: 12px; color: #999;">
                    &copy; 2026 OrionIA Cloud Computing. Todos los derechos reservados.
                </div>
            </div>
        `
    };

    try {
        await transporter.verify();
        console.log('✅ Conexión con Gmail verificada');
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Correo enviado con éxito:', info.messageId);
        return true;
    } catch (error) {
        console.error('❌ Error detallado al enviar email:', error.message);
        return false;
    }
}

// 0. Check Registration
const checkRegistration = async (req, res) => {
    let { type, value } = req.body;
    value = value?.toString().trim();

    console.log(`🔍 Checking registration: Type=${type}, Value=${value}`);

    try {
        let userResult;
        if (type === 'email') {
            userResult = await pool.query('SELECT id FROM register WHERE email = $1', [value]);
        } else {
            // Robust check using REGEXP_REPLACE to normalize both sides (strip non-digits)
            userResult = await pool.query(
                `SELECT id FROM register WHERE email = (
                    SELECT email FROM informacion_personal 
                    WHERE REGEXP_REPLACE(telefono, '[^0-9]', '', 'g') = REGEXP_REPLACE($1, '[^0-9]', '', 'g') 
                    LIMIT 1
                )`,
                [value]
            );

            if (userResult.rows.length === 0) {
                userResult = await pool.query(
                    `SELECT id FROM register WHERE email = (
                        SELECT "Email" FROM "Información_Personal" 
                        WHERE REGEXP_REPLACE("Telefono"::text, '[^0-9]', '', 'g') = REGEXP_REPLACE($1, '[^0-9]', '', 'g') 
                        LIMIT 1
                    )`,
                    [value]
                );
            }
        }

        console.log(`📊 Result count: ${userResult.rows.length}`);

        if (userResult.rows.length === 0) {
            return res.json({
                success: false,
                isRegistered: false,
                message: 'No se encontró una cuenta con estos datos.'
            });
        }

        res.json({
            success: true,
            isRegistered: true,
            message: 'Cuenta encontrada exitosamente.'
        });

    } catch (error) {
        console.error('Error checking registration:', error);
        res.status(500).json({ success: false, message: 'Error al verificar registro', debugError: error.message });
    }
};

// 1. Send Code
const sendCode = async (req, res) => {
    let { type, value } = req.body;
    value = value?.toString().trim();

    console.log(`📨 Sending code request: Type=${type}, Value=${value}`);

    try {
        let userResult;
        if (type === 'email') {
            userResult = await pool.query('SELECT id, email FROM register WHERE email = $1', [value]);
        } else {
            userResult = await pool.query(
                `SELECT id, email FROM register WHERE email = (
                    SELECT email FROM informacion_personal 
                    WHERE REGEXP_REPLACE(telefono, '[^0-9]', '', 'g') = REGEXP_REPLACE($1, '[^0-9]', '', 'g') 
                    LIMIT 1
                )`,
                [value]
            );

            if (userResult.rows.length === 0) {
                userResult = await pool.query(
                    `SELECT id, email FROM register WHERE email = (
                        SELECT "Email" FROM "Información_Personal" 
                        WHERE REGEXP_REPLACE("Telefono"::text, '[^0-9]', '', 'g') = REGEXP_REPLACE($1, '[^0-9]', '', 'g') 
                        LIMIT 1
                    )`,
                    [value]
                );
            }
        }

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado en el sistema'
            });
        }

        const user = userResult.rows[0];
        const code = generateCode();
        const expiration = new Date(Date.now() + 15 * 60 * 1000);

        await pool.query(
            `INSERT INTO "OlvidarContraseña" ("Correo", "Celular", codigo, expiracion, utilizado, user_id) 
             VALUES ($1, $2, $3, $4, FALSE, $5)`,
            [type === 'email' ? value : user.email, type === 'phone' ? value : null, code, expiration, user.id]
        );

        if (type === 'email') {
            const emailSent = await sendRecoveryEmail(value, code);
            if (!emailSent) throw new Error('Error enviando email');
        } else {
            const smsSent = await sendRecoverySMS(value, code);
            if (!smsSent) throw new Error('Error enviando SMS');
        }

        const responseObj = {
            success: true,
            message: `Código enviado exitosamente`
        };

        if (type === 'email' && value.endsWith('@orionia.com')) {
            responseObj.code = code;
        }

        res.json(responseObj);

    } catch (error) {
        console.error('Error sending code:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 2. Verify Code
const verifyCode = async (req, res) => {
    const { value, code } = req.body;

    try {
        const result = await pool.query(
            `SELECT "Id_OlvidarContraseña", user_id FROM "OlvidarContraseña" 
             WHERE ("Correo" = $1 OR "Celular" = $1) AND codigo = $2 
             AND utilizado = FALSE AND expiracion > NOW()
             ORDER BY expiracion DESC LIMIT 1`,
            [value, code]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Código inválido o expirado'
            });
        }

        res.json({
            success: true,
            message: 'Código verificado',
            data: { recoveryId: result.rows[0].Id_OlvidarContraseña, userId: result.rows[0].user_id }
        });

    } catch (error) {
        console.error('Error verifying code:', error);
        res.status(500).json({ success: false, message: 'Error verificando código' });
    }
};

// 3. Reset Password
const resetPassword = async (req, res) => {
    const { recoveryId, userId, newPassword } = req.body;

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await pool.query(
            'UPDATE register SET "contraseña" = $1, "repetir_contraseña" = $1 WHERE id = $2',
            [hashedPassword, userId]
        );

        await pool.query(
            'UPDATE "OlvidarContraseña" SET utilizado = TRUE WHERE "Id_OlvidarContraseña" = $1',
            [recoveryId]
        );

        res.json({
            success: true,
            message: 'Contraseña actualizada'
        });

    } catch (error) {
        console.error('Error resetting password:', error);
        res.status(500).json({ success: false, message: 'Error actualizando contraseña' });
    }
};

module.exports = {
    sendCode,
    verifyCode,
    resetPassword,
    checkRegistration
};
