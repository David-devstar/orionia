const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Registrar nuevo usuario
const registerUser = async (req, res) => {
    try {
        console.log('📝 Registro request body:', req.body);
        const { nombre_completo, email, contraseña, repetir_contraseña } = req.body;
        console.log('📝 Extracted data:', { nombre_completo, email, contraseña: contraseña ? '***' : 'undefined', repetir_contraseña: repetir_contraseña ? '***' : 'undefined' });

        // Validaciones básicas
        if (!nombre_completo || !email || !contraseña || !repetir_contraseña) {
            console.log('❌ Validation failed - missing fields');
            return res.status(400).json({
                success: false,
                message: 'Todos los campos son obligatorios'
            });
        }

        // Validar formato de email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'El formato del email no es válido'
            });
        }

        // Validar que las contraseñas coincidan
        if (contraseña !== repetir_contraseña) {
            return res.status(400).json({
                success: false,
                message: 'Las contraseñas no coinciden'
            });
        }

        // Validar longitud de contraseña
        if (contraseña.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'La contraseña debe tener al menos 6 caracteres'
            });
        }

        // Verificar si el email ya existe
        const existingUser = await pool.query(
            'SELECT id FROM register WHERE email = $1',
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Este email ya está registrado'
            });
        }

        // Encriptar contraseña
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(contraseña, saltRounds);
        const hashedRepeatPassword = await bcrypt.hash(repetir_contraseña, saltRounds);


        // Insertar nuevo usuario en la base de datos principal
        const result = await pool.query(
            `INSERT INTO register (nombre_completo, email, contraseña, repetir_contraseña, created_at, updated_at) 
             VALUES ($1, $2, $3, $4, NOW(), NOW()) 
             RETURNING id, nombre_completo, email, created_at`,
            [nombre_completo, email, hashedPassword, hashedRepeatPassword]
        );

        const newUser = result.rows[0];


        // Insertar también en la tabla Usuario para el splash/profile
        await pool.query(
            `INSERT INTO "Usuario" ("Id_Usuario", "NombreUsuario") VALUES ($1, $2) ON CONFLICT ("Id_Usuario") DO UPDATE SET "NombreUsuario" = EXCLUDED."NombreUsuario"`,
            [newUser.id, nombre_completo]
        );

        // Poblar informacion_personal para el splash/profile
        await pool.query(
            `INSERT INTO informacion_personal (user_id, nombre_completo, foto_perfil) VALUES ($1, $2, $3) ON CONFLICT (user_id) DO UPDATE SET nombre_completo = EXCLUDED.nombre_completo`,
            [newUser.id, nombre_completo, '']
        );

        // También crear entrada en la tabla iniciar_sesion para futuras autenticaciones
        await pool.query(
            `INSERT INTO iniciar_sesion (correo, contraseña, user_id, created_at) 
             VALUES ($1, $2, $3, NOW())`,
            [email, hashedPassword, newUser.id]
        );

        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente',
            data: {
                id: newUser.id,
                nombre_completo: newUser.nombre_completo,
                email: newUser.email,
                email: newUser.email,
                created_at: newUser.created_at
            },
            token: jwt.sign(
                { user_id: newUser.id, email: newUser.email },
                process.env.JWT_SECRET || 'your_jwt_secret_key_here',
                { expiresIn: process.env.JWT_EXPIRE || '24h' }
            )
        });

    } catch (error) {
        console.error('Error en registro de usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// Obtener todos los usuarios registrados (para administración)
const getAllUsers = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, nombre_completo, email, created_at FROM register ORDER BY created_at DESC'
        );

        res.json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });

    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// Verificar si un email ya existe
const checkEmail = async (req, res) => {
    try {
        const { email } = req.params;

        const result = await pool.query(
            'SELECT id FROM register WHERE email = $1',
            [email]
        );

        res.json({
            success: true,
            exists: result.rows.length > 0
        });

    } catch (error) {
        console.error('Error al verificar email:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

module.exports = {
    registerUser,
    getAllUsers,
    checkEmail
};