# Sistema de Expiración de Sesión por Inactividad - Guía Completa

## 📋 Resumen

Sistema completo de gestión de expiración de sesión implementado en OrionIA que permite a los usuarios configurar:
- **Tiempo de inactividad**: De 1 a 60 minutos antes de mostrar advertencia
- **Tiempo de advertencia**: De 5 a 60 segundos antes de cerrar sesión automáticamente
- **Activación/Desactivación**: Control completo sobre la funcionalidad

## 🗄️ Base de Datos

### Tabla: `expiracion_sesion`

```sql
CREATE TABLE IF NOT EXISTS expiracion_sesion (
    id_expiracion_sesion SERIAL PRIMARY KEY,
    id_usuario INTEGER NOT NULL UNIQUE,
    tiempo_inactividad INTEGER NOT NULL DEFAULT 900,  -- 15 minutos (900 segundos)
    tiempo_advertencia INTEGER NOT NULL DEFAULT 60,   -- 60 segundos
    activado BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuario_expiracion FOREIGN KEY (id_usuario) 
        REFERENCES register(id) ON DELETE CASCADE
);
```

**Configuración por defecto:**
- ✅ Activado automáticamente al primer login
- ⏱️ 15 minutos de inactividad
- ⚠️ 60 segundos de advertencia

## 🔧 Backend

### Archivos Creados

1. **`backend/setup_session_expiration_table.js`**
   - Script para crear la tabla en PostgreSQL
   - Incluye trigger automático para actualizar `fecha_actualizacion`
   - Comando: `node setup_session_expiration_table.js`

2. **`backend/src/controllers/sessionExpiration.controller.js`**
   - `getSessionConfig(req, res)` - GET: Obtener configuración actual
   - `updateSessionConfig(req, res)` - PUT: Actualizar configuración
   - `createDefaultConfig(userId)` - Crear config por defecto (usado en login)

3. **`backend/src/routes/sessionExpiration.routes.js`**
   - `GET /api/session-expiration` - Obtener configuración
   - `PUT /api/session-expiration` - Actualizar configuración
   - Ambas rutas requieren autenticación (middleware `verifyToken`)

### Integración con Login

Los controladores de login fueron actualizados para crear automáticamente la configuración por defecto:

- **`login.controller.js`**: Llama a `createDefaultConfig()` después de login exitoso
- **`pinAccess.controller.js`**: Llama a `createDefaultConfig()` después de login con PIN
- **`twoFactor.controller.js`**: Llama a `createDefaultConfig()` después de verificar código 2FA

## 🎨 Frontend

### Componentes Creados

1. **`novax/src/components/InactivityLogout.jsx`**
   - Detecta inactividad del usuario (mouse, teclado, scroll, touch)
   - Muestra modal de advertencia con cuenta regresiva visual
   - Cierra sesión automáticamente si no hay interacción
   - Respeta configuración del usuario (activo/inactivo)
   - Eventos detectados: `mousedown`, `mousemove`, `keypress`, `scroll`, `touchstart`, `click`

2. **`novax/src/components/InactivityLogout.css`**
   - Modal profesional con gradientes y animaciones
   - Cuenta regresiva circular con SVG animado
   - Diseño responsive para móviles y tablets
   - Efectos de pulse, fade-in, slide-up

### Integración en Perfil

**`novax/src/perfil/Perfil.jsx`** - Acordeón completo en sección "Seguridad y Acceso":

#### Estados añadidos:
```javascript
const [sessionExpirationAccordionOpen, setSessionExpirationAccordionOpen] = useState(false);
const [sessionExpirationLoading, setSessionExpirationLoading] = useState(false);
const [sessionExpirationSaving, setSessionExpirationSaving] = useState(false);
const [sessionExpirationError, setSessionExpirationError] = useState('');
const [sessionExpirationSuccess, setSessionExpirationSuccess] = useState('');
const [sessionExpiration, setSessionExpiration] = useState({
    inactivityMinutes: 15,
    warningSeconds: 60,
    active: true
});
```

#### Funciones implementadas:
- `loadSessionExpirationSettings()` - Cargar configuración desde API
- `handleSessionExpirationSave()` - Guardar cambios en API

#### UI del Acordeón:
1. **Encabezado**: Ícono ⏱, título, descripción
2. **Estado actual**: Pill que muestra "Activa" o "Inactiva"
3. **Toggle switch**: Activar/desactivar funcionalidad
4. **Sliders**:
   - Tiempo de inactividad: 1-60 minutos
   - Tiempo de advertencia: 5-60 segundos
