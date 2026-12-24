# 🔐 PIN Access API - Ejemplos de Uso

## Endpoint Principal

```
POST http://localhost:8001/api/pin-access/setup
```

---

## 📋 Ejemplos de Requests

### 1. Configuración Exitosa de PIN

**Request**:
```bash
curl -X POST http://localhost:8001/api/pin-access/setup \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "email": "usuario@ejemplo.com",
    "currentPassword": "MiContraseña123",
    "pin": "1234",
    "securityQuestion": "¿Cuál es el nombre de tu primera mascota?"
  }'
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "PIN de acceso configurado exitosamente."
}
```

---

### 2. Error: PIN Inválido (menos de 4 dígitos)

**Request**:
```bash
curl -X POST http://localhost:8001/api/pin-access/setup \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "email": "usuario@ejemplo.com",
    "currentPassword": "MiContraseña123",
    "pin": "12",
    "securityQuestion": "¿Cuál es tu color favorito?"
  }'
```

**Response (400 Bad Request)**:
```json
{
  "success": false,
  "message": "El PIN debe tener exactamente 4 dígitos numéricos."
}
```

---

### 3. Error: PIN con Letras

**Request**:
```bash
curl -X POST http://localhost:8001/api/pin-access/setup \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "email": "usuario@ejemplo.com",
    "currentPassword": "MiContraseña123",
    "pin": "12AB",
    "securityQuestion": "¿Cuál es tu color favorito?"
  }'
```

**Response (400 Bad Request)**:
```json
{
  "success": false,
  "message": "El PIN debe tener exactamente 4 dígitos numéricos."
}
```

---

### 4. Error: Contraseña Incorrecta

**Request**:
```bash
curl -X POST http://localhost:8001/api/pin-access/setup \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "email": "usuario@ejemplo.com",
    "currentPassword": "ContraseñaIncorrecta",
    "pin": "1234",
    "securityQuestion": "¿Cuál es tu color favorito?"
  }'
```

**Response (401 Unauthorized)**:
```json
{
  "success": false,
  "message": "La contraseña actual es incorrecta."
}
```

---

### 5. Error: Pregunta de Seguridad Muy Corta

**Request**:
```bash
curl -X POST http://localhost:8001/api/pin-access/setup \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "email": "usuario@ejemplo.com",
    "currentPassword": "MiContraseña123",
    "pin": "1234",
    "securityQuestion": "Hola"
  }'
```

**Response (400 Bad Request)**:
```json
{
  "success": false,
  "message": "La pregunta de seguridad debe tener al menos 5 caracteres."
}
```

---

### 6. Error: Campos Faltantes

**Request**:
```bash
curl -X POST http://localhost:8001/api/pin-access/setup \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "email": "usuario@ejemplo.com",
    "pin": "1234"
  }'
```

**Response (400 Bad Request)**:
```json
{
  "success": false,
  "message": "Todos los campos son requeridos."
}
```

---

### 7. Error: Token JWT Inválido

**Request**:
```bash
curl -X POST http://localhost:8001/api/pin-access/setup \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token_invalido" \
  -d '{
    "email": "usuario@ejemplo.com",
    "currentPassword": "MiContraseña123",
    "pin": "1234",
    "securityQuestion": "¿Cuál es tu color favorito?"
  }'
```

**Response (401 Unauthorized)**:
```json
{
  "success": false,
  "message": "Token inválido o expirado"
}
```

---

### 8. Error: Correo No Coincide con Usuario Autenticado

**Request**:
```bash
curl -X POST http://localhost:8001/api/pin-access/setup \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "email": "otro_usuario@ejemplo.com",
    "currentPassword": "MiContraseña123",
    "pin": "1234",
    "securityQuestion": "¿Cuál es tu color favorito?"
  }'
```

**Response (403 Forbidden)**:
```json
{
  "success": false,
  "message": "El correo no coincide con tu cuenta registrada."
}
```

