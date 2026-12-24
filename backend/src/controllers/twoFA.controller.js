const { pool } = require('../config/db');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const bcrypt = require('bcryptjs');
const CryptoJS = require('crypto-js');
const jwt = require('jsonwebtoken');

// Clave de encriptación (en producción, debe estar en variables de entorno)
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'OrionIA_2FA_Secret_Key_2026_Secure';

/**
 * Encriptar el secret usando AES
 */
const encryptSecret = (secret) => {
    return CryptoJS.AES.encrypt(secret, ENCRYPTION_KEY).toString();
};

/**
 * Desencriptar el secret usando AES
 */
const decryptSecret = (encryptedSecret) => {
    const bytes = CryptoJS.AES.decrypt(encryptedSecret, ENCRYPTION_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
};

/**
 * Controlador de Autenticación de Dos Factores (2FA)
 * Utiliza Google Authenticator con algoritmo TOTP
 */

/**
 * Configurar 2FA - Generar secret y QR code
 * POST /api/2fa/setup
 */
const setup2FA = async (req, res) => {
    const { email } = req.body;
    const userId = req.user.user_id;

    try {
        // Verificar que el email corresponda al usuario autenticado
        const userResult = await pool.query(
            'SELECT id, email, nombre_completo FROM register WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado.'
            });
        }

        const user = userResult.rows[0];

        if (user.email !== email) {
            return res.status(403).json({
                success: false,
                message: 'El correo no coincide con tu cuenta.'
            });
        }

        // Verificar si ya tiene 2FA configurado
        const existing2FA = await pool.query(
            'SELECT id_activacion_pasos, activado FROM activacion_pasos WHERE correo = $1',
            [email]
        );

        if (existing2FA.rows.length > 0 && existing2FA.rows[0].activado) {
            return res.status(400).json({
                success: false,
                message: '2FA ya está activado para esta cuenta.'
            });
        }

        // Generar secret para TOTP
        const secret = speakeasy.generateSecret({
            name: `OrionIA Cloud (${user.nombre_completo})`,
            issuer: 'OrionIA Cloud',
            length: 32
        });

        // Encriptar el secret antes de guardarlo (AES reversible)
        const encryptedSecret = encryptSecret(secret.base32);

        // Guardar o actualizar en la base de datos
        if (existing2FA.rows.length > 0) {
            await pool.query(
                'UPDATE activacion_pasos SET secret_key = $1, activado = FALSE WHERE correo = $2',
                [encryptedSecret, email]
            );
        } else {
            await pool.query(
                'INSERT INTO activacion_pasos (correo, secret_key, activado) VALUES ($1, $2, FALSE)',
                [email, encryptedSecret]
            );
        }

        // Generar QR code
        const qrCodeDataURL = await QRCode.toDataURL(secret.otpauth_url);

        console.log(`✅ 2FA setup iniciado para: ${email}`);

        return res.json({
            success: true,
            message: '2FA configurado. Escanea el código QR con Google Authenticator.',
            data: {
                secret: secret.base32, // Para mostrar manualmente si no puede escanear QR
                qrCode: qrCodeDataURL,
                tempSecret: secret.base32 // Necesario para verificar en el siguiente paso
            }
        });

    } catch (error) {
        console.error('❌ Error en setup2FA:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor.'
        });
    }
};

/**
 * Activar 2FA - Verificar código y activar
 * POST /api/2fa/activate
 */
const activate2FA = async (req, res) => {
    const { email, token, tempSecret } = req.body;
    const userId = req.user.user_id;

    if (!email || !token || !tempSecret) {
        return res.status(400).json({
            success: false,
            message: 'Todos los campos son requeridos.'
        });
    }

    if (!/^\d{6}$/.test(token)) {
        return res.status(400).json({
            success: false,
            message: 'El código debe ser de 6 dígitos.'
        });
    }

    try {
        // Verificar usuario
        const userResult = await pool.query(
            'SELECT id, email FROM register WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0 || userResult.rows[0].email !== email) {
            return res.status(403).json({
                success: false,
                message: 'No autorizado.'
            });
        }

        // Verificar el código TOTP
        const verified = speakeasy.totp.verify({
            secret: tempSecret,
            encoding: 'base32',
            token: token,
            window: 2 // Permite un margen de ±60 segundos
        });

        if (!verified) {
            return res.status(401).json({
                success: false,
                message: 'Código incorrecto. Intenta nuevamente.'
            });
        }

        // Activar 2FA en la base de datos
        const encryptedSecret = encryptSecret(tempSecret);

        await pool.query(
            `UPDATE activacion_pasos 
             SET secret_key = $1, activado = TRUE, fecha_activacion = CURRENT_TIMESTAMP 
             WHERE correo = $2`,
            [encryptedSecret, email]
        );

        console.log(`✅ 2FA activado para: ${email}`);

        return res.json({
            success: true,
            message: '2FA activado exitosamente. Ahora tu cuenta está protegida.'
        });

    } catch (error) {
        console.error('❌ Error en activate2FA:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor.'
        });
    }
};

