-- Create informacion_personal table
CREATE TABLE IF NOT EXISTS informacion_personal (
    id SERIAL PRIMARY KEY,
    nombre_completo VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    telefono VARCHAR(50),
    ubicacion VARCHAR(255),
    cargo VARCHAR(255),
    foto_perfil TEXT,
    user_id INTEGER REFERENCES register(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_informacion_personal_email ON informacion_personal(email);
CREATE INDEX IF NOT EXISTS idx_informacion_personal_user_id ON informacion_personal(user_id);

-- Migrate existing data from register
INSERT INTO informacion_personal (nombre_completo, email, user_id, telefono, ubicacion, cargo)
SELECT 
    r.nombre_completo,
    r.email,
    r.id,
    '+57 (310) 456-7890',
    'Bogotá, Colombia',
    'Usuario NovaX'
FROM register r
WHERE NOT EXISTS (
    SELECT 1 FROM informacion_personal ip WHERE ip.email = r.email
);
