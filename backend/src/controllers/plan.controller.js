const { pool } = require('../config/db');

exports.getUserPlan = async (req, res) => {
    try {
        const id_usuario = req.user.id; // Assuming auth middleware sets req.user.id
        const query = `
            SELECT u.id_plan, u.fecha_inicio_plan, p."Plan" as plan_name
            FROM "Usuario" u
            JOIN "Plan" p ON u.id_plan = p."Id_Plan"
            WHERE u."Id_Usuario" = $1
        `;
        const result = await pool.query(query, [id_usuario]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }
        
        const userData = result.rows[0];
        
        // Calculate days passed since plan start
        const planStart = new Date(userData.fecha_inicio_plan);
        const now = new Date();
        const diffTime = Math.abs(now - planStart);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        const daysLeft = Math.max(0, 7 - diffDays);

        res.json({
            id_plan: userData.id_plan,
            plan_name: userData.plan_name,
            daysLeft: userData.id_plan === 1 ? daysLeft : null // Only calculate trial days for Starter (id=1)
        });
    } catch (error) {
        console.error('Error fetching user plan:', error);
        res.status(500).json({ message: 'Error del servidor al obtener el plan' });
    }
};

exports.updateUserPlan = async (req, res) => {
    try {
        const id_usuario = req.user.id; 
        const { id_plan } = req.body;
        
        if (!id_plan) {
            return res.status(400).json({ message: 'Se requiere id_plan' });
        }

        const query = `
            UPDATE "Usuario" 
            SET id_plan = $1, fecha_inicio_plan = CURRENT_TIMESTAMP
            WHERE "Id_Usuario" = $2
            RETURNING id_plan
        `;
        const result = await pool.query(query, [id_plan, id_usuario]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }
        
        res.json({
            message: 'Plan actualizado exitosamente',
            id_plan: result.rows[0].id_plan
        });
    } catch (error) {
        console.error('Error updating user plan:', error);
        res.status(500).json({ message: 'Error del servidor al actualizar el plan' });
    }
};
