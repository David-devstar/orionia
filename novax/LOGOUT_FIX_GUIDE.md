# Guía de Solución: Foto de Perfil sin Sesión Activa

## Problema Resuelto
El usuario veía su foto de perfil en `/principal/` incluso sin haber iniciado sesión.

## Cambios Realizados

### 1. **App.jsx** - Limpieza Automática al Iniciar
- Agregado un `useEffect` que se ejecuta al cargar la aplicación
- Verifica si hay una sesión activa (`novax-user-data`)
- Si NO hay sesión, elimina automáticamente todas las fotos de perfil
- Esto limpia datos antiguos de sesiones anteriores

### 2. **Perfil.jsx** - Logout Mejorado
- Actualizado `handleLogout()` para eliminar TODAS las fotos al cerrar sesión
- Ahora coincide con el comportamiento de `PrincipalPage.jsx`
- Elimina tanto la foto genérica como las fotos específicas por usuario

### 3. **PrincipalPage.jsx** - Sin Cambios
- Ya tenía la lógica correcta de logout
- Solo muestra foto si hay sesión activa

## Cómo Probar la Solución

### Opción 1: Reiniciar la Aplicación (Recomendado)
1. Cierra el navegador completamente
2. Abre el navegador de nuevo
3. Ve a `http://localhost:5173/principal`
4. ✅ NO deberías ver ninguna foto de perfil
5. Inicia sesión
6. ✅ Ahora SÍ deberías ver tu foto
7. Cierra sesión
8. ✅ La foto desaparece inmediatamente

### Opción 2: Limpiar Manualmente (Si la Opción 1 no funciona)
1. Abre las DevTools del navegador (F12)
2. Ve a la pestaña "Console"
3. Ejecuta este comando:
   ```javascript
   localStorage.clear()
   ```
4. Recarga la página (F5)
5. ✅ Ya no deberías ver la foto sin sesión

## Comportamiento Esperado

### Sin Sesión Activa
- ❌ NO se muestra foto de perfil
- ✅ Se muestra el botón "Iniciar Sesión"
- 🧹 Las fotos antiguas se limpian automáticamente

### Con Sesión Activa
- ✅ Se muestra la foto del usuario (si la tiene)
- ✅ Se muestra el nombre completo
- ✅ Menú desplegable funcional

### Al Cerrar Sesión
- 🗑️ Se eliminan TODOS los datos de sesión
- 🗑️ Se eliminan TODAS las fotos de perfil
- ↪️ Redirección a `/login`

## Notas Técnicas

### Claves de localStorage Utilizadas
- `novax-user-data` - Datos de sesión del usuario
- `novax-auth-token` - Token de autenticación
- `novax-profile-photo` - Foto genérica (legacy)
- `novax-profile-photo-{email}` - Foto específica por usuario

### Flujo de Limpieza
1. **Al cargar la app**: Si no hay sesión → Limpiar fotos
2. **Al cerrar sesión**: Eliminar sesión + fotos
3. **Al iniciar sesión**: Cargar foto del usuario específico

## Solución de Problemas

### Si aún ves la foto sin sesión:
1. Verifica que el servidor de desarrollo esté corriendo
2. Limpia el caché del navegador (Ctrl + Shift + Delete)
3. Ejecuta `localStorage.clear()` en la consola
4. Recarga la página con Ctrl + F5 (hard reload)

### Si la foto no aparece después de iniciar sesión:
1. Verifica que hayas subido una foto en `/profile`
2. Revisa la consola del navegador para errores
3. Verifica que el email en `novax-user-data` coincida con el email de la foto

## Estado Final
✅ **RESUELTO** - La foto solo aparece cuando hay una sesión activa
