-- OrionIA Database Initialization Script
-- Run this script to create the initial database structure

-- Create database (run this as superuser)
-- CREATE DATABASE novax_db;

-- Connect to novax_db and run the following:

-- Create users table (for future use)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create sessions table (for future use)
CREATE TABLE IF NOT EXISTS sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create register table for user registration
CREATE TABLE IF NOT EXISTS register (
    id SERIAL PRIMARY KEY,
    nombre_completo VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    contraseña VARCHAR(255) NOT NULL,
    repetir_contraseña VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create login table for user authentication
CREATE TABLE IF NOT EXISTS iniciar_sesion (
    id SERIAL PRIMARY KEY,
    correo VARCHAR(255) NOT NULL,
    contraseña VARCHAR(255) NOT NULL,
    user_id INTEGER REFERENCES register(id) ON DELETE CASCADE,
    last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create personal information table
CREATE TABLE IF NOT EXISTS informacion_personal (
    id SERIAL PRIMARY KEY,
    nombre_completo VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    telefono VARCHAR(50),
    ubicacion VARCHAR(255),
    cargo VARCHAR(255),
    user_id INTEGER REFERENCES register(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create a test table for connection verification
CREATE TABLE IF NOT EXISTS connection_test (
    id SERIAL PRIMARY KEY,
    message VARCHAR(255) DEFAULT 'Database connection successful',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert test data
INSERT INTO connection_test (message) VALUES ('PostgreSQL connection working!') 
ON CONFLICT DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_register_email ON register(email);
CREATE INDEX IF NOT EXISTS idx_iniciar_sesion_correo ON iniciar_sesion(correo);
CREATE INDEX IF NOT EXISTS idx_iniciar_sesion_user_id ON iniciar_sesion(user_id);
CREATE INDEX IF NOT EXISTS idx_informacion_personal_email ON informacion_personal(email);
CREATE INDEX IF NOT EXISTS idx_informacion_personal_user_id ON informacion_personal(user_id);


-- Create trigger function to automatically create personal information entry when user registers
CREATE OR REPLACE FUNCTION create_personal_info_on_register()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO informacion_persona (nombre_completo, email, user_id, telefono, ubicacion, cargo)
    VALUES (NEW.nombre_completo, NEW.email, NEW.id, '+57 (310) 456-7890', 'Bogotá, Colombia', 'Usuario OrionIA')
    ON CONFLICT (email) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to execute the function after insert on register table
DROP TRIGGER IF EXISTS trigger_create_personal_info ON register;
CREATE TRIGGER trigger_create_personal_info
AFTER INSERT ON register
FOR EACH ROW
EXECUTE FUNCTION create_personal_info_on_register();

-- Migrate existing data from register to informacion_persona
INSERT INTO informacion_persona (nombre_completo, email, user_id, telefono, ubicacion, cargo)
SELECT 
    r.nombre_completo,
    r.email,
    r.id,
    '+57 (310) 456-7890',
    'Bogotá, Colombia',
    'Usuario OrionIA'
FROM register r
WHERE NOT EXISTS (
    SELECT 1 FROM informacion_persona ip WHERE ip.email = r.email
);