/**
 * Verificar código 2FA durante el login
 * POST /api/2fa/verify
 */
const verify2FA = async (req, res) => {
    const { email, token } = req.body;

    if (!email || !token) {
        return res.status(400).json({
            success: false,
            message: 'Email y código son requeridos.'
        });
    }

    if (!/^\d{6}$/.test(token)) {
        return res.status(400).json({
            success: false,
            message: 'El código debe ser de 6 dígitos.'
        });
    }

    try {
        // Obtener configuración 2FA del usuario
        const result = await pool.query(
            'SELECT secret_key, activado FROM activacion_pasos WHERE correo = $1',
            [email]
        );

        if (result.rows.length === 0 || !result.rows[0].activado) {
            return res.status(404).json({
                success: false,
                message: '2FA no está configurado para esta cuenta.'
            });
        }

        const { secret_key } = result.rows[0];

        // Desencriptar el secret
        const decryptedSecret = decryptSecret(secret_key);

        // Verificar el código TOTP
        const verified = speakeasy.totp.verify({
            secret: decryptedSecret,
            encoding: 'base32',
            token: token,
            window: 2 // Permite un margen de ±60 segundos
        });

        if (!verified) {
            return res.status(401).json({
                success: false,
                message: 'Código incorrecto. Intenta nuevamente.'
            });
        }

        // Obtener datos del usuario para el token
        const userResult = await pool.query(
            'SELECT id, nombre_completo, email FROM register WHERE email = $1',
            [email]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado.'
            });
        }

        console.log(`✅ 2FA verificado para: ${email}`);

        return res.json({
            success: true,
            message: 'Código 2FA verificado exitosamente.',
            data: {
                id: userResult.rows[0].id,
                nombre_completo: userResult.rows[0].nombre_completo,
                email: userResult.rows[0].email
            }
        });

    } catch (error) {
        console.error('❌ Error en verify2FA:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor.'
        });
    }
};

/**
 * Verificar si el usuario tiene 2FA activado
 * GET /api/2fa/status
 */
const get2FAStatus = async (req, res) => {
    const userId = req.user.user_id;

    try {
        const userResult = await pool.query(
            'SELECT email FROM register WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado.'
            });
        }

        const email = userResult.rows[0].email;

        const result = await pool.query(
            'SELECT activado, fecha_activacion FROM activacion_pasos WHERE correo = $1',
            [email]
        );

        if (result.rows.length === 0) {
            return res.json({
                success: true,
                data: {
                    enabled: false,
                    activationDate: null
                }
            });
        }

        return res.json({
            success: true,
            data: {
                enabled: result.rows[0].activado,
                activationDate: result.rows[0].fecha_activacion
            }
        });

    } catch (error) {
        console.error('❌ Error en get2FAStatus:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor.'
        });
    }
};

/**
 * Desactivar 2FA
 * POST /api/2fa/disable
 */
const disable2FA = async (req, res) => {
    const { email, password } = req.body;
    const userId = req.user.user_id;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email y contraseña son requeridos.'
        });
    }

    try {
        const userResult = await pool.query(
            'SELECT id, email, contraseña FROM register WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0 || userResult.rows[0].email !== email) {
            return res.status(403).json({
                success: false,
                message: 'No autorizado.'
            });
        }

        // Verificar contraseña
        const passwordMatch = await bcrypt.compare(password, userResult.rows[0].contraseña);
        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Contraseña incorrecta.'
            });
        }

        // Desactivar 2FA
        await pool.query(
            'DELETE FROM activacion_pasos WHERE correo = $1',
            [email]
        );

        console.log(`✅ 2FA desactivado para: ${email}`);

        return res.json({
            success: true,
            message: '2FA desactivado exitosamente.'
        });

    } catch (error) {
        console.error('❌ Error en disable2FA:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor.'
        });
    }
};

module.exports = {
    setup2FA,
    activate2FA,
    verify2FA,
    get2FAStatus,
    disable2FA
};