5. **Banner informativo**: Explica configuración actual
6. **Botón guardar**: Valida y guarda cambios

### Integración en App.jsx

```javascript
<InactivityLogout />
```

Componente montado globalmente en el Router para estar activo en todas las rutas autenticadas.

## 🌐 Traducciones

Añadidas en `novax/src/contexts/LanguageContext.jsx`:

### Español
```javascript
sessionExpirationTitle: 'Tiempo de expiración del token',
sessionExpirationCardDesc: 'Configurar duración de sesiones',
sessionExpirationConfigTitle: 'Configuración de Expiración de Sesión',
sessionExpirationActive: 'Activa',
sessionExpirationInactive: 'Inactiva',
sessionExpirationWarning: 'Tu sesión está a punto de expirar',
sessionWillExpire: 'Tu sesión se cerrará automáticamente debido a inactividad.',
continueSession: '✓ Continuar Sesión',
// ... y más
```

### Inglés
```javascript
sessionExpirationTitle: 'Token expiration time',
sessionExpirationCardDesc: 'Configure session duration',
// ... traducciones equivalentes
```

## 🔄 Flujo de Funcionamiento

### 1. Primer Login del Usuario
```
Usuario inicia sesión
    ↓
Backend verifica credenciales
    ↓
createDefaultConfig(userId) ejecutado
    ↓
Se crea registro en expiracion_sesion con valores por defecto
    ↓
JWT generado y enviado al frontend
```

### 2. Configuración por el Usuario
```
Usuario abre perfil → Seguridad y Acceso → Tiempo de Expiración
    ↓
loadSessionExpirationSettings() carga configuración actual
    ↓
Usuario ajusta sliders (inactividad: 20 min, advertencia: 30 seg)
    ↓
Usuario activa/desactiva con toggle
    ↓
Click en "Guardar configuración"
    ↓
Validaciones frontend (rangos correctos)
    ↓
PUT /api/session-expiration con nuevos valores
    ↓
Backend valida y actualiza BD
    ↓
Evento 'novax-session-expiration-updated' disparado
    ↓
InactivityLogout recibe nueva configuración y resetea timers
```

### 3. Detección de Inactividad
```
Usuario autenticado navega en la app
    ↓
InactivityLogout montado y escuchando eventos
    ↓
Usuario deja de interactuar con la página
    ↓
Timer de inactividad corre (ej: 19 min 30 seg)
    ↓
Se alcanza umbral → Modal de advertencia aparece
    ↓
Cuenta regresiva visual de 30 segundos
    ↓
OPCIÓN A: Usuario hace clic en "Continuar Sesión"
    → Timer se resetea, modal se cierra
    ↓
OPCIÓN B: No hay interacción por 30 segundos
    → handleLogout('inactivity') ejecutado
    → localStorage limpiado
    → Redirección a /login
```

## 🎯 Validaciones

### Frontend
- Tiempo de inactividad: 1-60 minutos
- Tiempo de advertencia: 5-60 segundos
- Advertencia < Inactividad (validación de relación)
- Mensajes de error traducidos

### Backend
```javascript
if (inactivityMinutes < 1 || inactivityMinutes > 60) {
    return error('El tiempo de inactividad debe estar entre 1 y 60 minutos');
}

if (warningSeconds < 5 || warningSeconds > 60) {
    return error('El tiempo de advertencia debe estar entre 5 y 60 segundos');
}

if (warningSeconds >= inactivitySeconds) {
    return error('El tiempo de advertencia debe ser menor que el tiempo de inactividad');
}
```

## 🎨 Estilos CSS

### Modal de Advertencia (InactivityLogout.css)
- **Overlay**: Fondo oscuro con blur
- **Modal**: Gradiente azul oscuro, bordes redondeados, sombras
- **Barra de advertencia**: Gradiente naranja/rojo animado en el borde superior
- **Ícono**: ⏱️ con animación de pulso
- **Cuenta regresiva**: Círculo SVG con progreso visual
- **Botones**: Gradiente verde (continuar) y gris transparente (cerrar sesión)

### Acordeón en Perfil (Perfil.css)
- **Tarjeta**: Borde naranja izquierdo
- **Toggle switch**: Estilo iOS con gradiente verde cuando activo
- **Sliders**: Gradiente azul/naranja con thumbs personalizados
- **Pills de valores**: Badges con colores según contexto
- **Banner de protección**: Fondo azul claro con ícono 🛡
- **Responsive**: Adaptaciones para móviles

## 📊 Eventos Personalizados

