# 🔐 Guía del Sistema de PIN de Acceso

## Descripción General

El sistema de PIN de acceso permite a los usuarios configurar un código numérico de 4 dígitos como método alternativo de autenticación, junto con una pregunta de seguridad para recuperación de cuenta.

## Características de Seguridad

### 🛡️ Medidas de Seguridad Implementadas

1. **Autenticación JWT**: Requiere token válido para acceder al endpoint
2. **Verificación de Identidad**: Valida que el correo corresponda al usuario autenticado
3. **Verificación de Contraseña**: Requiere contraseña actual antes de configurar el PIN
4. **Encriptación Bcrypt**: 
   - PIN almacenado como hash bcrypt (12 rondas de salt)
   - Contraseña almacenada como hash bcrypt
   - Nunca se almacenan en texto plano
5. **Validación Estricta**: Solo acepta exactamente 4 dígitos numéricos
6. **Foreign Key Constraint**: Vinculado a la tabla `register` con CASCADE DELETE

## Estructura de la Base de Datos

### Tabla: `PinAcceso`

```sql
CREATE TABLE "PinAcceso" (
    "Id_PinAcceso" SERIAL PRIMARY KEY,
    "Correo" VARCHAR(255) NOT NULL UNIQUE,
    "ContraseñaActual" TEXT NOT NULL,
    "PIN" TEXT NOT NULL,
    "PreguntaSeguridad" TEXT NOT NULL,
    "FechaCreacion" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "FechaActualizacion" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Índices y Triggers

- **Índice**: `idx_pinacceso_correo` para búsquedas rápidas
- **Trigger**: Actualización automática de `FechaActualizacion`
- **Foreign Key**: Relación con `register(email)` con CASCADE DELETE

## Flujo de Configuración del PIN

### Frontend (React)

**Ubicación**: `novax/src/perfil/Perfil.jsx`

#### Estados del Componente

```javascript
const [pinAccordionOpen, setPinAccordionOpen] = useState(false);
const [pinEmail, setPinEmail] = useState('');
const [pinCurrent, setPinCurrent] = useState('');
const [pinValue, setPinValue] = useState('');
const [pinQuestion, setPinQuestion] = useState('');
const [pinShowCurrent, setPinShowCurrent] = useState(false);
const [pinShowPin, setPinShowPin] = useState(false);
const [pinLoading, setPinLoading] = useState(false);
const [pinError, setPinError] = useState('');
const [pinSuccess, setPinSuccess] = useState('');
```

#### Interfaz de Usuario

1. **Acordeón Expandible**: Se abre al hacer clic en la tarjeta "PIN de acceso"
2. **Campos del Formulario**:
   - Correo registrado (solo lectura, pre-llenado)
   - Contraseña actual (con botón mostrar/ocultar)
   - 4 inputs separados para cada dígito del PIN
   - Pregunta de seguridad (texto libre, mínimo 5 caracteres)

3. **Validaciones en Tiempo Real**:
   - Solo acepta números en los inputs del PIN
   - Auto-focus al siguiente input al escribir
   - Backspace navega al input anterior
   - Botón deshabilitado si el PIN no tiene 4 dígitos

#### Función de Configuración

```javascript
const handlePinSetup = async () => {
    // Validaciones
    if (!pinEmail) { setPinError('El correo es requerido.'); return; }
    if (!pinCurrent) { setPinError('Ingresa tu contraseña actual.'); return; }
    if (!/^\d{4}$/.test(pinValue)) { 
        setPinError('El PIN debe ser exactamente 4 dígitos numéricos.'); 
        return; 
    }
    if (!pinQuestion.trim() || pinQuestion.trim().length < 5) {
        setPinError('La pregunta de seguridad debe tener al menos 5 caracteres.'); 
        return;
    }

    // Llamada al backend
    const res = await fetch('http://localhost:8001/api/pin-access/setup', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json', 
            'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ 
            email: pinEmail, 
            currentPassword: pinCurrent, 
            pin: pinValue, 
            securityQuestion: pinQuestion 
        })
    });
};
```

### Backend (Node.js + Express)

**Ubicación**: `backend/src/controllers/pinAccess.controller.js`

#### Endpoint: POST `/api/pin-access/setup`

**Middleware**: `verifyToken` (autenticación JWT)

**Request Body**:
```json
{
    "email": "usuario@ejemplo.com",
    "currentPassword": "contraseñaActual123",
    "pin": "1234",
    "securityQuestion": "¿Cuál es el nombre de tu primera mascota?"
}
```

**Validaciones del Backend**:

1. Todos los campos son requeridos
2. PIN debe ser exactamente 4 dígitos numéricos (`/^\d{4}$/`)
3. Pregunta de seguridad mínimo 5 caracteres
4. Correo debe pertenecer al usuario autenticado (del token JWT)
5. Contraseña actual debe ser correcta (verificación con bcrypt)

**Proceso de Almacenamiento**:

```javascript
// 1. Generar salt de alta seguridad (12 rondas)
const salt = await bcrypt.genSalt(12);

