-- Tabla para configuración de expiración de sesión por usuario
-- Almacena tiempo de inactividad y tiempo de advertencia

CREATE TABLE IF NOT EXISTS expiracion_sesion (
    id_expiracion_sesion SERIAL PRIMARY KEY,
    id_usuario INTEGER NOT NULL UNIQUE,
    tiempo_inactividad INTEGER NOT NULL DEFAULT 900,  -- 15 minutos en segundos (900s)
    tiempo_advertencia INTEGER NOT NULL DEFAULT 60,   -- 60 segundos
    activado BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuario_expiracion FOREIGN KEY (id_usuario) REFERENCES register(id) ON DELETE CASCADE
);

-- Índice para búsquedas rápidas por usuario
CREATE INDEX IF NOT EXISTS idx_expiracion_usuario ON expiracion_sesion(id_usuario);

-- Trigger para actualizar fecha_actualizacion automáticamente
CREATE OR REPLACE FUNCTION update_expiracion_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_actualizacion = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_expiracion_timestamp
BEFORE UPDATE ON expiracion_sesion
FOR EACH ROW
EXECUTE FUNCTION update_expiracion_timestamp();

-- Comentarios para documentación
COMMENT ON TABLE expiracion_sesion IS 'Configuración de expiración de sesión por usuario (tiempo de inactividad y advertencia)';
COMMENT ON COLUMN expiracion_sesion.tiempo_inactividad IS 'Tiempo de inactividad en segundos antes de cerrar sesión automáticamente';
COMMENT ON COLUMN expiracion_sesion.tiempo_advertencia IS 'Tiempo de advertencia en segundos antes de expirar la sesión';
COMMENT ON COLUMN expiracion_sesion.activado IS 'Indica si la expiración automática está activa para este usuario';
