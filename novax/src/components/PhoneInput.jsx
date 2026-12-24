import { useState, useEffect, useRef } from 'react';
import { countryPhonePrefixes } from '../data/cities';
import './PhoneInput.css';

const PhoneInput = ({ value, onChange, country }) => {
    const [phonePrefix, setPhonePrefix] = useState({ code: '+57', flag: '🇨🇴', format: '+57 (XXX) XXX-XXXX' });
    const [phoneNumber, setPhoneNumber] = useState('');
    const [showPrefixDropdown, setShowPrefixDropdown] = useState(false);
    const dropdownRef = useRef(null);

    // Cerrar dropdown al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowPrefixDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Actualizar prefijo cuando cambia el país
    useEffect(() => {
        if (country && countryPhonePrefixes[country]) {
            setPhonePrefix(countryPhonePrefixes[country]);
        }
    }, [country]);

    // Extraer número sin prefijo del valor inicial
    useEffect(() => {
        if (value) {
            // Buscar el prefijo en el valor
            const prefixMatch = Object.values(countryPhonePrefixes).find(p =>
                value.startsWith(p.code)
            );

            if (prefixMatch) {
                const number = value.substring(prefixMatch.code.length).trim();
                setPhoneNumber(number);
                setPhonePrefix(prefixMatch);
            } else {
                setPhoneNumber(value);
            }
        }
    }, [value]);

    const handlePhoneNumberChange = (e) => {
        const number = e.target.value;
        setPhoneNumber(number);

        // Combinar prefijo y número
        const fullPhone = `${phonePrefix.code} ${number}`;
        onChange(fullPhone);
    };

    const handlePrefixSelect = (prefix) => {
        setPhonePrefix(prefix);
        setShowPrefixDropdown(false);

        // Actualizar el valor completo
        const fullPhone = `${prefix.code} ${phoneNumber}`;
        onChange(fullPhone);
    };

    return (
        <div className="phone-input-container">
            <div className="phone-input-wrapper">
                {/* Selector de Prefijo */}
                <div className="phone-prefix-selector" ref={dropdownRef}>
                    <button
                        type="button"
                        className="prefix-button"
                        onClick={() => setShowPrefixDropdown(!showPrefixDropdown)}
                    >
                        <span className="prefix-flag">{phonePrefix.flag}</span>
                        <span className="prefix-code">{phonePrefix.code}</span>
                        <span className="prefix-arrow">▼</span>
                    </button>

                    {showPrefixDropdown && (
                        <div className="prefix-dropdown">
                            {Object.entries(countryPhonePrefixes).map(([countryName, prefix]) => (
                                <button
                                    key={countryName}
                                    type="button"
                                    className="prefix-option"
                                    onClick={() => handlePrefixSelect(prefix)}
                                >
                                    <span className="prefix-flag">{prefix.flag}</span>
                                    <span className="prefix-info">
                                        <span className="prefix-country">{countryName}</span>
                                        <span className="prefix-code-small">{prefix.code}</span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Input de Número */}
                <input
                    type="tel"
                    value={phoneNumber}
                    onChange={handlePhoneNumberChange}
                    placeholder="(310) 456-7890"
                    className="phone-number-input"
                />
            </div>

            {/* Formato de ejemplo */}
            <div className="phone-format-hint">
                <span className="hint-icon">ℹ️</span>
                <span className="hint-text">Formato: {phonePrefix.format}</span>
            </div>
        </div>
    );
};

export default PhoneInput;
