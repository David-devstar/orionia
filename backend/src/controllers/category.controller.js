const { pool } = require('../config/db');

// Get all categories
const getCategories = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM "Categoria" ORDER BY "Id_Categoria" ASC');

        const categories = result.rows.map(row => ({
            id: row.Id_Categoria,
            name: row.NombreCategoria
        }));

        res.json({
            success: true,
            count: categories.length,
            data: categories
        });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching categories',
            error: error.message
        });
    }
};

// Create a new category
const createCategory = async (req, res) => {
    const { name } = req.body;

    if (!name) {
        return res.status(400).json({
            success: false,
            message: 'Category name is required'
        });
    }

    try {
        // Double quotes for Case Sensitive table and column names in Postgres
        const result = await pool.query(
            'INSERT INTO "Categoria" ("NombreCategoria") VALUES ($1) RETURNING *',
            [name]
        );

        const newCategory = {
            id: result.rows[0].Id_Categoria,
            name: result.rows[0].NombreCategoria
        };

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: newCategory
        });
    } catch (error) {
        console.error('Error creating category:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating category',
            error: error.message
        });
    }
};

module.exports = {
    getCategories,
    createCategory
};
