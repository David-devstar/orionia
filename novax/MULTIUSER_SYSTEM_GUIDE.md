# Guía del Sistema Multiusuario - NovaX

## Implementación Completada

Se ha implementado un **sistema multiusuario completo** que permite que cada usuario registrado tenga su propia sesión privada y segura, con datos completamente aislados entre usuarios.

## Características Principales

### 🔐 **Autenticación y Seguridad**
- **Tokens JWT**: Autenticación segura con expiración de 24 horas
- **Middleware de autenticación**: Verificación automática en rutas protegidas
- **Validación de usuario**: Verificación en base de datos en cada request
- **Manejo de errores**: Tokens expirados, inválidos y usuarios no encontrados

### 🗄️ **Base de Datos Multiusuario**
- **Tabla `carrito`**: Carrito de compras individual por usuario
- **Tabla `favoritos`**: Productos favoritos individual por usuario
- **Tabla `informacion_personal`**: Datos personales protegidos por user_id
- **Índices optimizados**: Para mejor rendimiento en consultas por usuario

### 🛒 **Carrito de Compras Privado**
- **Persistencia en BD**: Cada usuario tiene su propio carrito en la base de datos
- **Sincronización automática**: Entre frontend y backend
- **Fallback a localStorage**: Para usuarios no autenticados
- **Limpieza automática**: Al cerrar sesión

### ❤️ **Favoritos Individuales**
- **Lista personal**: Cada usuario mantiene sus propios favoritos
- **Toggle inteligente**: Agregar/quitar con una sola función
- **Persistencia segura**: Almacenados en la base de datos

## Arquitectura del Sistema

### Backend (API)

#### Rutas Protegidas
```
/api/cart/*          - Carrito de compras (requiere autenticación)
/api/personal-info/* - Información personal (requiere autenticación)
/api/login/verify-session - Verificación de sesión
```

#### Rutas Públicas
```
/api/register        - Registro de usuarios
/api/login          - Inicio de sesión
/api/products       - Lista de productos
```

#### Controladores Principales
- **`cart.controller.js`**: Manejo completo del carrito y favoritos
- **`personalInfo.controller.js`**: Información personal protegida
- **`auth.middleware.js`**: Middleware de autenticación mejorado

### Frontend (React)

#### Context Multiusuario
- **`CartContext`**: Manejo inteligente entre BD y localStorage
- **Detección de autenticación**: Automática al cambiar tokens
- **Sincronización**: Carrito y favoritos con el servidor
- **Limpieza de datos**: Al cerrar sesión

#### Componentes Actualizados
- **Carrito**: Funciona con usuarios autenticados y no autenticados
- **Perfil**: Carga datos desde BD con autenticación
- **Principal**: Indicadores de carrito por usuario

## Flujo de Funcionamiento

### 1. **Usuario No Autenticado**
```
1. Navega por productos
2. Puede agregar al carrito (localStorage)
3. Datos temporales en el navegador
4. Al registrarse/iniciar sesión → migra datos a BD
```

### 2. **Usuario Autenticado**
```
1. Inicia sesión → recibe JWT token
2. Carrito se carga desde BD
3. Todas las acciones se sincronizan con BD
4. Datos privados y seguros por user_id
```

### 3. **Cambio de Usuario**
```
1. Usuario A cierra sesión → datos se limpian
2. Usuario B inicia sesión → carga sus propios datos
3. Aislamiento completo entre usuarios
4. Sin contaminación de datos
```

## Seguridad Implementada

### 🛡️ **Protección de Datos**
- **Filtrado por user_id**: Todas las consultas incluyen user_id del token
- **Validación de propiedad**: Solo el propietario puede acceder a sus datos
- **Tokens seguros**: JWT con expiración y validación en BD
- **Limpieza automática**: Datos sensibles se eliminan al logout

### 🔒 **Middleware de Autenticación**
```javascript
// Verificación automática en cada request
const verifyToken = async (req, res, next) => {
    // 1. Extraer token del header
    // 2. Verificar validez del JWT
    // 3. Validar usuario en BD
    // 4. Agregar user_id a req.user
    // 5. Continuar o rechazar
}
```

### 🚫 **Prevención de Vulnerabilidades**
- **No hay acceso cruzado**: Usuario A no puede ver datos de Usuario B
- **Validación de tokens**: Verificación en cada request protegido
- **Sanitización de datos**: Validación de inputs en controladores
- **Manejo de errores**: Sin exposición de información sensible

