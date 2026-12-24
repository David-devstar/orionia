import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import LanguageSelector from '../components/LanguageSelector';
import novaxLogo from '../assets/OrionIA.jpeg';
import './pago.css';

const Pago = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { t, currentLanguage } = useLanguage();
    const { cartItems: contextCartItems, getCartTotal, getCartCount, getFavoritesCount } = useCart();

    const [activeTab, setActiveTab] = useState('CARD');
    const [saveCard, setSaveCard] = useState(true);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Dynamic cart data resolution
    const [cartData, setCartData] = useState({
        items: [],
        currentCurrency: 'USD',
        subtotal: 0,
        tax: 0,
        total: 0
    });

    const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
    const [userName, setUserName] = useState('Invitado');
    const [userPhoto, setUserPhoto] = useState(null);

    useEffect(() => {
        if (location.state && location.state.cartItems) {
            // Priority 1: Data passed from Carrito checkout button
            setCartData({
                items: location.state.cartItems,
                currentCurrency: location.state.currentCurrency || 'USD',
                subtotal: location.state.subtotal || 0,
                tax: location.state.tax || 0,
                total: location.state.total || 0
            });
        } else {
            // Priority 2: Fallback to context if page is refreshed
            const total = getCartTotal();
            setCartData({
                items: contextCartItems,
                currentCurrency: 'USD', // Default text if we don't know
                subtotal: total,
                tax: total * 0.08,
                total: total * 1.08
            });
        }
    }, [location.state, contextCartItems, getCartTotal]);

    // Verify session and load user data
    useEffect(() => {
        const checkUserSession = async () => {
            const token = localStorage.getItem('novax-auth-token');

            if (!token) {
                setIsUserLoggedIn(false);
                setUserName('Invitado');
                setUserPhoto(null);
                return;
            }

            try {
                const response = await fetch('http://localhost:8001/api/login/verify-session', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });

                const result = await response.json();

                if (result.valid) {
                    setIsUserLoggedIn(true);
                    setUserName(result.data.nombre_completo || 'Invitado');

                    // Load profile photo from personal-info API
                    const photoResponse = await fetch('http://localhost:8001/api/personal-info', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });

                    if (photoResponse.ok) {
                        const photoResult = await photoResponse.json();
                        if (photoResult.success && photoResult.data.foto_perfil) {
                            setUserPhoto(photoResult.data.foto_perfil);
                        }
                    }
                } else {
                    setIsUserLoggedIn(false);
                    localStorage.removeItem('novax-auth-token');
                    localStorage.removeItem('novax-user-data');
                }
            } catch (error) {
                console.error('Error verifying session:', error);
                setIsUserLoggedIn(false);
            }
        };

        checkUserSession();
    }, []);

    // Format utility functions matching Carrito.jsx
    const exchangeRates = {
        'USD': 1,
        'EUR': 0.92,
        'COP': 3950,
        'MXN': 17.05
    };

    const convertPrice = (usdPrice) => {
        if (!usdPrice && usdPrice !== 0) return '$0.00';

        let numericPrice = usdPrice;
        if (typeof usdPrice === 'string') {
            numericPrice = parseFloat(usdPrice.replace(/[^0-9.-]+/g, ""));
        }

        const rate = exchangeRates[cartData.currentCurrency] || 1;
        const converted = numericPrice * rate;

        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: cartData.currentCurrency,
            minimumFractionDigits: cartData.currentCurrency === 'COP' ? 0 : 2
        }).format(converted);
    };

    const toggleUserMenu = () => {
        setShowUserMenu(!showUserMenu);
    };

    const handleLogout = () => {
        localStorage.removeItem('novax-auth-token');
        localStorage.removeItem('novax-user-data');
        localStorage.removeItem('novax-user-name');
        localStorage.removeItem('novax-profile-photo');
        setIsUserLoggedIn(false);
        setUserName('Invitado');
        setUserPhoto(null);
        navigate('/login');
    };

    const handleMenuNavigate = (path) => {
        setShowUserMenu(false);
        setTimeout(() => navigate(path), 0);
    };

    const handleProceed = () => {
        // Simple validation or simulated processing
        setShowSuccessModal(true);
    };

    return (
        <div className="pago-container" key={currentLanguage}>
            {/* Unified Global Navigation */}
            <nav className="store-top-nav" style={{ position: 'relative', width: '100vw', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#0d101d', zIndex: 50, borderBottom: '1px solid rgba(255, 255, 255, 0.05)', marginBottom: '20px' }}>
                <div className="nav-content-unified">
                    {/* Logo Section */}
                    <div className="nav-logo" onClick={() => navigate('/principal')}>
                        <div className="logo-icon-small">
                            <img src={novaxLogo} alt="OrionIA Logo" className="nav-logo-image" />
                        </div>
                        <span className="logo-text">OrionIA</span>
                    </div>

                    {/* Navigation Links */}
                    <div className="nav-links">
                    </div>

                    {/* Actions / User Menu / Language Selector */}
                    <div className="nav-actions">
                        <div className="language-selector-container-nav">
                            <LanguageSelector fixed={false} />
                        </div>
                        {isUserLoggedIn && (
                            <div className="user-profile-nav-store">
                                <button onClick={toggleUserMenu} className="user-avatar-btn-store">
                                    <img
                                        src={userPhoto || 'https://via.placeholder.com/40'}
                                        alt="User"
                                        className="user-avatar-store"
                                    />
                                </button>
                                {showUserMenu && (
                                    <div className="user-menu-dropdown-store">
                                        <div className="user-menu-header-store">
                                            <img
                                                src={userPhoto || 'https://via.placeholder.com/40'}
                                                alt="User"
                                                className="user-avatar-menu-store"
                                            />
                                            <div className="user-info-menu-store">
                                                <span className="user-name-menu-store">{userName}</span>
                                                <span className="user-role-menu-store">{t('orioniaMember') || 'Miembro OrionIA'}</span>
                                            </div>
                                        </div>

                                        <div className="user-menu-list-store">
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/principal')}>
                                                <span className="menu-icon-mini">🚀</span>
                                                <span className="menu-label-mini">{t('principal')}</span>
                                            </button>
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/profile')}>
                                                <span className="menu-icon-mini">👤</span>
                                                <span className="menu-label-mini">{t('myAccount')}</span>
                                            </button>
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/splash')}>
                                                <span className="menu-icon-mini">🏠</span>
                                                <span className="menu-label-mini">{t('platformNovax') || 'Plataforma OrionIA'}</span>
                                            </button>
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/ServicioCliente')}>
                                                <span className="menu-icon-mini">🎧</span>
                                                <span className="menu-label-mini">{t('customerService')}</span>
                                            </button>
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/correo')}>
                                                <span className="menu-icon-mini">📧</span>
                                                <span className="menu-label-mini">{t('email')}</span>
                                            </button>
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/store')}>
                                                <span className="menu-icon-mini">🛒</span>
                                                <span className="menu-label-mini">{t('tiendaOrionIA') || 'Tienda OrionIA'}</span>
                                                <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
                                                    {getFavoritesCount() > 0 && <span className="mini-badge favorites">{getFavoritesCount()} 💗</span>}
                                                    {getCartCount() > 0 && <span className="mini-badge">{getCartCount()}</span>}
                                                </div>
                                            </button>
                                        </div>

                                        <button onClick={handleLogout} className="user-menu-logout-store">
                                            <span className="logout-icon-mini">🚪</span> {t('logout') || 'Cerrar Sesión'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            <div className="pago-content">
                {/* Order Summary */}
                <section className="order-summary">
                    <div className="section-header">
                        <h2>{t('orderSummary') || 'Order Summary'}</h2>
                        <span className="order-id">{t('orderId') || 'ID'}: #NVX-9921</span>
                    </div>
                    <div className="summary-card">
                        {cartData.items.length > 0 ? (
                            cartData.items.map(item => (
                                <div className="summary-row" key={item.id} style={{ marginBottom: '15px' }}>
                                    <div className="product-info">
                                        <div className="product-icon">
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                                                <polyline points="2 17 12 22 22 17"></polyline>
                                                <polyline points="2 12 12 17 22 12"></polyline>
                                            </svg>
                                        </div>
                                        <div>
                                            <h3>{item.name}</h3>
                                            <p>{t('qty') || 'Qty'}: {item.quantity || 1}</p>
                                        </div>
                                    </div>
                                    <div className="price">{convertPrice(item.price * (item.quantity || 1))}</div>
                                </div>
                            ))
                        ) : (
                            <div className="summary-row">
                                <p>Tu carrito está vácio</p>
                            </div>
                        )}
                        <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '15px 0' }} />
                        <div className="summary-row minor">
                            <span>{t('subtotal') || 'Subtotal'}</span>
                            <span>{convertPrice(cartData.subtotal)}</span>
                        </div>
                        <div className="summary-row minor">
                            <span>{t('taxEstimate') || 'Tax Estimate'}</span>
                            <span>{convertPrice(cartData.tax)}</span>
                        </div>
                        <div className="summary-row total" style={{ marginTop: '10px' }}>
                            <span>{t('totalAmount') || 'Total Amount'}</span>
                            <span className="total-price">{convertPrice(cartData.total)}</span>
                        </div>
                    </div>
                </section>

                {/* Payment Method */}
                <section className="payment-method">
                    <h2 className="section-title">{t('paymentMethodCaps') || 'PAYMENT METHOD'}</h2>
                    <div className="tabs-container">
                        <button
                            className={`tab-btn ${activeTab === 'CARD' ? 'active' : ''}`}
                            onClick={() => setActiveTab('CARD')}
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                                <line x1="1" y1="10" x2="23" y2="10"></line>
                            </svg>
                            <span>{t('paymentTabCard') || 'CARD'}</span>
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'WALLET' ? 'active' : ''}`}
                            onClick={() => setActiveTab('WALLET')}
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4"></path>
                                <path d="M4 6v12c0 1.1.9 2 2 2h14v-4"></path>
                                <path d="M18 12a2 2 0 0 0-2 2c0 1.1.9 2 2 2h4v-4h-4z"></path>
                            </svg>
                            <span>{t('paymentTabWallet') || 'WALLET'}</span>
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'CRYPTO' ? 'active' : ''}`}
                            onClick={() => setActiveTab('CRYPTO')}
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2v20"></path>
                                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                            </svg>
                            <span>{t('paymentTabCrypto') || 'CRYPTO'}</span>
                        </button>
                    </div>
                </section>

                {/* Form Container */}
                {activeTab === 'CARD' && (
                    <section className="form-container">
                        <div className="input-group">
                            <label>{t('cardholderNameCaps') || 'CARDHOLDER NAME'}</label>
                            <input type="text" defaultValue="ALEX RIVERA" />
                        </div>

                        <div className="input-group">
                            <label>{t('cardNumberCaps') || 'CARD NUMBER'}</label>
                            <div className="input-with-icon">
                                <input type="text" defaultValue="0000 0000 0000 0000" />
                                <div className="card-icons">
                                    <div className="circle red"></div>
                                    <div className="circle orange"></div>
                                </div>
                            </div>
                        </div>

                        <div className="row-group">
                            <div className="input-group">
                                <label>{t('expiryDateCaps') || 'EXPIRY DATE'}</label>
                                <input type="text" placeholder={t('mmYyPlaceholder') || "MM/YY"} />
                            </div>
                            <div className="input-group">
                                <label>{t('cvv') || 'CVV'}</label>
                                <div className="input-with-icon">
                                    <input type="password" placeholder="***" />
                                    <svg className="help-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10"></circle>
                                        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                                        <line x1="12" y1="17" x2="12.01" y2="17"></line>
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <label className="checkbox-group">
                            <div className={`checkbox ${saveCard ? 'checked' : ''}`}>
                                {saveCard && (
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="20 6 9 17 4 12"></polyline>
                                    </svg>
                                )}
                            </div>
                            <input
                                type="checkbox"
                                checked={saveCard}
                                onChange={() => setSaveCard(!saveCard)}
                                hidden
                            />
                            <span>{t('saveCard') || 'Save this card for future purchases'}</span>
                        </label>
                    </section>
                )}

                {/* Action Section */}
                <section className="action-section">
                    <button className="submit-btn" onClick={handleProceed}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                        {t('completeSecurePayment') || 'Complete Secure Payment'}
                    </button>
                    <div className="security-badge">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                        </svg>
                        {t('encryptedProcessing') || 'AES-256 ENCRYPTED PROCESSING'}
                    </div>
                </section>
            </div>

            {/* Success Modal */}
            {showSuccessModal && (
                <div className="payment-success-overlay">
                    <div className="payment-success-modal">
                        <div className="success-icon-container">
                            <div className="success-icon-ring"></div>
                            <svg className="success-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                        </div>
                        <h2>{t('paymentConfirmed') || '¡Pago Exitoso!'}</h2>
                        <p>{t('paymentSuccessDesc') || 'Su transacción ha sido procesada con éxito. Ya puede acceder a sus recursos técnicos.'}</p>

                        <div className="modal-actions">
                            <button className="infra-link-btn" onClick={() => navigate('/infrastructure')}>
                                <span className="btn-icon">⚙️</span>
                                {t('goToInfra') || 'Ir a Infraestructura y Operación TI'}
                            </button>
                            <button className="close-success-btn" onClick={() => setShowSuccessModal(false)}>
                                {t('close') || 'Cerrar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Pago;
