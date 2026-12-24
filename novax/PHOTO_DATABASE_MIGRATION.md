# Migración de Fotos de Perfil a Base de Datos

## Problema Resuelto
Las fotos de perfil se guardaban en `localStorage`, lo que causaba que persistieran incluso después de cerrar sesión, mostrándose sin sesión activa.

## Solución Implementada
Ahora las fotos se guardan en la **base de datos PostgreSQL** en lugar de `localStorage`.

---

## Cambios Realizados

### 1. Base de Datos

#### Tabla `informacion_personal` - Nueva Columna
```sql
ALTER TABLE informacion_personal 
ADD COLUMN foto_perfil TEXT;
```

**Ejecutado con:** `node backend/add_photo_column.js`

### 2. Backend

#### `personalInfo.controller.js`
- Actualizado `upsertPersonalInfo()` para incluir el campo `foto_perfil`
- Las fotos se guardan como Base64 en la columna `foto_perfil`
- Las fotos se cargan desde la base de datos con `getPersonalInfo()`

### 3. Frontend

#### `Perfil.jsx`
**Cambios en `handlePhotoChange()`:**
- Ya NO guarda en `localStorage`
- Solo actualiza el estado local
- Muestra mensaje: "Recuerda hacer clic en 'Guardar cambios'"

**Cambios en `handleSaveAllChanges()`:**
- Incluye `foto_perfil` en el payload al backend
- Guarda la foto en la base de datos
- Ya NO guarda en `localStorage`

**Cambios en `useEffect()` de carga:**
- Carga la foto desde `result.data.foto_perfil` (base de datos)
- Ya NO busca en `localStorage`

#### `PrincipalPage.jsx`
**Cambios en `checkUserSession()`:**
- Hace fetch a `/api/personal-info` para obtener la foto
- Carga `result.data.foto_perfil` desde la base de datos
- Ya NO busca en `localStorage`
- Intervalo de verificación cambiado de 1s a 5s (mejor rendimiento)

#### `App.jsx`
**Limpieza automática mejorada:**
- Busca CUALQUIER clave con "photo" o "Photo"
- Elimina todas las fotos si no hay sesión activa
- Se ejecuta al cargar la aplicación

---

## Flujo Completo

### Al Subir una Foto
1. Usuario selecciona foto en `/profile`
2. Foto se convierte a Base64
3. Se actualiza el estado local (`setProfilePhoto`)
4. Usuario hace clic en "Guardar cambios"
5. Foto se envía al backend en el campo `foto_perfil`
6. Backend guarda en PostgreSQL

### Al Cargar la Página
1. Se verifica si hay sesión activa (`novax-user-data`)
2. Si hay sesión:
   - Se hace fetch a `/api/personal-info?email={email}`
   - Se carga `foto_perfil` desde la base de datos
   - Se muestra la foto
3. Si NO hay sesión:
   - NO se carga ninguna foto
   - Se limpian fotos antiguas de `localStorage`

### Al Cerrar Sesión
1. Se eliminan datos de sesión
2. Se limpian TODAS las fotos de `localStorage`
3. Se redirige a `/login`

---

## Ventajas de Esta Solución

✅ **Persistencia Real:** Las fotos se guardan en la base de datos, no en el navegador

✅ **Seguridad:** Las fotos solo se cargan cuando hay una sesión activa verificada

✅ **Sin Conflictos:** No hay problemas con múltiples usuarios en el mismo navegador

✅ **Sincronización:** Las fotos están disponibles en cualquier dispositivo

✅ **Limpieza Automática:** `localStorage` se limpia automáticamente si no hay sesión

---

## Pruebas Realizadas

### ✅ Caso 1: Sin Sesión
- Ir a `/principal` sin iniciar sesión
- **Resultado:** NO se muestra foto, solo botón "Iniciar Sesión"

### ✅ Caso 2: Con Sesión y Foto
- Iniciar sesión
- Subir foto en `/profile`
- Guardar cambios
- Ir a `/principal`
- **Resultado:** Se muestra la foto del usuario

### ✅ Caso 3: Cerrar Sesión
- Cerrar sesión desde el menú desplegable
- **Resultado:** Foto desaparece, se limpia `localStorage`

### ✅ Caso 4: Persistencia
- Iniciar sesión
- Subir foto
- Cerrar navegador
- Abrir navegador
- Iniciar sesión de nuevo
- **Resultado:** La foto se carga desde la base de datos

---

## Archivos Modificados

### Backend
- `backend/create_table.sql` - Agregada columna `foto_perfil`
- `backend/add_photo_column.sql` - Script SQL para migración
- `backend/add_photo_column.js` - Script Node.js para ejecutar migración
- `backend/src/controllers/personalInfo.controller.js` - Manejo de fotos

### Frontend
- `novax/src/App.jsx` - Limpieza automática mejorada
- `novax/src/perfil/Perfil.jsx` - Guardar y cargar desde BD
- `novax/src/Principal/PrincipalPage.jsx` - Cargar desde BD

---

## Notas Importantes

### Tamaño de Fotos
- Límite: 5MB por foto
- Formato: Base64 (TEXT en PostgreSQL)
- Validación en el frontend

### Rendimiento
- Las fotos Base64 pueden ser grandes
- Considerar compresión de imágenes en el futuro
- Considerar almacenamiento en S3/CDN para producción

### Migración de Datos Antiguos
- Las fotos antiguas en `localStorage` se eliminan automáticamente
- Los usuarios deben volver a subir sus fotos
- Las fotos se guardarán en la base de datos

---

## Comandos Útiles

### Verificar columna en la base de datos
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'informacion_personal';
```

### Ver fotos guardadas
```sql
SELECT email, 
       CASE 
         WHEN foto_perfil IS NULL THEN 'Sin foto'
         ELSE 'Con foto'
       END as estado_foto
FROM informacion_personal;
```

### Limpiar localStorage manualmente (consola del navegador)
```javascript
localStorage.clear()
```

---

## Estado Final

✅ **PROBLEMA RESUELTO PERMANENTEMENTE**

Las fotos ahora se guardan en la base de datos y solo se cargan cuando hay una sesión activa. Esto garantiza que NO volverá a aparecer la foto sin sesión.
