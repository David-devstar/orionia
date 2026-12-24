# Phone Input con Prefijo Automático - Guía de Uso

## Descripción
El componente PhoneInput es un selector inteligente de números telefónicos que automáticamente detecta y aplica el prefijo telefónico correcto según el país seleccionado en la ubicación del usuario.

## Características Principales

### 1. Detección Automática de Prefijo
- **Sincronización con ubicación**: El prefijo se actualiza automáticamente cuando el usuario cambia su ubicación
- **Prefijos por país**: Incluye prefijos de 12 países diferentes
- **Formato visual**: Muestra la bandera del país y el código de prefijo

### 2. Selector de Prefijo Manual
- **Dropdown interactivo**: Lista completa de países con sus prefijos
- **Búsqueda visual**: Cada opción muestra bandera, nombre del país y código
- **Cierre automático**: El dropdown se cierra al hacer clic fuera o al seleccionar

### 3. Prefijos Disponibles

| País | Bandera | Código | Formato |
|------|---------|--------|---------|
| Colombia | 🇨🇴 | +57 | +57 (XXX) XXX-XXXX |
| United States | 🇺🇸 | +1 | +1 (XXX) XXX-XXXX |
| México | 🇲🇽 | +52 | +52 (XXX) XXX-XXXX |
| España | 🇪🇸 | +34 | +34 XXX XXX XXX |
| Argentina | 🇦🇷 | +54 | +54 (XXX) XXX-XXXX |
| Chile | 🇨🇱 | +56 | +56 X XXXX XXXX |
| Perú | 🇵🇪 | +51 | +51 XXX XXX XXX |
| Brasil | 🇧🇷 | +55 | +55 (XX) XXXXX-XXXX |
| United Kingdom | 🇬🇧 | +44 | +44 XXXX XXXXXX |
| France | 🇫🇷 | +33 | +33 X XX XX XX XX |
| Germany | 🇩🇪 | +49 | +49 XXX XXXXXXX |
| Italy | 🇮🇹 | +39 | +39 XXX XXX XXXX |

### 4. Indicador de Formato
- **Hint visual**: Muestra el formato esperado para el país seleccionado
- **Actualización dinámica**: Cambia según el prefijo seleccionado
- **Icono informativo**: Ayuda al usuario a entender el formato correcto

## Flujo de Uso

### Escenario 1: Cambio de Ubicación
1. Usuario edita su ubicación y selecciona "Madrid, España"
2. Al confirmar la ubicación, el prefijo telefónico cambia automáticamente a +34 🇪🇸
3. El formato de ejemplo se actualiza a: "+34 XXX XXX XXX"
4. El usuario puede ingresar su número sin el prefijo

### Escenario 2: Selección Manual de Prefijo
1. Usuario hace clic en el botón de prefijo (muestra bandera y código)
2. Se despliega un dropdown con todos los países disponibles
3. Usuario selecciona el país deseado
4. El prefijo se actualiza y el dropdown se cierra
5. El formato de ejemplo se actualiza automáticamente

### Escenario 3: Edición de Teléfono
1. Usuario hace clic en "Editar" en el campo de teléfono
2. Aparece el PhoneInput con el prefijo actual
3. Usuario puede:
   - Cambiar el prefijo manualmente
   - Editar el número telefónico
   - Ver el formato esperado en tiempo real
4. Al hacer clic en "Confirmar cambio", se guarda localmente
5. Al hacer clic en "Guardar Cambios" (botón gradiente), se guarda en la base de datos

## Integración Técnica

### Componente PhoneInput
```jsx
<PhoneInput
    value={tempPhone}
    onChange={setTempPhone}
    country={currentCountry}
/>
```

### Props
- `value`: Valor actual del teléfono (con prefijo)
- `onChange`: Función que se ejecuta al cambiar el número
- `country`: País actual del usuario (para sincronización automática)

### Estructura del Valor
El componente maneja el teléfono en formato: `{prefijo} {número}`

Ejemplo: `+57 (310) 456-7890`

### Sincronización con Ubicación
```javascript
// Al cambiar la ubicación
const country = getCountryFromLocation(tempLocation);
if (country) {
    setCurrentCountry(country);
}
```

El componente PhoneInput detecta automáticamente el cambio en la prop `country` y actualiza el prefijo.

## Archivos Relacionados

### Componentes
- `novax/src/components/PhoneInput.jsx` - Componente principal
- `novax/src/components/PhoneInput.css` - Estilos del componente

### Datos
- `novax/src/data/cities.js` - Base de datos de prefijos telefónicos
  - `countryPhonePrefixes` - Objeto con todos los prefijos
  - `getPhonePrefix(country)` - Función para obtener prefijo por país
  - `getCountryFromLocation(location)` - Función para extraer país de ubicación

### Integración
- `novax/src/perfil/Perfil.jsx` - Uso en el perfil del usuario

## Base de Datos

### Tabla: informacion_personal
Campo `telefono` almacena el número completo con prefijo:
```sql
telefono VARCHAR(50)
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

## Agregar Nuevos Prefijos

Para agregar más países, editar el archivo `novax/src/data/cities.js`:

```javascript
export const countryPhonePrefixes = {
    // ... prefijos existentes
    'Nuevo País': { 
        code: '+XX', 
        flag: '🏳️', 
        format: '+XX XXX XXX XXXX' 
    },
};
```

## Características de UX

### Diseño Visual
- **Botón de prefijo**: Muestra bandera, código y flecha
- **Hover effects**: Resalta el botón al pasar el mouse
- **Dropdown elegante**: Fondo oscuro con blur effect
- **Scrollbar personalizado**: Estilo consistente con la aplicación

### Interactividad
- **Click fuera**: Cierra el dropdown automáticamente
- **Selección rápida**: Un clic para cambiar el prefijo
- **Feedback visual**: Cambios inmediatos en el formato

### Responsive
- **Mobile**: El selector se adapta a pantallas pequeñas
- **Desktop**: Diseño optimizado para pantallas grandes

## Validaciones Futuras (Sugerencias)

1. **Validación de formato**: Verificar que el número coincida con el formato del país
2. **Autocompletado**: Aplicar formato automático mientras el usuario escribe
3. **Verificación**: Integración con API de validación de números telefónicos
4. **Historial**: Guardar números recientes del usuario
5. **Detección automática**: Usar geolocalización para detectar el país

## Ejemplo de Uso Completo

```javascript
// Estado en el componente padre
const [currentCountry, setCurrentCountry] = useState('Colombia');
const [phone, setPhone] = useState('+57 (310) 456-7890');

// Al cambiar la ubicación
const handleLocationChange = (newLocation) => {
    const country = getCountryFromLocation(newLocation);
    setCurrentCountry(country);
    // El PhoneInput se actualiza automáticamente
};

// Renderizado
<PhoneInput
    value={phone}
    onChange={setPhone}
    country={currentCountry}
/>
```

## Beneficios

✅ **Experiencia de usuario mejorada**: No necesita buscar el prefijo manualmente
✅ **Menos errores**: El formato correcto se muestra siempre
✅ **Consistencia**: Todos los números se guardan con el mismo formato
✅ **Internacional**: Soporte para múltiples países
✅ **Intuitivo**: La bandera ayuda a identificar rápidamente el país
