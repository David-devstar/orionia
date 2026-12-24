-- Agregar columna foto_perfil a la tabla informacion_personal
ALTER TABLE informacion_personal 
ADD COLUMN IF NOT EXISTS foto_perfil TEXT;

-- Verificar que la columna se agregó correctamente
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'informacion_personal';