## Endpoints de la API

### Carrito de Compras
```
GET    /api/cart              - Obtener carrito del usuario
POST   /api/cart/add          - Agregar producto al carrito
PUT    /api/cart/update       - Actualizar cantidad de producto
DELETE /api/cart/remove/:id   - Eliminar producto del carrito
DELETE /api/cart/clear        - Limpiar carrito completo
```

### Favoritos
```
GET    /api/cart/favorites         - Obtener favoritos del usuario
POST   /api/cart/favorites/toggle  - Agregar/quitar de favoritos
```

### Información Personal
```
GET    /api/personal-info     - Obtener información personal
POST   /api/personal-info     - Crear/actualizar información personal
```

## Estructura de Base de Datos

### Tabla `carrito`
```sql
CREATE TABLE carrito (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES register(id),
    producto_id INTEGER NOT NULL,
    producto_nombre VARCHAR(255),
    producto_precio VARCHAR(50),
    cantidad INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabla `favoritos`
```sql
CREATE TABLE favoritos (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES register(id),
    producto_id INTEGER NOT NULL,
    producto_nombre VARCHAR(255),
    producto_precio VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Cómo Probar el Sistema Multiusuario

### Escenario 1: Dos Usuarios Diferentes
1. **Registrar Usuario A**:
   - Ir a `/register`
   - Crear cuenta con email A
   - Agregar productos al carrito
   - Ir a favoritos y agregar productos

2. **Cerrar Sesión y Registrar Usuario B**:
   - Logout del Usuario A
   - Registrar Usuario B con email diferente
   - Verificar que el carrito esté vacío
   - Agregar productos diferentes al carrito

3. **Alternar Entre Usuarios**:
   - Logout Usuario B, Login Usuario A
   - Verificar que aparezcan los productos del Usuario A
   - Logout Usuario A, Login Usuario B
   - Verificar que aparezcan los productos del Usuario B

### Escenario 2: Usuario No Autenticado
1. **Sin iniciar sesión**:
   - Navegar por productos
   - Agregar al carrito (se guarda en localStorage)
   - Registrarse o iniciar sesión
   - Verificar que los datos se mantengan

### Escenario 3: Persistencia de Datos
1. **Con usuario autenticado**:
   - Agregar productos al carrito
   - Cerrar navegador completamente
   - Abrir navegador e iniciar sesión
   - Verificar que los productos persistan

## Beneficios del Sistema Multiusuario

### Para los Usuarios
- **Privacidad**: Datos completamente privados y seguros
- **Persistencia**: Carrito y favoritos se mantienen entre sesiones
- **Experiencia personalizada**: Cada usuario tiene su propia experiencia
- **Acceso desde cualquier dispositivo**: Datos sincronizados en la nube

### Para el Negocio
- **Escalabilidad**: Soporte para miles de usuarios simultáneos
- **Análisis de usuarios**: Datos individuales para métricas
- **Seguridad**: Cumplimiento con estándares de protección de datos
- **Confiabilidad**: Sistema robusto con manejo de errores

## Archivos Modificados/Creados

### Backend
- ✅ `backend/src/controllers/cart.controller.js` - Nuevo
- ✅ `backend/src/routes/cart.routes.js` - Nuevo
- ✅ `backend/src/middleware/auth.middleware.js` - Mejorado
- ✅ `backend/src/controllers/personalInfo.controller.js` - Actualizado
- ✅ `backend/src/routes/personalInfo.routes.js` - Actualizado
- ✅ `backend/src/app.js` - Actualizado
- ✅ `backend/create_cart_table.sql` - Nuevo
- ✅ `backend/migrate_cart_tables.js` - Nuevo

### Frontend
- ✅ `novax/src/contexts/CartContext.jsx` - Completamente reescrito
- ✅ Componentes existentes - Compatibles con el nuevo sistema

## Estado del Sistema

🟢 **COMPLETAMENTE FUNCIONAL**
- Sistema multiusuario implementado
- Base de datos configurada
- API endpoints funcionando
- Frontend sincronizado
- Seguridad implementada
- Pruebas realizadas

El sistema está listo para producción y soporta múltiples usuarios con datos completamente aislados y seguros.