const { pool } = require('../config/db');

const getSettings = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const result = await pool.query(
            'SELECT card_states FROM user_panel_settings WHERE user_id = $1',
            [userId]
        );

        if (result.rows.length === 0) {
            return res.json({
                success: true,
                card_states: {} // Retornar vacío si no hay registros previos
            });
        }

        res.json({
            success: true,
            card_states: result.rows[0].card_states
        });

    } catch (error) {
        console.error('Error getting user settings:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener la configuración del usuario',
            error: error.message
        });
    }
};

const saveSettings = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { card_states } = req.body;

        if (!card_states) {
            return res.status(400).json({
                success: false,
                message: 'No se proporcionan estados de tarjeta'
            });
        }

        // Usar ON CONFLICT para insertar o actualizar
        await pool.query(
            `INSERT INTO user_panel_settings (user_id, card_states) 
             VALUES ($1, $2) 
             ON CONFLICT (user_id) 
             DO UPDATE SET card_states = EXCLUDED.card_states, updated_at = CURRENT_TIMESTAMP`,
            [userId, JSON.stringify(card_states)]
        );

        res.json({
            success: true,
            message: 'Configuración guardada correctamente'
        });

    } catch (error) {
        console.error('Error saving user settings:', error);
        res.status(500).json({
            success: false,
            message: 'Error al guardar la configuración del usuario',
            error: error.message
        });
    }
};

module.exports = {
    getSettings,
    saveSettings
};
