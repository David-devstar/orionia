# Guía de Indicadores del Carrito de Compras

## Funcionalidad Implementada

Se han agregado indicadores visuales en la página `/principal` para mostrar cuando hay productos pendientes en el carrito de compras.

### Ubicaciones de los Indicadores

#### 1. **Menú Dropdown del Usuario (Cuando está logueado)**
- **Ubicación**: En la opción "Tienda" del menú desplegable del perfil de usuario
- **Indicador**: Badge rojo con:
  - Número de productos en el carrito
  - Texto "pendiente"
  - Animación de pulso sutil

#### 2. **Botón de Tienda (Cuando NO está logueado)**
- **Ubicación**: En el botón "Tienda" de la sección de productos destacados
- **Indicador**: Badge circular rojo en la esquina superior derecha
- **Contenido**: Número de productos en el carrito

#### 3. **Navegación Principal**
- **Ubicación**: En la pestaña "Products" de la navegación superior
- **Indicador**: Punto rojo pequeño y sutil
- **Animación**: Pulso suave para llamar la atención

### Características Técnicas

#### Integración con CartContext
- Utiliza `getCartCount()` del CartContext global
- Se actualiza automáticamente cuando se agregan/quitan productos
- Persistente entre navegaciones y recargas de página

#### Estilos CSS
- **Colores**: Gradiente rojo (#ef4444 a #dc2626)
- **Animaciones**: Pulso suave con `pulse-glow` y `pulse-dot`
- **Responsive**: Se adapta a diferentes tamaños de pantalla
- **Accesibilidad**: Contraste adecuado y tamaños legibles

### Comportamiento

1. **Sin productos en carrito**: No se muestran indicadores
2. **Con productos en carrito**: 
   - Aparecen todos los indicadores simultáneamente
   - Muestran el número exacto de productos
   - Se actualizan en tiempo real

### Archivos Modificados

- `novax/src/Principal/PrincipalPage.jsx`: Lógica de indicadores
- `novax/src/Principal/Principal.css`: Estilos visuales
- `novax/src/contexts/CartContext.jsx`: Context global (ya existía)

### Cómo Probar

1. Ir a `/store` y agregar productos al carrito
2. Navegar a `/principal`
3. Verificar que aparezcan los indicadores:
   - En el menú del usuario (si está logueado)
   - En el botón de tienda (si no está logueado)
   - En la pestaña "Products" de la navegación

### Beneficios para el Usuario

- **Visibilidad**: El usuario siempre sabe si tiene productos pendientes
- **Acceso rápido**: Puede ir directamente a la tienda desde múltiples ubicaciones
- **Experiencia fluida**: Los indicadores persisten entre navegaciones
- **Información clara**: Muestra el número exacto de productos pendientes

## Implementación Técnica

### Código Principal

```jsx
// En PrincipalPage.jsx
const { getCartCount } = useCart();

// Indicador en dropdown del usuario
{getCartCount() > 0 && (
    <span className="cart-pending-indicator">
        <span className="pending-count">{getCartCount()}</span>
        <span className="pending-text">pendiente</span>
    </span>
)}

// Indicador en navegación principal
{getCartCount() > 0 && (
    <span className="nav-cart-dot"></span>
)}
```

### CSS Principal

```css
.cart-pending-indicator {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    border-radius: 12px;
    animation: pulse-glow 2s infinite;
}

.nav-cart-dot {
    width: 8px;
    height: 8px;
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    border-radius: 50%;
    animation: pulse-dot 2s infinite;
}
```

Esta implementación proporciona una experiencia de usuario mejorada al mantener visible el estado del carrito en todo momento.