---

### 9. Actualizar PIN Existente

**Request**:
```bash
curl -X POST http://localhost:8001/api/pin-access/setup \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "email": "usuario@ejemplo.com",
    "currentPassword": "MiContraseña123",
    "pin": "5678",
    "securityQuestion": "¿Cuál es tu ciudad natal?"
  }'
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "PIN de acceso configurado exitosamente."
}
```

**Nota**: Si el usuario ya tiene un PIN configurado, se actualiza (UPDATE) en lugar de insertar (INSERT).

---

## 🔧 Ejemplos con JavaScript (Fetch API)

### Ejemplo Básico

```javascript
const setupPin = async () => {
    const token = localStorage.getItem('novax-auth-token');
    
    try {
        const response = await fetch('http://localhost:8001/api/pin-access/setup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                email: 'usuario@ejemplo.com',
                currentPassword: 'MiContraseña123',
                pin: '1234',
                securityQuestion: '¿Cuál es el nombre de tu primera mascota?'
            })
        });

        const data = await response.json();

        if (data.success) {
            console.log('✅ PIN configurado exitosamente');
        } else {
            console.error('❌ Error:', data.message);
        }
    } catch (error) {
        console.error('❌ Error de conexión:', error);
    }
};

setupPin();
```

---

### Ejemplo con Manejo de Errores Completo

```javascript
const setupPinWithErrorHandling = async (email, currentPassword, pin, securityQuestion) => {
    const token = localStorage.getItem('novax-auth-token');

    if (!token) {
        throw new Error('No hay token de autenticación');
    }

    // Validaciones del frontend
    if (!/^\d{4}$/.test(pin)) {
        throw new Error('El PIN debe ser exactamente 4 dígitos numéricos');
    }

    if (securityQuestion.trim().length < 5) {
        throw new Error('La pregunta de seguridad debe tener al menos 5 caracteres');
    }

    try {
        const response = await fetch('http://localhost:8001/api/pin-access/setup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                email,
                currentPassword,
                pin,
                securityQuestion: securityQuestion.trim()
            })
        });

        const data = await response.json();

        if (!response.ok) {
            // Manejar diferentes códigos de error
            switch (response.status) {
                case 400:
                    throw new Error(data.message || 'Datos inválidos');
                case 401:
                    throw new Error('Contraseña incorrecta o sesión expirada');
                case 403:
                    throw new Error('No tienes permiso para realizar esta acción');
                case 404:
                    throw new Error('Usuario no encontrado');
                case 500:
                    throw new Error('Error del servidor. Intenta más tarde');
                default:
                    throw new Error(data.message || 'Error desconocido');
            }
        }

        return {
            success: true,
            message: data.message
        };

    } catch (error) {
        console.error('❌ Error al configurar PIN:', error);
        throw error;
    }
};

// Uso
setupPinWithErrorHandling(
    'usuario@ejemplo.com',
    'MiContraseña123',
    '1234',
    '¿Cuál es el nombre de tu primera mascota?'
)
.then(result => {
    console.log('✅', result.message);
})
.catch(error => {
    console.error('❌', error.message);
});
```

---

### Ejemplo con Axios

```javascript
import axios from 'axios';

const setupPinWithAxios = async (email, currentPassword, pin, securityQuestion) => {
    const token = localStorage.getItem('novax-auth-token');

    try {
        const response = await axios.post(
            'http://localhost:8001/api/pin-access/setup',
            {
                email,
                currentPassword,
                pin,
                securityQuestion
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        return response.data;

    } catch (error) {
        if (error.response) {
            // El servidor respondió con un código de error
            throw new Error(error.response.data.message || 'Error del servidor');
        } else if (error.request) {
            // La petición se hizo pero no hubo respuesta
            throw new Error('No se pudo conectar con el servidor');
        } else {
            // Algo pasó al configurar la petición
            throw new Error(error.message);
        }
    }
};

// Uso
setupPinWithAxios(
    'usuario@ejemplo.com',
    'MiContraseña123',
    '1234',
    '¿Cuál es tu color favorito?'
)
.then(data => {
    console.log('✅', data.message);
})
.catch(error => {
    console.error('❌', error.message);
});
```

