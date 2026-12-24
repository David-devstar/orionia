const { pool } = require('../config/db');
const otplib = require('otplib');
const QRCode = require('qrcode');
const bcrypt = require('bcryptjs');
const { createDefaultConfig } = require('./sessionExpiration.controller');

// Configuración global de OTP
// La especificación requiere cambiar el código cada 60 segundos
const STEP_TIME = 60;

/**
 * Obtener el estado actual de 2FA del usuario
 */
const getStatus = async (req, res) => {
    const userId = req.user.user_id;

    try {
        const result = await pool.query(
            'SELECT "Activo" FROM "VerificacionPasos" WHERE "Id_Usuario" = $1',
            [userId]
        );

        const isActive = result.rows.length > 0 ? result.rows[0].Activo : false;

        return res.json({
            success: true,
            active: isActive
        });
    } catch (error) {
        console.error('Error al obtener estado de 2FA:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor al verificar el estado de 2FA.'
        });
    }
};

/**
 * Iniciar configuración de 2FA (Generar secreto y QR)
 */
const setup2FA = async (req, res) => {
    const userId = req.user.user_id;
    const email = req.user.email;

    try {
        // Verificar si ya está activo
        const statusResult = await pool.query(
            'SELECT "Activo" FROM "VerificacionPasos" WHERE "Id_Usuario" = $1',
            [userId]
        );

        if (statusResult.rows.length > 0 && statusResult.rows[0].Activo) {
            return res.status(400).json({
                success: false,
                message: 'La verificación en dos pasos ya está activa para este usuario.'
            });
        }

        // Generar clave única base32
        const secret = otplib.generateSecret();

        // Construir URL de TOTP con el paso de 60 segundos
        // Google Authenticator y otras apps leen el parámetro period para ajustar su refresco
        const otpauth = otplib.generateURI({
            secret,
            label: email,
            issuer: 'ORIONIA',
            step: STEP_TIME
        });

        // Convertir URL a código QR en formato Base64
        const qrCodeUrl = await QRCode.toDataURL(otpauth);

        // Guardar/Actualizar el secreto en estado INACTIVO
        const existingRow = await pool.query(
            'SELECT "Id_VerificaciónPasos" FROM "VerificacionPasos" WHERE "Id_Usuario" = $1',
            [userId]
        );

        if (existingRow.rows.length > 0) {
            await pool.query(
                'UPDATE "VerificacionPasos" SET "Secreto" = $1, "Activo" = FALSE, "Verificacion" = NULL WHERE "Id_Usuario" = $2',
                [secret, userId]
            );
        } else {
            await pool.query(
                'INSERT INTO "VerificacionPasos" ("Id_Usuario", "Secreto", "Activo", "Verificacion") VALUES ($1, $2, FALSE, NULL)',
                [userId, secret]
            );
        }

        return res.json({
            success: true,
            secret,
            qrCodeUrl
        });

    } catch (error) {
        console.error('Error al configurar 2FA:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor al iniciar configuración de 2FA.'
        });
    }
};

/**
 * Verificar código TOTP y activar 2FA
 */
const verify2FA = async (req, res) => {
    const userId = req.user.user_id;
    const { code } = req.body;

    if (!code || !/^\d{6}$/.test(code)) {
        return res.status(400).json({
            success: false,
            message: 'Código de verificación inválido. Debe tener exactamente 6 dígitos.'
        });
    }

    try {
        // Obtener el secreto guardado para este usuario
        const result = await pool.query(
            'SELECT "Secreto", "Activo" FROM "VerificacionPasos" WHERE "Id_Usuario" = $1',
            [userId]
        );

        if (result.rows.length === 0 || !result.rows[0].Secreto) {
            return res.status(400).json({
                success: false,
                message: 'No se ha iniciado la configuración de 2FA. Genera un QR primero.'
            });
        }

        const { Secreto: secret, Activo: isActive } = result.rows[0];

        // Validar el código ingresado contra el secreto usando step de 60 segundos
        // Usamos un window de 1 (permite 60s antes o 60s después) por si los relojes difieren
        const verifyResult = await otplib.verify({
            token: code,
            secret,
            step: STEP_TIME,
            window: 1
        });

        // Guardar el código digitado por el usuario en la base de datos (se guarda como entero)
        const codeInt = parseInt(code, 10);
        await pool.query(
            'UPDATE "VerificacionPasos" SET "Verificacion" = $1 WHERE "Id_Usuario" = $2',
            [codeInt, userId]
        );

        if (!verifyResult.valid) {
            return res.status(400).json({
                success: false,
                message: 'El código de seguridad es incorrecto o ha expirado. Revisa tu app de autenticación.'
            });
        }

        // Si es válido, activar definitivamente el 2FA
        await pool.query(
            'UPDATE "VerificacionPasos" SET "Activo" = TRUE WHERE "Id_Usuario" = $1',
            [userId]
        );

        return res.json({
            success: true,
            message: 'Verificación en dos pasos (2FA) activada exitosamente.'
        });

    } catch (error) {
        console.error('Error al verificar 2FA:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno al procesar la verificación.'
        });
    }
};

