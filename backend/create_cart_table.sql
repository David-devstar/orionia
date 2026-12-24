-- Crear tabla de carrito para sistema multiusuario
-- Ejecutar este script en la base de datos novax_db

-- Tabla de carrito de compras por usuario
CREATE TABLE IF NOT EXISTS carrito (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES register(id) ON DELETE CASCADE,
    producto_id INTEGER NOT NULL,
    producto_nombre VARCHAR(255) NOT NULL,
    producto_precio VARCHAR(50) NOT NULL,
    producto_descripcion TEXT,
    producto_categoria VARCHAR(100),
    producto_visual VARCHAR(100),
    cantidad INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, producto_id)
);

-- Tabla de favoritos por usuario
CREATE TABLE IF NOT EXISTS favoritos (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES register(id) ON DELETE CASCADE,
    producto_id INTEGER NOT NULL,
    producto_nombre VARCHAR(255) NOT NULL,
    producto_precio VARCHAR(50) NOT NULL,
    producto_descripcion TEXT,
    producto_categoria VARCHAR(100),
    producto_visual VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, producto_id)
);

-- Índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_carrito_user_id ON carrito(user_id);
CREATE INDEX IF NOT EXISTS idx_carrito_producto_id ON carrito(producto_id);
CREATE INDEX IF NOT EXISTS idx_favoritos_user_id ON favoritos(user_id);
CREATE INDEX IF NOT EXISTS idx_favoritos_producto_id ON favoritos(producto_id);

-- Agregar columna foto_perfil a informacion_personal si no existe
ALTER TABLE informacion_personal 
ADD COLUMN IF NOT EXISTS foto_perfil TEXT;

-- Comentarios para documentación
COMMENT ON TABLE carrito IS 'Carrito de compras individual por usuario';
COMMENT ON TABLE favoritos IS 'Productos favoritos individual por usuario';
COMMENT ON COLUMN carrito.user_id IS 'ID del usuario propietario del carrito';
COMMENT ON COLUMN favoritos.user_id IS 'ID del usuario propietario de los favoritos';