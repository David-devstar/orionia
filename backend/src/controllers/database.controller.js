const { pool } = require('../config/db');
const fs = require('fs');
const path = require('path');

// Inicializar base de datos ejecutando el script SQL
const initializeDatabase = async (req, res) => {
    try {
        // Leer el archivo SQL
        const sqlPath = path.join(__dirname, '../config/init.sql');
        const sqlScript = fs.readFileSync(sqlPath, 'utf8');

        // Ejecutar el script SQL
        await pool.query(sqlScript);

        res.json({
            success: true,
            message: 'Base de datos inicializada correctamente',
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error al inicializar base de datos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al inicializar base de datos',
            error: error.message
        });
    }
};

// Verificar estructura de tablas
const checkTables = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT table_name, column_name, data_type, is_nullable
            FROM information_schema.columns 
            WHERE table_schema = 'public' 
            ORDER BY table_name, ordinal_position
        `);

        const tables = {};
        result.rows.forEach(row => {
            if (!tables[row.table_name]) {
                tables[row.table_name] = [];
            }
            tables[row.table_name].push({
                column: row.column_name,
                type: row.data_type,
                nullable: row.is_nullable
            });
        });

        res.json({
            success: true,
            tables: tables,
            count: Object.keys(tables).length
        });

    } catch (error) {
        console.error('Error al verificar tablas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al verificar estructura de tablas',
            error: error.message
        });
    }
};

module.exports = {
    initializeDatabase,
    checkTables
};