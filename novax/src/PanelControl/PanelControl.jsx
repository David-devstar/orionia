import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import LanguageSelector from '../components/LanguageSelector';
import novaxLogo from '../assets/OrionIA.jpeg';
import resourceImage1 from '../assets/control_resource_1.png';
import resourceImage2 from '../assets/control_resource_2.png';
import resourceImage3 from '../assets/control_resource_3.png';
import resourceImage4 from '../assets/control_resource_4.png';
import resourceImage5 from '../assets/control_resource_5.png';
import resourceImage6 from '../assets/control_resource_6.png';
import './PanelControl.css';

const PanelControl = () => {
    const { t, currentLanguage } = useLanguage();
    const { getCartCount, getFavoritesCount } = useCart();
    const location = useLocation();
    const navigate = useNavigate();
    const [userData, setUserData] = useState({ fullName: 'Alex' });
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
    const [userName, setUserName] = useState('');
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [activeTab, setActiveTab] = useState('home');
    const [currency, setCurrency] = useState('USD');
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedServiceName, setSelectedServiceName] = useState('');
    const [viewMode, setViewMode] = useState('services');
    const [cardStates, setCardStates] = useState({
        card1: { terms: false, privacy: false, contract: false, plan: 'basic', cycle: 'monthly' },
        card2: { terms: false, privacy: false, contract: false, plan: 'basic', cycle: 'monthly' },
        card3: { terms: false, privacy: false, contract: false, plan: 'basic', cycle: 'monthly' },
        card4: { terms: false, privacy: false, contract: false, plan: 'basic', cycle: 'monthly' },
        card5: { terms: false, privacy: false, contract: false, plan: 'basic', cycle: 'monthly' },
        card6: { terms: false, privacy: false, contract: false, plan: 'basic', cycle: 'monthly' }
    });
    const initialLoadDone = useRef(false);

    // Verify session and load user data
    useEffect(() => {
        const checkUserSession = async () => {
            const token = localStorage.getItem('novax-auth-token');

            if (!token) {
                setIsUserLoggedIn(false);
                setUserName('');
                setProfilePhoto(null);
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
                    setUserName(result.data.nombre_completo);
                    setUserData({
                        fullName: result.data.nombre_completo?.split(' ')[0] || 'Alex'
                    });

                    // Load profile photo from personal-info API
                    const photoResponse = await fetch('http://localhost:8001/api/personal-info', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });

                    if (photoResponse.ok) {
                        const photoResult = await photoResponse.json();
                        if (photoResult.success && photoResult.data.foto_perfil) {
                            setProfilePhoto(photoResult.data.foto_perfil);
                        }
                    }

                    // Load card settings from user-panel-settings API
                    const settingsResponse = await fetch('http://localhost:8001/api/user-panel-settings', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });

                    if (settingsResponse.ok) {
                        const settingsResult = await settingsResponse.json();
                        if (settingsResult.success && settingsResult.card_states && Object.keys(settingsResult.card_states).length > 0) {
                            // Merge with defaults to handle new fields like 'contract'
                            setCardStates(prev => {
                                const merged = { ...prev };
                                Object.keys(settingsResult.card_states).forEach(cardId => {
                                    if (merged[cardId]) {
                                        merged[cardId] = {
                                            ...merged[cardId],
                                            ...settingsResult.card_states[cardId]
                                        };
                                    }
                                });
                                return merged;
                            });
                        }
                    }
                    initialLoadDone.current = true;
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

    // Reload photo on focus
    useEffect(() => {
        const reloadUserPhoto = async () => {
            const token = localStorage.getItem('novax-auth-token');
            if (!token) return;

            try {
                const res = await fetch('http://localhost:8001/api/personal-info', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const result = await res.json();
                if (result.success && result.data.foto_perfil) {
                    setProfilePhoto(result.data.foto_perfil);
                }
            } catch (err) {
                console.error('Error reloading photo:', err);
            }
        };

        window.addEventListener('focus', reloadUserPhoto);
        return () => window.removeEventListener('focus', reloadUserPhoto);
    }, []);

    // Save settings when cardStates change
    useEffect(() => {
        if (!initialLoadDone.current || !isUserLoggedIn) return;

        const saveSettings = async () => {
            const token = localStorage.getItem('novax-auth-token');
            if (!token) return;

            try {
                await fetch('http://localhost:8001/api/user-panel-settings/save', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ card_states: cardStates })
                });
            } catch (err) {
                console.error('Error saving settings:', err);
            }
        };

        const timeoutId = setTimeout(saveSettings, 500); // Debounce save
        return () => clearTimeout(timeoutId);
    }, [cardStates, isUserLoggedIn]);

    const handleLogout = () => {
        localStorage.removeItem('novax-user-data');
        localStorage.removeItem('novax-auth-token');
        setIsUserLoggedIn(false);
        setProfilePhoto(null);
        setUserName('');
        setShowUserMenu(false);
        navigate('/login');
    };

    const handleMenuNavigate = (path) => {
        setShowUserMenu(false);
        setTimeout(() => navigate(path), 0);
    };

    const toggleUserMenu = () => setShowUserMenu(!showUserMenu);

    const handleTabClick = (tabName) => {
        navigate('/principal', { state: { activeTab: tabName } });
    };

    const handleCheckboxToggle = (cardId, type, e) => {
        if (e) e.stopPropagation();
        setCardStates(prev => ({
            ...prev,
            [cardId]: {
                ...prev[cardId],
                [type]: !prev[cardId][type]
            }
        }));
    };

    const handlePlanChange = (cardId, plan, e) => {
        if (e) e.stopPropagation();
        setCardStates(prev => ({
            ...prev,
            [cardId]: {
                ...prev[cardId],
                plan: plan
            }
        }));
    };

    const handleCycleChange = (cardId, cycle, e) => {
        if (e) e.stopPropagation();
        setCardStates(prev => ({
            ...prev,
            [cardId]: {
                ...prev[cardId],
                cycle: cycle
            }
        }));
    };

    const handlePayServiceClick = (serviceName, e) => {
        if (e) e.stopPropagation();
        setSelectedServiceName(serviceName);
        setShowPaymentModal(true);
    };

    const handleConfirmPayment = () => {
        setShowPaymentModal(false);
        navigate('/pago');
    };

    const pricingData = {
        card1: { monthly: 150, quarterly: 405, yearly: 1440 },
        card2: { monthly: 120, quarterly: 324, yearly: 1152 },
        card3: { monthly: 180, quarterly: 486, yearly: 1728 },
        card4: { monthly: 200, quarterly: 540, yearly: 1920 },
        card5: { monthly: 250, quarterly: 675, yearly: 2400 },
        card6: { monthly: 100, quarterly: 270, yearly: 960 }
    };

    const getDisplayPrice = (cardId) => {
        const cycle = cardStates[cardId].cycle;
        const basePrice = pricingData[cardId][cycle];

        const rates = {
            USD: 1,
            COP: 4000,
            EUR: 0.92,
            GBP: 0.79
        };

        const locales = {
            USD: 'en-US',
            COP: 'es-CO',
            EUR: 'de-DE',
            GBP: 'en-GB'
        };

        const convertedPrice = basePrice * rates[currency];

        return new Intl.NumberFormat(locales[currency], {
            style: 'currency',
            currency: currency === 'GBP' ? 'GBP' : currency
        }).format(convertedPrice);
    };

    // Close menu on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showUserMenu && !event.target.closest('.user-profile-nav')) {
                setShowUserMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showUserMenu]);

    const servicesData = [
        { id: 'card1', category: t('resource1Category'), title: t('resource1Title'), image: resourceImage1, exploreKey: 'exploreServicesBtn' },
        { id: 'card2', category: t('resource2Category'), title: t('resource2Title'), image: resourceImage2, exploreKey: 'exploreServicesBtn' },
        { id: 'card3', category: t('resource3Category'), title: t('resource3Title'), image: resourceImage3, exploreKey: 'exploreServicesBtn' },
        { id: 'card4', category: t('resource4Category'), title: t('resource4Title'), image: resourceImage4, exploreKey: 'exploreServicesBtn' },
        { id: 'card5', category: t('resource5Category'), title: t('resource5Title'), image: resourceImage5, exploreKey: 'exploreServicesBtn' },
        { id: 'card6', category: t('resource6Category'), title: t('resource6Title'), image: resourceImage6, exploreKey: 'exploreServicesBtn' }
    ];

    const productsData = [
        { id: 'card1', category: t('product1Category'), title: t('product1Title'), image: resourceImage1, exploreKey: 'tiendaOrionIA', desc: t('product1Desc') },
        { id: 'card2', category: t('product2Category'), title: t('product2Title'), image: resourceImage2, exploreKey: 'tiendaOrionIA', desc: t('product2Desc') },
        { id: 'card3', category: t('product3Category'), title: t('product3Title'), image: resourceImage3, exploreKey: 'tiendaOrionIA', desc: t('product3Desc') },
        { id: 'card4', category: t('product4Category'), title: t('product4Title'), image: resourceImage4, exploreKey: 'tiendaOrionIA', desc: t('product4Desc') },
        { id: 'card5', category: t('product5Category'), title: t('product5Title'), image: resourceImage5, exploreKey: 'tiendaOrionIA', desc: t('product5Desc') },
        { id: 'card6', category: t('product6Category'), title: t('product6Title'), image: resourceImage6, exploreKey: 'tiendaOrionIA', desc: t('product6Desc') }
    ];

    const currentData = viewMode === 'services' ? servicesData : productsData;

    return (
        <div className="panel-control-container">
            {/* Header / Menu Section */}
            <header className="principal-header">
                <div className="header-left" onClick={() => navigate('/principal')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img src={novaxLogo} alt="Novax Logo" className="novax-logo" />
                    <span className="logo-text-control" style={{ fontSize: '1.5rem', fontWeight: '700', color: 'white', letterSpacing: '0.5px' }}>ORIONIA</span>
                </div>


                <nav className="principal-nav invisible">
                    {/* Navigation tabs removed by user request */}
                </nav>


                <div className="header-right">
                    <div className="currency-selector-container">
                        <select
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value)}
                            className="currency-selector"
                        >
                            <option value="COP">COP ES</option>
                            <option value="USD">USD EN</option>
                            <option value="EUR">EUR EU</option>
                            <option value="GBP">GBP UK</option>
                        </select>
                    </div>
                    <LanguageSelector />
                    {isUserLoggedIn ? (
                        <div className="user-profile-nav">
                            <button onClick={toggleUserMenu} className="user-avatar-btn">
                                <img
                                    src={profilePhoto || 'https://via.placeholder.com/40'}
                                    alt="User"
                                    className="user-avatar"
                                />
                            </button>
                            {showUserMenu && (
                                <div className="user-menu">
                                    <div className="user-menu-header">
                                        <img
                                            src={profilePhoto || 'https://via.placeholder.com/40'}
                                            alt="User"
                                            className="user-avatar-menu"
                                        />
                                        <span className="user-name-menu">{userName}</span>
                                    </div>
                                    <button onClick={() => handleMenuNavigate('/profile')} className="user-menu-item">
                                        <span className="menu-icon">👤</span> {t('profile')}
                                    </button>
                                    <button onClick={() => handleMenuNavigate('/principal')} className="user-menu-item">
                                        <span className="menu-icon">🌐</span> {t('principal')}
                                    </button>
                                    <button onClick={() => handleMenuNavigate('/ServicioCliente')} className="user-menu-item">
                                        <span className="menu-icon">🎧</span> {t('customerService')}
                                    </button>
                                    <button onClick={() => handleMenuNavigate('/correo')} className="user-menu-item">
                                        <span className="menu-icon">📧</span> {t('email')}
                                    </button>
                                    <button onClick={() => handleMenuNavigate('/store')} className="user-menu-item">
                                        <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '0.5rem' }}>
                                            <span className="menu-icon">🛒</span> {t('tiendaOrionIA')}
                                            <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
                                                {isUserLoggedIn && getFavoritesCount() > 0 && (
                                                    <span className="notification-badge-principal favorites" style={{ position: 'static' }}>{getFavoritesCount()} ❤️</span>
                                                )}
                                                {isUserLoggedIn && getCartCount() > 0 && (
                                                    <span className="notification-badge-principal" style={{ position: 'static' }}>{getCartCount()}</span>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                    <button onClick={handleLogout} className="user-menu-item logout">
                                        <span className="menu-icon">🚪</span> {t('logout')}
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button className="login-btn" onClick={() => navigate('/login')}>
                            {t('login')}
                        </button>
                    )}
                </div>
            </header>

            <div className="control-main-wrapper">
                {/* Hero Section */}
                <section className="control-hero-section">
                    <div className="hero-cyber-grid"></div>
                    <div className="control-hero-content">
                        <div className="control-hero-badge">
                            <span className="hero-star-icon">✦</span>
                            {t('controlHeroBadge')}
                        </div>
                        <h1 className="control-hero-main-title">
                            {t('controlHeroTitle1')} <br />
                            <span className="hero-highlight-text">{t('controlHeroTitle2')}</span>
                        </h1>
                        <p className="control-hero-subtitle">
                            {t('controlHeroSubtitle')}
                        </p>
                        <div className="control-hero-tabs">
                            <button
                                className={`hero-tab ${viewMode === 'services' ? 'active' : ''}`}
                                onClick={() => setViewMode('services')}
                            >
                                <span className="tab-icon">🛠️</span>
                                {t('controlHeroBtnExplore')}
                            </button>
                            <button
                                className={`hero-tab ${viewMode === 'products' ? 'active' : ''}`}
                                onClick={() => setViewMode('products')}
                            >
                                <span className="tab-icon">📦</span>
                                {t('controlHeroBtnProducts')}
                            </button>
                        </div>
                    </div>
                </section>

                <main className="control-main">
                    <section className="resource-header">
                        <h1>{viewMode === 'services' ? t('findMgResources') : t('findMgProducts')}</h1>
                        <p>{viewMode === 'services' ? t('discoverMgResources') : t('discoverMgProducts')}</p>
                    </section>

                    <div className="resource-grid">
                        {currentData.map((item) => (
                            <div key={item.id} className="resource-card">
                                <div className="resource-card-image">
                                    <img src={item.image} alt={item.title} />
                                    <button className="explore-btn">{t(item.exploreKey)}</button>
                                </div>
                                <div className="resource-card-content">
                                    <div className="resource-card-header-row">
                                        <div className="resource-card-title-group">
                                            <span className="resource-card-category">{item.category}</span>
                                            <h2 className="resource-card-title">{item.title}</h2>
                                        </div>
                                        <div className="billing-cycle-container">
                                            <select
                                                value={cardStates[item.id].cycle}
                                                onChange={(e) => handleCycleChange(item.id, e.target.value, e)}
                                                className="billing-cycle-dropdown"
                                            >
                                                <option value="monthly">{t('monthly')}</option>
                                                <option value="quarterly">{t('quarterly')}</option>
                                                <option value="yearly">{t('yearly')}</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="dynamic-price-tag">
                                        <span className="price-tag-value">{getDisplayPrice(item.id)}</span>
                                    </div>

                                    <div className="card-plans-tabs">
                                        <button
                                            className={`plan-tab ${cardStates[item.id].plan === 'basic' ? 'active' : ''}`}
                                            onClick={(e) => handlePlanChange(item.id, 'basic', e)}
                                        >
                                            {t('planBasic')}
                                        </button>
                                        <button
                                            className={`plan-tab ${cardStates[item.id].plan === 'expert' ? 'active' : ''}`}
                                            onClick={(e) => handlePlanChange(item.id, 'expert', e)}
                                        >
                                            {t('planExpert')}
                                        </button>
                                    </div>

                                    <div className="plan-benefits-list">
                                        {cardStates[item.id].plan === 'basic' ? (
                                            <div className="benefit-item">
                                                <span className="benefit-check">✓</span>
                                                <span>{t('benefitBasic1')}</span>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="benefit-item">
                                                    <span className="benefit-check">✓</span>
                                                    <span>{t('benefitExpert1')}</span>
                                                </div>
                                                <div className="benefit-item">
                                                    <span className="benefit-check">✓</span>
                                                    <span>{t('benefitExpert2')}</span>
                                                </div>
                                                <div className="benefit-item">
                                                    <span className="benefit-check">✓</span>
                                                    <span>{t('benefitExpert3')}</span>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <div className="card-checks-wrapper">
                                        <div className="resource-terms-container" onClick={(e) => handleCheckboxToggle(item.id, 'terms', e)}>
                                            <div className={`terms-checkbox ${cardStates[item.id].terms ? 'checked' : ''}`}>
                                                {cardStates[item.id].terms && <span className="checkmark">✓</span>}
                                            </div>
                                            <span className="terms-text">{t('acceptTermsControl')}</span>
                                        </div>
                                        <div className="resource-terms-container" onClick={(e) => handleCheckboxToggle(item.id, 'privacy', e)}>
                                            <div className={`terms-checkbox ${cardStates[item.id].privacy ? 'checked' : ''}`}>
                                                {cardStates[item.id].privacy && <span className="checkmark">✓</span>}
                                            </div>
                                            <span className="terms-text">{t('acceptPrivacyControl')}</span>
                                        </div>
                                        <div className="resource-terms-container" onClick={(e) => handleCheckboxToggle(item.id, 'contract', e)}>
                                            <div className={`terms-checkbox ${cardStates[item.id].contract ? 'checked' : ''}`}>
                                                {cardStates[item.id].contract && <span className="checkmark">✓</span>}
                                            </div>
                                            <span className="terms-text">
                                                {viewMode === 'services' ? t('acceptContractControl') : t('acceptContractProductControl')}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        className="pay-service-btn"
                                        onClick={(e) => handlePayServiceClick(item.title, e)}
                                    >
                                        {viewMode === 'services' ? t('payService') : t('downloadProduct')}
                                    </button>

                                    <div className="restricted-access-indicator">
                                        <span className="lock-icon">🔒</span>
                                        <span>{t('restrictedAccess')}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* New Stats & CTA Section */}
                    <section className="control-stats-cta-section">
                        <div className="stats-row">
                            <div className="stat-item">
                                <div className="stat-icon-box blue">
                                    <span className="stat-icon">👥</span>
                                </div>
                                <div className="stat-info">
                                    <h3 className="stat-number">{t('stats500')}</h3>
                                    <p className="stat-label">{t('stats500Title')}</p>
                                </div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-icon-box purple">
                                    <span className="stat-icon">🏅</span>
                                </div>
                                <div className="stat-info">
                                    <h3 className="stat-number">{t('stats98')}</h3>
                                    <p className="stat-label">{t('stats98Title')}</p>
                                </div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-icon-box green">
                                    <span className="stat-icon">📈</span>
                                </div>
                                <div className="stat-info">
                                    <h3 className="stat-number">{t('stats45')}</h3>
                                    <p className="stat-label">{t('stats45Title')}</p>
                                </div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-icon-box orange">
                                    <span className="stat-icon">🕒</span>
                                </div>
                                <div className="stat-info">
                                    <h3 className="stat-number">{t('stats247')}</h3>
                                    <p className="stat-label">{t('stats247Title')}</p>
                                </div>
                            </div>
                        </div>

                        <div className="cta-gradient-box">
                            <div className="cta-content">
                                <h2 className="cta-main-title">{t('ctaTitle')}</h2>
                                <p className="cta-description">{t('ctaSubtitle')}</p>
                                <button className="cta-primary-btn">{t('ctaBtn')}</button>
                            </div>
                        </div>
                    </section>

                </main>

                {/* New Professional Footer */}
                <footer className="control-footer">
                    <div className="footer-top">
                        <div className="footer-brand-col">
                            <div className="footer-logo-row">
                                <div className="footer-logo-p">
                                    <img src={novaxLogo} alt="OrionIA" className="footer-mini-logo" />
                                </div>
                                <span className="footer-brand-name">Orion<span className="brand-accent">IA</span></span>
                            </div>
                            <p className="footer-brand-desc">{t('footerDesc')}</p>
                            <div className="footer-contact-info">
                                <div className="contact-item">
                                    <span className="contact-icon">✉</span>
                                    <span>{t('footerEmail')}</span>
                                </div>
                                <div className="contact-item">
                                    <span className="contact-icon">📞</span>
                                    <span>{t('footerPhone')}</span>
                                </div>
                                <div className="contact-item">
                                    <span className="contact-icon">📍</span>
                                    <span>{t('footerAddress')}</span>
                                </div>
                            </div>
                        </div>

                        <div className="footer-links-grid">
                            <div className="footer-links-col">
                                <h4>{t('footerCol1')}</h4>
                                <ul>
                                    <li>{t('footerServ1')}</li>
                                    <li>{t('footerServ2')}</li>
                                    <li>{t('footerServ3')}</li>
                                    <li>{t('footerServ4')}</li>
                                    <li>{t('footerServ5')}</li>
                                    <li>{t('footerServ6')}</li>
                                </ul>
                            </div>
                            <div className="footer-links-col">
                                <h4>{t('footerCol2')}</h4>
                                <ul>
                                    <li>{t('footerEmp1')}</li>
                                    <li>{t('footerEmp2')}</li>
                                    <li>{t('footerEmp3')}</li>
                                    <li>{t('footerEmp4')}</li>
                                    <li>{t('footerEmp5')}</li>
                                    <li>{t('footerEmp6')}</li>
                                </ul>
                            </div>
                            <div className="footer-links-col">
                                <h4>{t('footerCol3')}</h4>
                                <ul>
                                    <li>{t('footerRec1')}</li>
                                    <li>{t('footerRec2')}</li>
                                    <li>{t('footerRec3')}</li>
                                    <li>{t('footerRec4')}</li>
                                    <li>{t('footerRec5')}</li>
                                    <li>{t('footerRec6')}</li>
                                </ul>
                            </div>
                            <div className="footer-links-col">
                                <h4>{t('footerCol4')}</h4>
                                <ul>
                                    <li>{t('footerLeg1')}</li>
                                    <li>{t('footerLeg2')}</li>
                                    <li>{t('footerLeg3')}</li>
                                    <li>{t('footerLeg4')}</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="footer-bottom">
                        <p className="copyright-text">{t('footerCopyright')}</p>
                        <div className="social-links">
                            <div className="social-icon-btn"><span className="soc-icon">in</span></div>
                            <div className="social-icon-btn"><span className="soc-icon">𝕏</span></div>
                            <div className="social-icon-btn"><span className="soc-icon">🐱</span></div>
                        </div>
                    </div>
                </footer>
            </div>

            {/* Payment Confirmation Modal */}
            {showPaymentModal && (
                <div className="payment-modal-overlay" onClick={() => setShowPaymentModal(false)}>
                    <div className="payment-modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="payment-modal-header">
                            <span className="modal-icon">⭐</span>
                            <h3>{selectedServiceName}</h3>
                        </div>
                        <p className="payment-modal-message">
                            {viewMode === 'services' ? t('paymentConfirmationMsg') : t('paymentProductConfirmationMsg')}
                        </p>
                        <div className="payment-modal-actions">
                            <button className="modal-btn cancel" onClick={() => setShowPaymentModal(false)}>
                                {t('cancelBtn')}
                            </button>
                            <button className="modal-btn confirm" onClick={handleConfirmPayment}>
                                {viewMode === 'services' ? t('payNowBtn') : t('payNowToDownloadBtn')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PanelControl;