// 2. Encriptar PIN y contraseña
const hashedPin = await bcrypt.hash(pin, salt);
const hashedCurrentPassword = await bcrypt.hash(currentPassword, salt);

// 3. Verificar si existe PIN previo
const existingPin = await pool.query(
    'SELECT "Id_PinAcceso" FROM "PinAcceso" WHERE "Correo" = $1',
    [email]
);

// 4. Actualizar o insertar
if (existingPin.rows.length > 0) {
    // UPDATE
} else {
    // INSERT
}
```

**Response Success**:
```json
{
    "success": true,
    "message": "PIN de acceso configurado exitosamente."
}
```

**Response Error**:
```json
{
    "success": false,
    "message": "Descripción del error"
}
```

## Estilos CSS

**Ubicación**: `novax/src/perfil/Perfil.css`

### Clases Principales

- `.pin-digit-row`: Contenedor flex para los 4 inputs del PIN
- `.pin-digit-box`: Estilo individual de cada input (cuadrado, centrado)
- `.pin-digit-filled`: Estado cuando el input tiene un valor
- `.pin-eye-btn`: Botón para mostrar/ocultar el PIN
- `.pin-security-banner`: Banner informativo sobre la seguridad

### Ejemplo de Estilos

```css
.pin-digit-row {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: center;
}

.pin-digit-box {
    width: 50px;
    height: 50px;
    text-align: center;
    font-size: 1.5rem;
    border: 2px solid #374151;
    border-radius: 8px;
    background: #1f2937;
    color: #fff;
    transition: all 0.2s;
}

