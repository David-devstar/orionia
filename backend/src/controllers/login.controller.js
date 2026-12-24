const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createDefaultConfig } = require('./sessionExpiration.controller');

// Cerrar sesión
const logoutUser = async (req, res) => {
    try {
        const { reason } = req.body;
        if (reason === 'inactivity') {
            console.log('🔒 Sesión cerrada por inactividad desde el frontend.');
        } else {
            console.log('🔒 Sesión cerrada por el usuario.');
        }
        res.status(200).json({
            success: true,
            message: 'Sesión cerrada correctamente'
        });
    } catch (error) {
        console.error('Error en logout:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// Iniciar sesión
const loginUser = async (req, res) => {
    try {
        console.log('Login request body:', req.body);
        const { correo, contraseña } = req.body;
        console.log('Extracted data:', { correo, contraseña: contraseña ? '***' : 'undefined' });

        // Validaciones básicas
        if (!correo || !contraseña) {
            return res.status(400).json({
                success: false,
                message: 'Email y contraseña son obligatorios'
            });
        }

        // Validar formato de email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(correo)) {
            return res.status(400).json({
                success: false,
                message: 'El formato del email no es válido'
            });
        }

        // Buscar usuario en la tabla register
        const userResult = await pool.query(
            'SELECT id, nombre_completo, email, contraseña FROM register WHERE email = $1',
            [correo]
        );

        if (userResult.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Email o contraseña incorrectos'
            });
        }

        const user = userResult.rows[0];

        // Verificar contraseña
        const isPasswordValid = await bcrypt.compare(contraseña, user.contraseña);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Email o contraseña incorrectos'
            });
        }

        // ══════════════════════════════════════════════════════════════════
        // Verificar si el usuario tiene 2FA activado
        // ══════════════════════════════════════════════════════════════════
        const twoFACheck = await pool.query(
            'SELECT "Activo" FROM "VerificacionPasos" WHERE "Id_Usuario" = $1 AND "Activo" = TRUE',
            [user.id]
        );

        const has2FA = twoFACheck.rows.length > 0;

        // Si tiene 2FA activado, NO generar JWT todavía
        if (has2FA) {
            console.log(`⚠️  Usuario ${correo} tiene 2FA activado, requiere verificación`);

            // Registrar el inicio de sesión pendiente
            await pool.query(
                `INSERT INTO iniciar_sesion (correo, contraseña, user_id, last_login, created_at) 
                 VALUES ($1, $2, $3, NOW(), NOW())`,
                [correo, user.contraseña, user.id]
            );

            return res.json({
                success: true,
                message: 'Credenciales correctas. Se requiere verificación 2FA.',
                requires2FA: true,
                data: {
                    email: user.email,
                    nombre_completo: user.nombre_completo
                }
            });
        }

        // Si NO tiene 2FA, proceder normalmente
        // Registrar el inicio de sesión en la tabla iniciar_sesion
        await pool.query(
            `INSERT INTO iniciar_sesion (correo, contraseña, user_id, last_login, created_at) 
             VALUES ($1, $2, $3, NOW(), NOW())`,
            [correo, user.contraseña, user.id]
        );

        // Crear configuración de expiración de sesión por defecto si no existe
        await createDefaultConfig(user.id);

        // Sincronizar nombre en la tabla Usuario usando Id_Usuario
        await pool.query(
            `INSERT INTO "Usuario" ("Id_Usuario", "NombreUsuario") VALUES ($1, $2) ON CONFLICT ("Id_Usuario") DO UPDATE SET "NombreUsuario" = EXCLUDED."NombreUsuario"`,
            [user.id, user.nombre_completo]
        );

        // Si el correo es @orionia.com, asegurar que tenga los correos de bienvenida y migración (Permanencia)
        if (correo.toLowerCase().endsWith('@orionia.com')) {
            try {
                const nowFormat = new Intl.DateTimeFormat('es-CO', {
                    dateStyle: 'full',
                    timeStyle: 'medium',
                    timeZone: 'America/Bogota'
                }).format(new Date());

                // 1. Verificar y asegurar correo de Bienvenida
                const welcomeCheck = await pool.query(
                    'SELECT "Id_Correo" FROM "Correo" WHERE "Destino" = $1 AND "Asunto" = $2 LIMIT 1',
                    [correo, '¡Bienvenido a la Familia OrionIA Cloud!']
                );

                if (welcomeCheck.rows.length === 0) {
                    const welcomeContent = `Es un placer darte la bienvenida oficial a la familia OrionIA. Tu cuenta ha sido validada y ahora formas parte de nuestro ecosistema tecnológico de élite.\n\nTu Credencial OrionIA: ${correo}\n\nCon tu nueva cuenta @orionia.com, tienes acceso ilimitado a nuestra infraestructura, servicios de IA y herramientas de gestión avanzada.`;

                    await pool.query(
                        `INSERT INTO "Correo" ("Destino", "Asunto", "Categoria", "Descripcion", "Remitente", "Leido", "Imagen", "Archivo") 
                         VALUES ($1, $2, $3, $4, $5, false, '', '')`,
                        [correo, '¡Bienvenido a la Familia OrionIA Cloud!', 'Servicios', welcomeContent, 'system@orionia.com']
                    );
                    console.log('✅ Correo de bienvenida restaurado/creado para:', correo);
                }

                // 2. Insertar notificación de este inicio de sesión específico
                await pool.query(
                    `INSERT INTO "Correo" ("Destino", "Asunto", "Categoria", "Descripcion", "Remitente", "Leido", "Imagen", "Archivo") 
                     VALUES ($1, $2, $3, $4, $5, false, '', '')`,
                    [
                        correo,
                        'Notificación de Inicio de Sesión - OrionIA Cloud',
                        'Servicios',
                        `Hola ${user.nombre_completo},\n\nHas iniciado sesión exitosamente en tu cuenta corporativa de OrionIA Cloud.\n\nFecha y Hora: ${nowFormat}\n\nEste es un mensaje de seguridad para confirmar tu acceso a la plataforma.`,
                        'security@orionia.com'
                    ]
                );
                console.log('✅ Notificación de inicio de sesión registrada para:', correo);

            } catch (mailError) {
                console.error('❌ Error al gestionar correos permanentes en login:', mailError);
            }
        }

        // Respuesta exitosa (sin enviar la contraseña)
        res.status(200).json({
            success: true,
            message: 'Inicio de sesión exitoso',
            data: {
                id: user.id,
                nombre_completo: user.nombre_completo,
                email: user.email,
                email: user.email,
                login_time: new Date().toISOString()
            },
            token: jwt.sign(
                { user_id: user.id, email: user.email },
                process.env.JWT_SECRET || 'your_jwt_secret_key_here',
                { expiresIn: process.env.JWT_EXPIRE || '24h' }
            )
        });

    } catch (error) {
        console.error('Error en inicio de sesión:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// Obtener historial de inicios de sesión
const getLoginHistory = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                is.id,
                is.correo,
                is.last_login,
                r.nombre_completo,
                r.email as registered_email
            FROM iniciar_sesion is
            LEFT JOIN register r ON is.user_id = r.id
            ORDER BY is.last_login DESC
            LIMIT 50
        `);

        res.json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });

    } catch (error) {
        console.error('Error al obtener historial de login:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// Verificar validez del token de sesión
const verifyAuth = async (req, res) => {
    try {
        const token = req.headers['authorization'] || req.body.token || req.query.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No se proporcionó token'
            });
        }

        // Handle Bearer token format if present
        const tokenString = token.startsWith('Bearer ') ? token.slice(7, token.length) : token;

        try {
            const decoded = jwt.verify(tokenString, process.env.JWT_SECRET || 'your_jwt_secret_key_here');

            // Si el token es válido, devolver información del usuario
            // Opcional: Verificar que el usuario aún exista en la BD
            const result = await pool.query(
                'SELECT id, nombre_completo, email FROM register WHERE id = $1',
                [decoded.user_id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            res.json({
                success: true,
                valid: true,
                data: result.rows[0]
            });

        } catch (err) {
            return res.status(401).json({
                success: false,
                valid: false,
                message: 'Token inválido o expirado'
            });
        }

    } catch (error) {
        console.error('Error al verificar autenticación:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

module.exports = {
    loginUser,
    getLoginHistory,
    verifyAuth,
    logoutUser
};