import { useState, useRef, useEffect } from 'react';
import './CurrencySelector.css';

const CurrencySelector = ({ onCurrencyChange, currentCurrency }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Divisas disponibles con sus símbolos y tasas de conversión (base USD)
    const currencies = [
        { code: 'USD', name: 'US Dollar', symbol: '$', flag: '🇺🇸', rate: 1 },
        { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺', rate: 0.85 },
        { code: 'GBP', name: 'British Pound', symbol: '£', flag: '🇬🇧', rate: 0.73 },
        { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: '🇯🇵', rate: 110 },
        { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', flag: '🇨🇦', rate: 1.25 },
        { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', flag: '🇦🇺', rate: 1.35 },
        { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', flag: '🇨🇭', rate: 0.92 },
        { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', flag: '🇨🇳', rate: 6.45 },
        { code: 'COP', name: 'Colombian Peso', symbol: '$', flag: '🇨🇴', rate: 4200 }
    ];

    const getCurrentCurrencyData = () => {
        return currencies.find(currency => currency.code === currentCurrency) || currencies[0];
    };

    const handleCurrencySelect = (currency) => {
        onCurrencyChange(currency);
        setIsOpen(false);
    };

    // Cerrar dropdown al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const currentCurrencyData = getCurrentCurrencyData();

    return (
        <div className="currency-selector" ref={dropdownRef}>
            <button
                className="currency-button"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Seleccionar divisa"
            >
                <span className="currency-flag">{currentCurrencyData.flag}</span>
                <span className="currency-code">{currentCurrencyData.code}</span>
                <span className="currency-arrow">{isOpen ? '▲' : '▼'}</span>
            </button>

            {isOpen && (
                <div className="currency-dropdown">
                    {currencies.map((currency) => (
                        <button
                            key={currency.code}
                            className={`currency-option ${currentCurrency === currency.code ? 'active' : ''}`}
                            onClick={() => handleCurrencySelect(currency)}
                        >
                            <span className="currency-flag">{currency.flag}</span>
                            <div className="currency-info">
                                <span className="currency-name">{currency.name}</span>
                                <span className="currency-symbol">{currency.symbol} {currency.code}</span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CurrencySelector;