/**
 * Desactivar 2FA
 */
const disable2FA = async (req, res) => {
    const userId = req.user.user_id;
    const { password } = req.body;

    if (!password) {
        return res.status(400).json({
            success: false,
            message: 'La contraseña es obligatoria para desactivar el 2FA.'
        });
    }

    try {
        // Verificar contraseña del usuario antes de desactivar por seguridad
        const userResult = await pool.query(
            'SELECT "contraseña" FROM register WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado.'
            });
        }

        const storedPassword = userResult.rows[0].contraseña;
        const passwordMatch = await bcrypt.compare(password, storedPassword);

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'La contraseña ingresada es incorrecta.'
            });
        }

        // Proceder a desactivar y resetear campos en VerificacionPasos
        await pool.query(
            'UPDATE "VerificacionPasos" SET "Activo" = FALSE, "Secreto" = NULL, "Verificacion" = NULL WHERE "Id_Usuario" = $1',
            [userId]
        );

        return res.json({
            success: true,
            message: 'Verificación en dos pasos (2FA) desactivada exitosamente.'
        });

    } catch (error) {
        console.error('Error al desactivar 2FA:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor al desactivar el 2FA.'
        });
    }
};

/**
 * Verificar código TOTP durante el login con PIN (sin JWT previo)
 * Recibe: email + code
 * Responde: success + token JWT si el código es válido
 */
const jwt = require('jsonwebtoken');

const verifyLoginCode = async (req, res) => {
    const { email, code } = req.body;

    if (!email || !code || !/^\d{6}$/.test(code)) {
        return res.status(400).json({
            success: false,
            message: 'Correo y código de 6 dígitos son requeridos.'
        });
    }

    try {
        // Buscar el usuario para obtener su id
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

        const user = userResult.rows[0];

        // Obtener el secreto 2FA del usuario
        const tfaResult = await pool.query(
            'SELECT "Secreto", "Activo" FROM "VerificacionPasos" WHERE "Id_Usuario" = $1',
            [user.id]
        );

        if (tfaResult.rows.length === 0 || !tfaResult.rows[0].Activo || !tfaResult.rows[0].Secreto) {
            return res.status(400).json({
                success: false,
                message: '2FA no está configurado para esta cuenta.'
            });
        }

        const secret = tfaResult.rows[0].Secreto;

        // Verificar el código TOTP
        const verifyResult = await otplib.verify({
            token: code,
            secret,
            step: STEP_TIME,
            window: 1
        });

        // Guardar el código digitado en la base de datos
        const codeInt = parseInt(code, 10);
        await pool.query(
            'UPDATE "VerificacionPasos" SET "Verificacion" = $1 WHERE "Id_Usuario" = $2',
            [codeInt, user.id]
        );

        if (!verifyResult.valid) {
            return res.status(401).json({
                success: false,
                message: 'Código incorrecto o expirado. Revisa tu app Google Authenticator.'
            });
        }

        // Generar JWT para el usuario
        const token = jwt.sign(
            { user_id: user.id, email: user.email },
            process.env.JWT_SECRET || 'your_jwt_secret_key_here',
            { expiresIn: process.env.JWT_EXPIRE || '24h' }
        );

        // Crear configuración de expiración de sesión por defecto si no existe
        await createDefaultConfig(user.id);

        console.log(`✅ Login 2FA exitoso para: ${email}`);

        return res.json({
            success: true,
            message: 'Verificación 2FA exitosa. Accediendo...',
            data: {
                id: user.id,
                nombre_completo: user.nombre_completo,
                email: user.email,
                login_time: new Date().toISOString()
            },
            token
        });

    } catch (error) {
        console.error('❌ Error en verifyLoginCode:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor.'
        });
    }
};

module.exports = {
    getStatus,
    setup2FA,
    verify2FA,
    disable2FA,
    verifyLoginCode
};
