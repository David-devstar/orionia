const { pool } = require('../config/db');

// Obtener carrito del usuario
const getUserCart = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const result = await pool.query(
            `SELECT * FROM carrito WHERE user_id = $1 ORDER BY created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });

    } catch (error) {
        console.error('Error al obtener carrito:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener carrito',
            error: error.message
        });
    }
};

// Agregar producto al carrito
const addToCart = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const {
            producto_id,
            producto_nombre,
            producto_precio,
            producto_descripcion,
            producto_categoria,
            producto_visual,
            cantidad = 1
        } = req.body;

        // Validaciones
        if (!producto_id || !producto_nombre || !producto_precio) {
            return res.status(400).json({
                success: false,
                message: 'Datos del producto incompletos'
            });
        }

        // Verificar si el producto ya existe en el carrito
        const existingItem = await pool.query(
            'SELECT * FROM carrito WHERE user_id = $1 AND producto_id = $2',
            [userId, producto_id]
        );

        if (existingItem.rows.length > 0) {
            // Actualizar cantidad si ya existe
            const newQuantity = existingItem.rows[0].cantidad + cantidad;
            const updateResult = await pool.query(
                `UPDATE carrito 
                 SET cantidad = $1, updated_at = CURRENT_TIMESTAMP 
                 WHERE user_id = $2 AND producto_id = $3 
                 RETURNING *`,
                [newQuantity, userId, producto_id]
            );

            res.json({
                success: true,
                message: 'Cantidad actualizada en el carrito',
                data: updateResult.rows[0]
            });
        } else {
            // Insertar nuevo producto
            const insertResult = await pool.query(
                `INSERT INTO carrito 
                 (user_id, producto_id, producto_nombre, producto_precio, producto_descripcion, 
                  producto_categoria, producto_visual, cantidad) 
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
                 RETURNING *`,
                [userId, producto_id, producto_nombre, producto_precio, producto_descripcion,
                    producto_categoria, producto_visual, cantidad]
            );

            res.json({
                success: true,
                message: 'Producto agregado al carrito',
                data: insertResult.rows[0]
            });
        }

    } catch (error) {
        console.error('Error al agregar al carrito:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al agregar al carrito',
            error: error.message
        });
    }
};

// Actualizar cantidad de producto en carrito
const updateCartItem = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { producto_id, cantidad } = req.body;

        if (!producto_id || cantidad < 1) {
            return res.status(400).json({
                success: false,
                message: 'Datos inválidos'
            });
        }

        const result = await pool.query(
            `UPDATE carrito 
             SET cantidad = $1, updated_at = CURRENT_TIMESTAMP 
             WHERE user_id = $2 AND producto_id = $3 
             RETURNING *`,
            [cantidad, userId, producto_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado en el carrito'
            });
        }

        res.json({
            success: true,
            message: 'Cantidad actualizada',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error al actualizar carrito:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al actualizar carrito',
            error: error.message
        });
    }
};

// Eliminar producto del carrito
const removeFromCart = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { producto_id } = req.params;

        const result = await pool.query(
            'DELETE FROM carrito WHERE user_id = $1 AND producto_id = $2 RETURNING *',
            [userId, producto_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado en el carrito'
            });
        }

        res.json({
            success: true,
            message: 'Producto eliminado del carrito',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error al eliminar del carrito:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al eliminar del carrito',
            error: error.message
        });
    }
};

// Limpiar carrito completo
const clearCart = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const result = await pool.query(
            'DELETE FROM carrito WHERE user_id = $1 RETURNING *',
            [userId]
        );

        res.json({
            success: true,
            message: 'Carrito limpiado',
            deletedItems: result.rows.length
        });

    } catch (error) {
        console.error('Error al limpiar carrito:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al limpiar carrito',
            error: error.message
        });
    }
};

// Obtener favoritos del usuario
const getUserFavorites = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const result = await pool.query(
            `SELECT * FROM favoritos WHERE user_id = $1 ORDER BY created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });

    } catch (error) {
        console.error('Error al obtener favoritos:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al obtener favoritos',
            error: error.message
        });
    }
};

// Agregar/quitar de favoritos
const toggleFavorite = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const {
            producto_id,
            producto_nombre,
            producto_precio,
            producto_descripcion,
            producto_categoria,
            producto_visual
        } = req.body;

        // Verificar si ya está en favoritos
        const existing = await pool.query(
            'SELECT * FROM favoritos WHERE user_id = $1 AND producto_id = $2',
            [userId, producto_id]
        );

        if (existing.rows.length > 0) {
            // Eliminar de favoritos
            await pool.query(
                'DELETE FROM favoritos WHERE user_id = $1 AND producto_id = $2',
                [userId, producto_id]
            );

            res.json({
                success: true,
                message: 'Producto eliminado de favoritos',
                action: 'removed'
            });
        } else {
            // Agregar a favoritos
            const result = await pool.query(
                `INSERT INTO favoritos 
                 (user_id, producto_id, producto_nombre, producto_precio, producto_descripcion, 
                  producto_categoria, producto_visual) 
                 VALUES ($1, $2, $3, $4, $5, $6, $7) 
                 RETURNING *`,
                [userId, producto_id, producto_nombre, producto_precio, producto_descripcion,
                    producto_categoria, producto_visual]
            );

            res.json({
                success: true,
                message: 'Producto agregado a favoritos',
                action: 'added',
                data: result.rows[0]
            });
        }

    } catch (error) {
        console.error('Error al manejar favoritos:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor al manejar favoritos',
            error: error.message
        });
    }
};

module.exports = {
    getUserCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getUserFavorites,
    toggleFavorite
};