---

## 🧪 Testing con Postman

### Configuración de Colección

1. **Crear nueva colección**: "PIN Access API"
2. **Agregar variable de entorno**:
   - `base_url`: `http://localhost:8001`
   - `auth_token`: `<tu_token_jwt>`

### Request en Postman

**Method**: POST  
**URL**: `{{base_url}}/api/pin-access/setup`

**Headers**:
```
Content-Type: application/json
Authorization: Bearer {{auth_token}}
```

**Body (raw JSON)**:
```json
{
  "email": "usuario@ejemplo.com",
  "currentPassword": "MiContraseña123",
  "pin": "1234",
  "securityQuestion": "¿Cuál es el nombre de tu primera mascota?"
}
```

### Tests en Postman

```javascript
// Test 1: Verificar código de respuesta
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

// Test 2: Verificar estructura de respuesta
pm.test("Response has success property", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('success');
    pm.expect(jsonData).to.have.property('message');
});

// Test 3: Verificar éxito
pm.test("PIN configured successfully", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.be.true;
});

// Test 4: Verificar tiempo de respuesta
pm.test("Response time is less than 2000ms", function () {
    pm.expect(pm.response.responseTime).to.be.below(2000);
});
```

---

## 📊 Códigos de Estado HTTP

| Código | Significado | Descripción |
|--------|-------------|-------------|
| 200 | OK | PIN configurado exitosamente |
| 400 | Bad Request | Datos inválidos o faltantes |
| 401 | Unauthorized | Token inválido o contraseña incorrecta |
| 403 | Forbidden | Correo no coincide con usuario autenticado |
| 404 | Not Found | Usuario no encontrado |
| 500 | Internal Server Error | Error del servidor |

---

## 🔒 Seguridad en las Peticiones

### Buenas Prácticas

1. **Siempre usar HTTPS en producción**
2. **Nunca exponer el token JWT en logs**
3. **Validar datos en el frontend antes de enviar**
4. **Implementar rate limiting**
5. **Usar tokens con expiración corta**
6. **Renovar tokens automáticamente**

### Ejemplo de Interceptor (Axios)

```javascript
import axios from 'axios';

// Interceptor para agregar token automáticamente
axios.interceptors.request.use(
    config => {
        const token = localStorage.getItem('novax-auth-token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    error => {
        return Promise.reject(error);
    }
);

// Interceptor para manejar errores de autenticación
axios.interceptors.response.use(
    response => response,
    error => {
        if (error.response && error.response.status === 401) {
            // Token expirado, redirigir a login
            localStorage.removeItem('novax-auth-token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);
```

---

## 📝 Notas Adicionales

### Consideraciones de Seguridad

- El PIN se almacena como hash bcrypt (12 rondas)
- La contraseña actual también se almacena como hash
- Nunca se devuelven valores sensibles en las respuestas
- El token JWT debe tener una expiración razonable (ej: 24 horas)

### Limitaciones Actuales

- No hay rate limiting implementado (recomendado para producción)
- No hay notificación por email al configurar PIN
- No hay endpoint para recuperar PIN con pregunta de seguridad

### Próximas Mejoras

- [ ] Implementar rate limiting (ej: 5 intentos por hora)
- [ ] Agregar endpoint de recuperación de PIN
- [ ] Notificaciones por email
- [ ] Historial de cambios de PIN
- [ ] Autenticación con PIN (login alternativo)

---

**Última actualización**: 2026-05-25  
**Versión**: 1.0.0  
**Autor**: Equipo de Desarrollo OrionIA
