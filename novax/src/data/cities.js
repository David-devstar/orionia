// Prefijos telefónicos por país
export const countryPhonePrefixes = {
    'Colombia': { code: '+57', flag: '🇨🇴', format: '+57 (XXX) XXX-XXXX' },
    'United States': { code: '+1', flag: '🇺🇸', format: '+1 (XXX) XXX-XXXX' },
    'México': { code: '+52', flag: '🇲🇽', format: '+52 (XXX) XXX-XXXX' },
    'España': { code: '+34', flag: '🇪🇸', format: '+34 XXX XXX XXX' },
    'Argentina': { code: '+54', flag: '🇦🇷', format: '+54 (XXX) XXX-XXXX' },
    'Chile': { code: '+56', flag: '🇨🇱', format: '+56 X XXXX XXXX' },
    'Perú': { code: '+51', flag: '🇵🇪', format: '+51 XXX XXX XXX' },
    'Brasil': { code: '+55', flag: '🇧🇷', format: '+55 (XX) XXXXX-XXXX' },
    'United Kingdom': { code: '+44', flag: '🇬🇧', format: '+44 XXXX XXXXXX' },
    'France': { code: '+33', flag: '🇫🇷', format: '+33 X XX XX XX XX' },
    'Germany': { code: '+49', flag: '🇩🇪', format: '+49 XXX XXXXXXX' },
    'Italy': { code: '+39', flag: '🇮🇹', format: '+39 XXX XXX XXXX' },
};

// Base de datos de ciudades con región y país
export const cities = [
    // Colombia
    { city: 'Bogotá', region: 'Cundinamarca', country: 'Colombia' },
    { city: 'Medellín', region: 'Antioquia', country: 'Colombia' },
    { city: 'Cali', region: 'Valle del Cauca', country: 'Colombia' },
    { city: 'Barranquilla', region: 'Atlántico', country: 'Colombia' },
    { city: 'Cartagena', region: 'Bolívar', country: 'Colombia' },
    { city: 'Bucaramanga', region: 'Santander', country: 'Colombia' },
    { city: 'Pereira', region: 'Risaralda', country: 'Colombia' },
    { city: 'Santa Marta', region: 'Magdalena', country: 'Colombia' },
    { city: 'Cúcuta', region: 'Norte de Santander', country: 'Colombia' },
    { city: 'Ibagué', region: 'Tolima', country: 'Colombia' },
    { city: 'Manizales', region: 'Caldas', country: 'Colombia' },
    { city: 'Villavicencio', region: 'Meta', country: 'Colombia' },
    { city: 'Pasto', region: 'Nariño', country: 'Colombia' },
    { city: 'Neiva', region: 'Huila', country: 'Colombia' },
    { city: 'Armenia', region: 'Quindío', country: 'Colombia' },

    // Estados Unidos
    { city: 'New York', region: 'New York', country: 'United States' },
    { city: 'Los Angeles', region: 'California', country: 'United States' },
    { city: 'Chicago', region: 'Illinois', country: 'United States' },
    { city: 'Houston', region: 'Texas', country: 'United States' },
    { city: 'Miami', region: 'Florida', country: 'United States' },
    { city: 'San Francisco', region: 'California', country: 'United States' },
    { city: 'Seattle', region: 'Washington', country: 'United States' },
    { city: 'Boston', region: 'Massachusetts', country: 'United States' },

    // México
    { city: 'Ciudad de México', region: 'CDMX', country: 'México' },
    { city: 'Guadalajara', region: 'Jalisco', country: 'México' },
    { city: 'Monterrey', region: 'Nuevo León', country: 'México' },
    { city: 'Cancún', region: 'Quintana Roo', country: 'México' },
    { city: 'Tijuana', region: 'Baja California', country: 'México' },

    // España
    { city: 'Madrid', region: 'Comunidad de Madrid', country: 'España' },
    { city: 'Barcelona', region: 'Cataluña', country: 'España' },
    { city: 'Valencia', region: 'Comunidad Valenciana', country: 'España' },
    { city: 'Sevilla', region: 'Andalucía', country: 'España' },
    { city: 'Bilbao', region: 'País Vasco', country: 'España' },

    // Argentina
    { city: 'Buenos Aires', region: 'Buenos Aires', country: 'Argentina' },
    { city: 'Córdoba', region: 'Córdoba', country: 'Argentina' },
    { city: 'Rosario', region: 'Santa Fe', country: 'Argentina' },
    { city: 'Mendoza', region: 'Mendoza', country: 'Argentina' },

    // Chile
    { city: 'Santiago', region: 'Región Metropolitana', country: 'Chile' },
    { city: 'Valparaíso', region: 'Valparaíso', country: 'Chile' },
    { city: 'Concepción', region: 'Biobío', country: 'Chile' },

    // Perú
    { city: 'Lima', region: 'Lima', country: 'Perú' },
    { city: 'Cusco', region: 'Cusco', country: 'Perú' },
    { city: 'Arequipa', region: 'Arequipa', country: 'Perú' },

    // Brasil
    { city: 'São Paulo', region: 'São Paulo', country: 'Brasil' },
    { city: 'Rio de Janeiro', region: 'Rio de Janeiro', country: 'Brasil' },
    { city: 'Brasília', region: 'Distrito Federal', country: 'Brasil' },
    { city: 'Salvador', region: 'Bahía', country: 'Brasil' },

    // Reino Unido
    { city: 'London', region: 'England', country: 'United Kingdom' },
    { city: 'Manchester', region: 'England', country: 'United Kingdom' },
    { city: 'Edinburgh', region: 'Scotland', country: 'United Kingdom' },

    // Francia
    { city: 'Paris', region: 'Île-de-France', country: 'France' },
    { city: 'Lyon', region: 'Auvergne-Rhône-Alpes', country: 'France' },
    { city: 'Marseille', region: 'Provence-Alpes-Côte d\'Azur', country: 'France' },

    // Alemania
    { city: 'Berlin', region: 'Berlin', country: 'Germany' },
    { city: 'Munich', region: 'Bavaria', country: 'Germany' },
    { city: 'Frankfurt', region: 'Hesse', country: 'Germany' },

    // Italia
    { city: 'Rome', region: 'Lazio', country: 'Italy' },
    { city: 'Milan', region: 'Lombardy', country: 'Italy' },
    { city: 'Venice', region: 'Veneto', country: 'Italy' },
];

// Función para buscar ciudad
export const searchCity = (query) => {
    if (!query) return [];
    const lowerQuery = query.toLowerCase();
    return cities.filter(city =>
        city.city.toLowerCase().includes(lowerQuery) ||
        city.region.toLowerCase().includes(lowerQuery) ||
        city.country.toLowerCase().includes(lowerQuery)
    );
};

// Función para obtener información completa de una ciudad
export const getCityInfo = (cityName) => {
    return cities.find(city => city.city.toLowerCase() === cityName.toLowerCase());
};

// Función para formatear la ubicación completa
export const formatLocation = (cityData) => {
    if (!cityData) return '';
    return `${cityData.city}, ${cityData.country}`;
};

// Función para obtener el prefijo telefónico de un país
export const getPhonePrefix = (country) => {
    return countryPhonePrefixes[country] || { code: '+1', flag: '🌍', format: '+X XXX XXX XXXX' };
};

// Función para extraer el país de una ubicación formateada
export const getCountryFromLocation = (location) => {
    if (!location) return null;
    const parts = location.split(', ');
    return parts.length > 1 ? parts[1] : null;
};
