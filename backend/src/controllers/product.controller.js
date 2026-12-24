const { pool } = require('../config/db');
const jwt = require('jsonwebtoken');

// Get all products
const getProducts = async (req, res) => {
    try {
        // Fetch products from 'producto' table
        let resultOriginal = { rows: [] };
        try {
            resultOriginal = await pool.query(`
                SELECT p.*, c."NombreCategoria" as categoria_nombre 
                FROM producto p
                LEFT JOIN "Categoria" c ON p."id_Categoria" = c."Id_Categoria"
            `);
        } catch (queryErr) {
            console.error('Error in original products query:', queryErr.message);
            // Fallback to query without join if join fails
            resultOriginal = await pool.query('SELECT * FROM producto');
        }

        // Get user ID from token
        let userId = null;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
                userId = decoded.id;
            } catch (err) {
                console.error('Token verification failed:', err.message);
                // Optional: handle invalid token case, e.g., by returning an error
            }
        }

        // Fetch user-specific products from 'CrearProducto' table
        let resultCustom = { rows: [] };
        if (userId) {
            resultCustom = await pool.query(`SELECT * FROM "CrearProducto" WHERE "user_id" = $1`, [userId]);
        } else {
            // Fallback for unauthenticated users: return no custom products
            resultCustom = await pool.query(`SELECT * FROM "CrearProducto" WHERE 1 = 0`);
        }

        // Map original products with robustness
        const productsOriginal = resultOriginal.rows.map(row => {
            let featuresArray = [];
            const rawFeatures = row.caracteristicas || row.Caracteristicas;

            if (rawFeatures) {
                if (typeof rawFeatures === 'string') {
                    try {
                        featuresArray = JSON.parse(rawFeatures);
                        if (!Array.isArray(featuresArray)) featuresArray = [featuresArray];
                    } catch (e) {
                        featuresArray = [rawFeatures]; // Fallback to raw string in array
                    }
                } else if (Array.isArray(rawFeatures)) {
                    featuresArray = rawFeatures;
                } else {
                    featuresArray = [String(rawFeatures)];
                }
            }

            return {
                id: row.id_producto || row.id_Producto || row.id || 'N/A',
                name: row.nombre_producto || row.Nombre_producto || row.Nombre || row.Titulo || 'Unnamed Product',
                price: row.precio || row.Precio || 0,
                category: row.categoria_nombre || row.Categoria || 'electronics',
                description: row.descripcion || row.Descripcion || row.Caracteristicas || '',
                visual: row.visual || row.Visual || row.Imagen || 'default',
                features: featuresArray
            };
        });

        // Map custom products with robustness
        const productsCustom = resultCustom.rows.map(row => ({
            id: `custom_${row.Id_CrearProducto}`,
            name: row.Titulo || 'Unnamed Custom Product',
            price: row.Precio || 0,
            category: (row.Categoria || 'general').toLowerCase(),
            description: row.Caracteristicas || '',
            visual: row.Imagen || 'custom-product',
            features: [row.Caracteristicas || ''],
            isCustom: true
        }));

        const allProducts = [...productsOriginal, ...productsCustom];

        res.json({
            success: true,
            count: allProducts.length,
            data: allProducts
        });
    } catch (error) {
        console.error('CRITICAL Error fetching products:', error);

        // Debug logging to file
        const fs = require('fs');
        try {
            fs.appendFileSync('server_error.log', `${new Date().toISOString()} - CRITICAL Error fetching products: ${error.message}\n${error.stack}\n\n`);
        } catch (logErr) {
            console.error('Failed to write to server_error.log:', logErr);
        }

        res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: error.message
        });
    }
};

// Create a new product
const createProduct = async (req, res) => {
    const { title, image, features, price, category } = req.body;

    // Get user ID from token
    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
            userId = decoded.id;
        } catch (err) {
            console.error('Token verification failed:', err.message);
            return res.status(401).json({ success: false, message: 'Invalid or expired token' });
        }
    }

    if (!userId) {
        return res.status(403).json({ success: false, message: 'User authentication required' });
    }

    try {
        // Generate next ID manually since column is not SERIAL
        const idResult = await pool.query('SELECT COALESCE(MAX("Id_CrearProducto"), 0) + 1 as next_id FROM "CrearProducto"');
        const nextId = idResult.rows[0].next_id;

        const result = await pool.query(
            `INSERT INTO "CrearProducto" ("Id_CrearProducto", "Titulo", "Imagen", "Caracteristicas", "Precio", "Categoria", "user_id") 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [nextId, title, image, features, price, category || 'general', userId]
        );

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error creating product:', error);

        // Debug logging to file
        const fs = require('fs');
        fs.appendFileSync('server_error.log', `${new Date().toISOString()} - Error creating product: ${error.message}\n${error.stack}\n\n`);

        res.status(500).json({
            success: false,
            message: 'Error creating product',
            error: error.message
        });
    }
};

// Log product action (Add to cart / Buy)
const logProductAction = async (req, res) => {
    const { productId, action, userId, userName, timestamp } = req.body;
    try {
        console.log(`\n🔔 ACTION DETECTED [${timestamp || new Date().toISOString()}]`);
        console.log(`   User: ${userName} (ID: ${userId || 'N/A'})`);
        console.log(`   Action: ${action}`);
        console.log(`   Product ID: ${productId}`);
        console.log('-------------------------------------------');

        // Here we could insert into an analytics table if requested
        res.json({ success: true, message: 'Action logged successfully' });
    } catch (error) {
        console.error('Error logging action:', error);
        res.status(500).json({ success: false, message: 'Error logging action' });
    }
};

module.exports = {
    getProducts,
    createProduct,
    logProductAction
};
