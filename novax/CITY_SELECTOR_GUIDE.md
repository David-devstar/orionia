# City Selector - Guía de Uso

## Descripción
El selector de ciudades es un componente que permite a los usuarios seleccionar su ubicación de manera inteligente. Al escribir el nombre de una ciudad, el sistema automáticamente identifica la región y el país correspondiente.

## Características

### 1. Búsqueda Inteligente
- **Autocompletado**: Comienza a buscar después de escribir 2 caracteres
- **Búsqueda flexible**: Busca por ciudad, región o país
- **Resultados limitados**: Muestra hasta 10 sugerencias para mejor rendimiento

### 2. Base de Datos de Ciudades
Incluye más de 70 ciudades de múltiples países:
- **Colombia**: Bogotá, Medellín, Cali, Barranquilla, Cartagena, etc.
- **Estados Unidos**: New York, Los Angeles, Chicago, Houston, Miami, etc.
- **México**: Ciudad de México, Guadalajara, Monterrey, Cancún, etc.
- **España**: Madrid, Barcelona, Valencia, Sevilla, Bilbao
- **Argentina**: Buenos Aires, Córdoba, Rosario, Mendoza
- **Chile**: Santiago, Valparaíso, Concepción
- **Perú**: Lima, Cusco, Arequipa
- **Brasil**: São Paulo, Rio de Janeiro, Brasília, Salvador
- **Reino Unido**: London, Manchester, Edinburgh
- **Francia**: Paris, Lyon, Marseille
- **Alemania**: Berlin, Munich, Frankfurt
- **Italia**: Rome, Milan, Venice

### 3. Interfaz de Usuario
- **Dropdown con sugerencias**: Aparece al escribir en el campo
- **Información detallada**: Cada sugerencia muestra ciudad, región y país
- **Tarjeta de confirmación**: Al seleccionar una ciudad, muestra toda la información
- **Navegación por teclado**:
  - `Enter`: Confirmar selección
  - `Escape`: Cancelar edición

### 4. Formato de Guardado
El sistema guarda la ubicación en formato: `Ciudad, País`
Ejemplo: `Bogotá, Colombia`

## Uso en el Perfil

### Editar Ubicación
1. Ir a la sección "Información Personal" en el perfil
2. Hacer clic en el botón "Editar" del campo Ubicación
3. Escribir el nombre de la ciudad (mínimo 2 caracteres)
4. Seleccionar la ciudad deseada del dropdown
5. Verificar la información en la tarjeta de confirmación
6. Hacer clic en "Confirmar cambio" para aplicar localmente
7. Hacer clic en "Guardar Cambios" (botón gradiente) para guardar en la base de datos

### Cancelar Edición
- Hacer clic en el botón "Cancelar"
- Presionar la tecla `Escape`

## Integración Técnica

### Componente CitySelector
```jsx
<CitySelector
    value={tempLocation}
    onChange={setTempLocation}
    onConfirm={(location) => {
        setTempLocation(location);
        handleEditLocation();
    }}
    onCancel={() => handleCancelEdit('location')}
/>
```

### Props
- `value`: Valor actual de la ubicación
- `onChange`: Función que se ejecuta al cambiar el texto
- `onConfirm`: Función que se ejecuta al confirmar la selección
- `onCancel`: Función que se ejecuta al cancelar

### Archivos Relacionados
- `novax/src/components/CitySelector.jsx` - Componente principal
- `novax/src/components/CitySelector.css` - Estilos del componente
- `novax/src/data/cities.js` - Base de datos de ciudades
- `novax/src/perfil/Perfil.jsx` - Integración en el perfil

## Base de Datos

### Tabla: informacion_personal
Campo `ubicacion` almacena la ubicación en formato texto:
```sql
ubicacion VARCHAR(255)
```

### Ejemplo de Datos
```json
{
  "nombre_completo": "David Mauricio Neira Santamaría",
  "email": "david.neira97@outlook.com",
  "telefono": "+57 (310) 456-7890",
  "ubicacion": "Bogotá, Colombia",
  "cargo": "CEO & Fundador de NovaX"
}
```

## Agregar Nuevas Ciudades

Para agregar más ciudades, editar el archivo `novax/src/data/cities.js`:

```javascript
export const cities = [
    // ... ciudades existentes
    { city: 'Nueva Ciudad', region: 'Región', country: 'País' },
];
```

## Características Futuras (Sugerencias)
- Integración con API de geolocalización
- Detección automática de ubicación del usuario
- Soporte para códigos postales
- Validación de ciudades en tiempo real
- Historial de ubicaciones recientes
