-- Tabla para almacenar PIN de acceso de usuarios
-- Seguridad: PIN y contraseña se almacenan como hash bcrypt

CREATE TABLE IF NOT EXISTS "PinAcceso" (
    "Id_PinAcceso" SERIAL PRIMARY KEY,
    "Correo" VARCHAR(255) NOT NULL UNIQUE,
    "ContraseñaActual" TEXT NOT NULL,
    "PIN" TEXT NOT NULL,
    "PreguntaSeguridad" TEXT NOT NULL,
    "FechaCreacion" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "FechaActualizacion" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_correo_register FOREIGN KEY ("Correo") REFERENCES register(email) ON DELETE CASCADE
);

-- Índice para búsquedas rápidas por correo
CREATE INDEX IF NOT EXISTS idx_pinacceso_correo ON "PinAcceso"("Correo");

-- Trigger para actualizar FechaActualizacion automáticamente
CREATE OR REPLACE FUNCTION update_pinacceso_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW."FechaActualizacion" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_pinacceso_timestamp
BEFORE UPDATE ON "PinAcceso"
FOR EACH ROW
EXECUTE FUNCTION update_pinacceso_timestamp();

-- Comentarios para documentación
COMMENT ON TABLE "PinAcceso" IS 'Almacena PIN de acceso de 4 dígitos para usuarios (encriptado con bcrypt)';
COMMENT ON COLUMN "PinAcceso"."PIN" IS 'PIN de 4 dígitos almacenado como hash bcrypt';
COMMENT ON COLUMN "PinAcceso"."ContraseñaActual" IS 'Contraseña actual del usuario almacenada como hash bcrypt';
COMMENT ON COLUMN "PinAcceso"."PreguntaSeguridad" IS 'Pregunta de seguridad para recuperación de cuenta';
