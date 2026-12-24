-- Tabla para almacenar la activación y validación de 2FA (Google Authenticator)
-- Esta tabla almacena el secret de TOTP y el estado de activación

CREATE TABLE IF NOT EXISTS activacion_pasos (
    id_activacion_pasos SERIAL PRIMARY KEY,
    correo VARCHAR(255) NOT NULL UNIQUE,
    secret_key TEXT NOT NULL,
    activado BOOLEAN DEFAULT FALSE,
    fecha_activacion TIMESTAMP,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_correo_activacion FOREIGN KEY (correo) REFERENCES register(email) ON DELETE CASCADE
);

-- Índice para búsquedas rápidas por correo
CREATE INDEX IF NOT EXISTS idx_activacion_correo ON activacion_pasos(correo);

-- Trigger para actualizar FechaActualizacion automáticamente
CREATE OR REPLACE FUNCTION update_activacion_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_actualizacion = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_activacion_timestamp
BEFORE UPDATE ON activacion_pasos
FOR EACH ROW
EXECUTE FUNCTION update_activacion_timestamp();

-- Comentarios para documentación
COMMENT ON TABLE activacion_pasos IS 'Almacena configuración de 2FA (Google Authenticator) para usuarios';
COMMENT ON COLUMN activacion_pasos.secret_key IS 'Secret key de TOTP para Google Authenticator (encriptado)';
COMMENT ON COLUMN activacion_pasos.activado IS 'Indica si el usuario tiene 2FA activado';
