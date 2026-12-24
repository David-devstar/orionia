const { pool } = require('../config/db');

/**
 * Controlador para la configuración de expiración de sesión
 * 
 * Permite a los usuarios configurar:
 * - Tiempo de inactividad (en minutos)
 * - Tiempo de advertencia antes de expirar (en segundos)
 * - Activar/desactivar la expiración automática
 */

/**
 * Obtener la configuración actual de expiración de sesión del usuario
 * GET /api/session-expiration
 */
const getSessionConfig = async (req, res) => {
    try {
        const userId = req.user.user_id;

        // Buscar la configuración existente
        const result = await pool.query(
            `SELECT 
                tiempo_inactividad, 
                tiempo_advertencia, 
                activado 
            FROM expiracion_sesion 
            WHERE id_usuario = $1`,
            [userId]
        );

        if (result.rows.length === 0) {
            // Si no existe configuración, crear una con valores por defecto
            await pool.query(
                `INSERT INTO expiracion_sesion (id_usuario, tiempo_inactividad, tiempo_advertencia, activado)
                 VALUES ($1, 900, 60, true)`,
                [userId]
            );

            return res.json({
                success: true,
                data: {
                    inactivityMinutes: 15,
                    warningSeconds: 60,
                    active: true
                }
            });
        }

        const config = result.rows[0];

        return res.json({
            success: true,
            data: {
                inactivityMinutes: Math.floor(config.tiempo_inactividad / 60),
                warningSeconds: config.tiempo_advertencia,
                active: config.activado
            }
        });

    } catch (error) {
        console.error('❌ Error al obtener configuración de expiración:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener la configuración de expiración de sesión.'
        });
    }
};

/**
 * Actualizar la configuración de expiración de sesión del usuario
 * PUT /api/session-expiration
 */
const updateSessionConfig = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { inactivityMinutes, warningSeconds, active } = req.body;

        // Validaciones
        if (inactivityMinutes === undefined || warningSeconds === undefined || active === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Todos los campos son requeridos: inactivityMinutes, warningSeconds, active.'
            });
        }

        if (inactivityMinutes < 1 || inactivityMinutes > 60) {
            return res.status(400).json({
                success: false,
                message: 'El tiempo de inactividad debe estar entre 1 y 60 minutos.'
            });
        }

        if (warningSeconds < 5 || warningSeconds > 60) {
            return res.status(400).json({
                success: false,
                message: 'El tiempo de advertencia debe estar entre 5 y 60 segundos.'
            });
        }

        const inactivitySeconds = inactivityMinutes * 60;

        if (warningSeconds >= inactivitySeconds) {
            return res.status(400).json({
                success: false,
                message: 'El tiempo de advertencia debe ser menor que el tiempo de inactividad.'
            });
        }

        // Verificar si existe una configuración
        const existing = await pool.query(
            'SELECT id_expiracion_sesion FROM expiracion_sesion WHERE id_usuario = $1',
            [userId]
        );

        if (existing.rows.length === 0) {
            // Crear nueva configuración
            await pool.query(
                `INSERT INTO expiracion_sesion (id_usuario, tiempo_inactividad, tiempo_advertencia, activado)
                 VALUES ($1, $2, $3, $4)`,
                [userId, inactivitySeconds, warningSeconds, active]
            );
        } else {
            // Actualizar configuración existente
            await pool.query(
                `UPDATE expiracion_sesion 
                 SET tiempo_inactividad = $1, tiempo_advertencia = $2, activado = $3
                 WHERE id_usuario = $4`,
                [inactivitySeconds, warningSeconds, active, userId]
            );
        }

        console.log(`✅ Configuración de expiración actualizada para usuario ${userId}: ${inactivityMinutes}min, ${warningSeconds}s advertencia, activo: ${active}`);

        return res.json({
            success: true,
            message: 'Configuración de expiración de sesión actualizada correctamente.',
            data: {
                inactivityMinutes,
                warningSeconds,
                active
            }
        });

    } catch (error) {
        console.error('❌ Error al actualizar configuración de expiración:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al actualizar la configuración de expiración de sesión.'
        });
    }
};

/**
 * Crear configuración por defecto para un usuario nuevo
 * Esta función puede ser llamada desde otros controladores (login, register)
 */
const createDefaultConfig = async (userId) => {
    try {
        const existing = await pool.query(
            'SELECT id_expiracion_sesion FROM expiracion_sesion WHERE id_usuario = $1',
            [userId]
        );

        if (existing.rows.length === 0) {
            await pool.query(
                `INSERT INTO expiracion_sesion (id_usuario, tiempo_inactividad, tiempo_advertencia, activado)
                 VALUES ($1, 900, 60, true)`,
                [userId]
            );
            console.log(`✅ Configuración de expiración por defecto creada para usuario ${userId}`);
        }
    } catch (error) {
        console.error('❌ Error al crear configuración por defecto:', error);
    }
};

module.exports = {
    getSessionConfig,
    updateSessionConfig,
    createDefaultConfig
};
