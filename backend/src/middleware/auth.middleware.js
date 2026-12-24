const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const verifyToken = async (req, res, next) => {
    try {
        const token = req.body.token || req.query.token || req.headers['x-access-token'] || req.headers['authorization'];

        if (!token) {
            return res.status(403).json({
                success: false,
                message: 'Token de acceso requerido para esta operación'
            });
        }

        // Handle Bearer token format
        const tokenString = token.startsWith('Bearer ') ? token.slice(7, token.length) : token;

        // Verificar y decodificar token
        const decoded = jwt.verify(tokenString, process.env.JWT_SECRET || 'your_jwt_secret_key_here');

        // Verificar que el usuario existe en la base de datos
        const userResult = await pool.query(
            'SELECT id, email, nombre_completo FROM register WHERE id = $1',
            [decoded.user_id]
        );

        if (userResult.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        // Agregar información del usuario a la request
        req.user = {
            user_id: decoded.user_id,
            email: decoded.email,
            nombre_completo: userResult.rows[0].nombre_completo
        };

        next();
    } catch (err) {
        console.error('Error en verificación de token:', err);

        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expirado. Por favor, inicia sesión nuevamente'
            });
        }

        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Token inválido'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

module.exports = verifyToken;
