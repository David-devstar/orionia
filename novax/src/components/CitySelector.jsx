import { useState, useEffect, useRef } from 'react';
import { searchCity, formatLocation } from '../data/cities';
import './CitySelector.css';

const CitySelector = ({ value, onChange, onConfirm, onCancel }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedCity, setSelectedCity] = useState(null);
    const inputRef = useRef(null);
    const dropdownRef = useRef(null);

    useEffect(() => {
        // Enfocar el input al montar
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);

    useEffect(() => {
        // Cerrar dropdown al hacer clic fuera
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearchChange = (e) => {
        const query = e.target.value;
        setSearchQuery(query);

        if (query.length >= 2) {
            const results = searchCity(query);
            setSuggestions(results.slice(0, 10)); // Limitar a 10 resultados
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleSelectCity = (city) => {
        const formattedLocation = formatLocation(city);
        setSearchQuery(city.city);
        setSelectedCity(city);
        setShowSuggestions(false);

        // Actualizar el valor en el componente padre
        onChange(formattedLocation);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            onCancel();
        }
    };

    return (
        <div className="city-selector" ref={dropdownRef}>
            <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyDown={handleKeyDown}
                placeholder="Buscar ciudad..."
                className="city-input"
            />

            {showSuggestions && suggestions.length > 0 && (
                <div className="city-suggestions">
                    {suggestions.map((city, index) => (
                        <div
                            key={index}
                            className="city-suggestion-item"
                            onClick={() => handleSelectCity(city)}
                        >
                            <div className="city-name">{city.city}</div>
                            <div className="city-details">
                                <span className="city-region">{city.region}</span>
                                <span className="city-separator">•</span>
                                <span className="city-country">{city.country}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {selectedCity && (
                <div className="selected-city-info">
                    <div className="info-row">
                        <span className="info-label">Ciudad:</span>
                        <span className="info-value">{selectedCity.city}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Región:</span>
                        <span className="info-value">{selectedCity.region}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">País:</span>
                        <span className="info-value">{selectedCity.country}</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CitySelector;
