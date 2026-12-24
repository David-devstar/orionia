const { pool } = require('../config/db');

exports.crearSolicitud = async (req, res) => {
    try {
        const { tipo_solicitud, nombre_solicitante } = req.body;
        const archivos = req.files;
        
        let archivosEstructura = [];
        if (archivos && archivos.length > 0) {
            // Guardamos el nombre y el tipo para renderizarlo fácilmente en el frontend
            archivosEstructura = archivos.map(file => ({
                name: file.originalname,
                filename: file.filename,
                mimetype: file.mimetype
            }));
        }
        
        // Guardamos como JSON string en el campo Archivo
        const archivoVal = JSON.stringify(archivosEstructura);
        
        const now = new Date();
        const fecha = now.toISOString().split('T')[0]; // YYYY-MM-DD
        const hora = now.toLocaleTimeString('es-CO', { hour12: false });
        
        const estado = 'Pendiente';
        
        // Generar Radicado de 11 dígitos
        let radicado = '';
        for (let i = 0; i < 11; i++) {
            radicado += Math.floor(Math.random() * 10).toString();
        }

        const query = `
            INSERT INTO "ServicioCliente" ("Tipo_Solicitud", "Archivo", "Fecha_Servicio", "Hora_Servicio", "Estado_Servicio", "Nombre_Solicitante", "Radicado")
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *;
        `;
        
        // Use user's name from token
        const values = [tipo_solicitud, archivoVal, fecha, hora, estado, req.user.nombre_completo, radicado];
        
        const result = await pool.query(query, values);
        
        res.status(201).json({
            success: true,
            message: 'Solicitud creada con éxito',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('Error al crear solicitud:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor', error: error.message });
    }
};

exports.obtenerHistorial = async (req, res) => {
    try {
        // Enforce fetching only the logged in user's requests
        const nombre_solicitante = req.user.nombre_completo;
        
        const query = 'SELECT * FROM "ServicioCliente" WHERE "Nombre_Solicitante" = $1 ORDER BY "Id_ServicioCliente" DESC';
        const values = [nombre_solicitante];
        
        const result = await pool.query(query, values);
        
        res.status(200).json({
            success: true,
            data: result.rows
        });
        
    } catch (error) {
        console.error('Error al obtener historial:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor', error: error.message });
    }
};

exports.eliminarSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM "ServicioCliente" WHERE "Id_ServicioCliente" = $1 RETURNING *', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Solicitud no encontrada' });
        }
        
        res.status(200).json({
            success: true,
            message: 'Solicitud eliminada con éxito',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error al eliminar solicitud:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor', error: error.message });
    }
};