.pin-digit-filled {
    border-color: #3b82f6;
    background: #1e3a5f;
}
```

## Flujo de Usuario Completo

### Paso 1: Acceder a la Configuración
1. Usuario navega a su perfil (`/profile`)
2. Hace clic en "Seguridad y Acceso"
3. Se abre el modal de seguridad

### Paso 2: Abrir Acordeón de PIN
1. Hace clic en la tarjeta "PIN de acceso"
2. El acordeón se expande mostrando el formulario
3. El correo se pre-llena automáticamente

### Paso 3: Completar el Formulario
1. Ingresa su contraseña actual
2. Escribe los 4 dígitos del PIN (uno por uno)
3. Escribe una pregunta de seguridad
4. Hace clic en "🔐 Guardar PIN de Acceso"

### Paso 4: Validación y Guardado
1. Frontend valida los datos
2. Envía request al backend con JWT
3. Backend verifica identidad y contraseña
4. Encripta y almacena el PIN
5. Retorna respuesta de éxito

### Paso 5: Confirmación
1. Se muestra mensaje "✅ PIN configurado exitosamente"
2. Después de 2.5 segundos, el acordeón se cierra
3. El formulario se resetea

## Seguridad y Mejores Prácticas

### ✅ Implementado

- ✅ Encriptación bcrypt con 12 rondas de salt
- ✅ Autenticación JWT obligatoria
- ✅ Verificación de contraseña actual
- ✅ Validación estricta de formato (4 dígitos)
- ✅ Foreign key constraint con CASCADE DELETE
- ✅ Índices para optimización de consultas
- ✅ Triggers para timestamps automáticos
- ✅ Mensajes de error descriptivos pero seguros

### 🔄 Futuras Mejoras Sugeridas

- [ ] Rate limiting para prevenir ataques de fuerza bruta
- [ ] Registro de intentos fallidos
- [ ] Notificación por email al configurar/cambiar PIN
- [ ] Opción de recuperación de PIN con pregunta de seguridad
- [ ] Autenticación de dos factores (2FA) adicional
- [ ] Bloqueo temporal después de X intentos fallidos
- [ ] Historial de cambios de PIN

## Archivos Relacionados

### Frontend
- `novax/src/perfil/Perfil.jsx` - Componente principal
- `novax/src/perfil/Perfil.css` - Estilos

### Backend
- `backend/src/routes/pinAccess.routes.js` - Rutas
- `backend/src/controllers/pinAccess.controller.js` - Lógica de negocio
- `backend/src/middleware/auth.middleware.js` - Verificación JWT

### Base de Datos
- `backend/create_pin_access_table.sql` - Script de creación de tabla
- `backend/setup_pin_access_table.js` - Script de configuración

## Testing

### Pruebas Manuales

1. **Configuración Exitosa**:
   - Correo válido
   - Contraseña correcta
   - PIN de 4 dígitos
   - Pregunta de seguridad válida
   - ✅ Debe guardar exitosamente

2. **Validación de PIN**:
   - PIN con menos de 4 dígitos → ❌ Error
   - PIN con más de 4 dígitos → ❌ Error
   - PIN con letras → ❌ Error
   - PIN con caracteres especiales → ❌ Error

3. **Validación de Contraseña**:
   - Contraseña incorrecta → ❌ Error 401
   - Contraseña vacía → ❌ Error 400

4. **Validación de Pregunta**:
   - Menos de 5 caracteres → ❌ Error
   - Solo espacios → ❌ Error

5. **Actualización de PIN**:
   - Configurar PIN por primera vez → INSERT
   - Cambiar PIN existente → UPDATE

### Comandos de Testing

```bash
# Verificar estructura de la tabla
node backend/setup_pin_access_table.js

# Iniciar servidor backend
cd backend
npm start

# Iniciar frontend
cd novax
npm run dev
```

## Troubleshooting

### Error: "Usuario no encontrado"
- **Causa**: Token JWT inválido o expirado
- **Solución**: Cerrar sesión y volver a iniciar sesión

### Error: "El correo no coincide con tu cuenta"
- **Causa**: El correo en el request no coincide con el del token
- **Solución**: Verificar que el correo pre-llenado sea correcto

### Error: "La contraseña actual es incorrecta"
- **Causa**: Contraseña ingresada no coincide con la almacenada
- **Solución**: Verificar la contraseña e intentar nuevamente

### Error: "El PIN debe tener exactamente 4 dígitos"
- **Causa**: PIN no cumple el formato requerido
- **Solución**: Ingresar exactamente 4 números (0-9)

### Tabla no existe
- **Causa**: Script de creación no ejecutado
- **Solución**: Ejecutar `node backend/setup_pin_access_table.js`

## Conclusión

El sistema de PIN de acceso está completamente funcional y seguro, implementando las mejores prácticas de seguridad para proteger la información sensible de los usuarios. La interfaz es intuitiva y proporciona feedback claro en cada paso del proceso.

---

**Última actualización**: 2026-05-25  
**Versión**: 1.0.0  
**Estado**: ✅ Producción