### `novax-session-expiration-updated`
```javascript
window.dispatchEvent(new CustomEvent('novax-session-expiration-updated', {
    detail: {
        inactivityMinutes: 20,
        warningSeconds: 30,
        active: true
    }
}));
```

Disparado cuando el usuario guarda cambios en el perfil. El componente InactivityLogout escucha este evento para actualizar su configuración sin recargar la página.

## 🔐 Seguridad

1. **Autenticación requerida**: Todas las rutas protegidas con middleware `verifyToken`
2. **Validación doble**: Frontend y backend validan rangos y relaciones
3. **Foreign Key**: Configuración vinculada a usuario, se elimina en cascada
4. **Timestamps automáticos**: Trigger para actualizar `fecha_actualizacion`
5. **Logout seguro**: Limpieza completa de localStorage y notificación al backend

## 🧪 Testing

### Probar el sistema:

1. **Crear la tabla**:
   ```bash
   cd backend
   node setup_session_expiration_table.js
   ```

2. **Iniciar el backend**:
   ```bash
   npm start
   ```

3. **Iniciar el frontend**:
   ```bash
   cd novax
   npm run dev
   ```

4. **Flujo de prueba**:
   - Iniciar sesión con usuario válido
   - Ir a Perfil → Seguridad y Acceso → Tiempo de Expiración del Token
   - Verificar valores por defecto (15 min, 60 seg, activo)
   - Cambiar a: 1 minuto inactividad, 10 segundos advertencia
   - Guardar y esperar 50 segundos sin tocar nada
   - Verificar que aparece modal de advertencia con cuenta regresiva
   - Hacer clic en "Continuar Sesión" → modal se cierra
   - Esperar nuevamente → al llegar a 0 segundos, sesión se cierra automáticamente

## 📁 Archivos Modificados/Creados

### Backend
- ✅ `backend/setup_session_expiration_table.js` (nuevo)
- ✅ `backend/create_session_expiration_table.sql` (existente, usado por setup)
- ✅ `backend/src/controllers/sessionExpiration.controller.js` (nuevo)
- ✅ `backend/src/routes/sessionExpiration.routes.js` (nuevo)
- ✅ `backend/src/app.js` (ruta ya registrada)
- ✅ `backend/src/controllers/login.controller.js` (modificado - importación y llamada)
- ✅ `backend/src/controllers/pinAccess.controller.js` (modificado - importación y llamada)
- ✅ `backend/src/controllers/twoFactor.controller.js` (modificado - importación y llamada)

### Frontend
- ✅ `novax/src/components/InactivityLogout.jsx` (nuevo)
- ✅ `novax/src/components/InactivityLogout.css` (nuevo)
- ✅ `novax/src/perfil/Perfil.jsx` (ya implementado - estados y handlers)
- ✅ `novax/src/perfil/Perfil.css` (añadidos estilos para acordeón)
- ✅ `novax/src/contexts/LanguageContext.jsx` (añadidas traducciones)
- ✅ `novax/src/App.jsx` (componente InactivityLogout ya integrado)

## ✅ Estado de Implementación

| Componente | Estado | Notas |
|------------|--------|-------|
| Tabla BD | ✅ Creada | Con trigger y defaults |
| Backend Controller | ✅ Completo | GET, PUT, createDefault |
| Backend Routes | ✅ Completo | Protegidas con verifyToken |
| Integración Login | ✅ Completo | 3 controladores actualizados |
| Componente Inactividad | ✅ Completo | Con detección de eventos |
| Acordeón Perfil | ✅ Completo | UI implementada |
| Estilos CSS | ✅ Completo | Modal + Acordeón |
| Traducciones | ✅ Completo | ES + EN |
| Integración App.jsx | ✅ Completo | Montado globalmente |

## 🎉 Resultado Final

Sistema completo de expiración de sesión por inactividad 100% funcional, profesional y moderno que incluye:

- ✅ Base de datos con configuración personalizada por usuario
- ✅ Backend robusto con validaciones y creación automática
- ✅ Frontend elegante con modal de advertencia animado
- ✅ Panel de configuración completo en perfil de usuario
- ✅ Integración perfecta con sistema de autenticación existente
- ✅ Soporte multiidioma (español/inglés)
- ✅ Diseño responsive para todas las pantallas
- ✅ Detección inteligente de actividad del usuario
- ✅ Configuración en tiempo real sin recargar página

---

**Implementado por:** Kiro AI Assistant
**Fecha:** 12 de junio de 2026
**Plataforma:** OrionIA Cloud
