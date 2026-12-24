const { pool } = require('../config/db');

// Save or update debit card details
exports.saveDebitCard = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { Nombre_Banco, Numero_Cuenta, Nombre_Titular, Fecha_Vencimiento, CVV } = req.body;

        // Basic validation
        if (!Nombre_Banco || !Numero_Cuenta || !Nombre_Titular || !Fecha_Vencimiento || !CVV) {
            return res.status(400).json({
                success: false,
                message: 'Todos los campos son requeridos para registrar la tarjeta débito.'
            });
        }

        // Clean values
        const cleanNumber = Numero_Cuenta.replace(/\s+/g, '');
        const cleanCVV = parseInt(CVV, 10);

        if (isNaN(cleanCVV)) {
            return res.status(400).json({
                success: false,
                message: 'El CVV debe ser un número válido.'
            });
        }

        // Check if the user already has a debit card saved
        const checkQuery = 'SELECT "Id_Debito" FROM "Debito" WHERE "user_id" = $1 LIMIT 1';
        const checkResult = await pool.query(checkQuery, [userId]);

        let result;
        if (checkResult.rows.length > 0) {
            // Update existing
            const updateQuery = `
                UPDATE "Debito"
                SET "Nombre_Banco" = $1,
                    "Numero_Cuenta" = $2,
                    "Nombre_Titular" = $3,
                    "Fecha_Vencimiento" = $4,
                    "CVV" = $5
                WHERE "user_id" = $6
                RETURNING *
            `;
            result = await pool.query(updateQuery, [Nombre_Banco, cleanNumber, Nombre_Titular, Fecha_Vencimiento, cleanCVV, userId]);
            console.log('✅ Debit card updated for user:', userId);
        } else {
            // Insert new
            const insertQuery = `
                INSERT INTO "Debito" ("Nombre_Banco", "Numero_Cuenta", "Nombre_Titular", "Fecha_Vencimiento", "CVV", "user_id")
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING *
            `;
            result = await pool.query(insertQuery, [Nombre_Banco, cleanNumber, Nombre_Titular, Fecha_Vencimiento, cleanCVV, userId]);
            console.log('✅ New debit card saved for user:', userId);
        }

        return res.status(200).json({
            success: true,
            message: 'Método de pago guardado exitosamente.',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error saving debit card:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor al guardar el método de pago.',
            error: error.message
        });
    }
};

// Retrieve debit card details for logged-in user
exports.getDebitCard = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const query = 'SELECT "Nombre_Banco", "Numero_Cuenta", "Nombre_Titular", "Fecha_Vencimiento", "CVV" FROM "Debito" WHERE "user_id" = $1 LIMIT 1';
        const result = await pool.query(query, [userId]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No se encontraron tarjetas de débito guardadas para este usuario.'
            });
        }

        return res.status(200).json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error retrieving debit card:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor al obtener el método de pago.',
            error: error.message
        });
    }
};
