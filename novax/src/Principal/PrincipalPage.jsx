import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { useLocation, useNavigate } from 'react-router-dom';
import LanguageSelector from '../components/LanguageSelector';
import CurrencySelector from '../components/CurrencySelector';
import novaxLogo from '../assets/OrionIA.jpeg';
import founderPhoto from '../assets/Foto.jpg';
import './Principal.css';

const Principal = () => {
    const { t, currentLanguage } = useLanguage();
    const { getCartCount, getFavoritesCount } = useCart();
    const location = useLocation();
    const navigate = useNavigate();
    const [activeFilter, setActiveFilter] = useState('all');
    const [activeTab, setActiveTab] = useState(() => {
        return localStorage.getItem('novax-active-tab') || 'home';
    });
    const [productFilter, setProductFilter] = useState('all');
    const [currentCurrency, setCurrentCurrency] = useState('USD');
    const [userPhoto, setUserPhoto] = useState(null);
    const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
    const [userName, setUserName] = useState('');
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [dynamicCategories, setDynamicCategories] = useState([]);
    const [showCreateMenu, setShowCreateMenu] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [isCreatingCategory, setIsCreatingCategory] = useState(false);
    const [notification, setNotification] = useState({ show: false, message: '' });

    const showNotification = (message) => {
        setNotification({ show: true, message });
        setTimeout(() => setNotification({ show: false, message: '' }), 3000);
    };

    // Verificar si el usuario está registrado y cargar su foto
    useEffect(() => {
        const checkUserSession = async () => {
            const token = localStorage.getItem('novax-auth-token');
            const userData = localStorage.getItem('novax-user-data'); // Legacy check for fail-safe

            console.log('🔍 Verificando sesión con token...');

            if (!token) {
                console.log('❌ No hay token - Limpiando sesión');
                setIsUserLoggedIn(false);
                setUserName('');
                setUserPhoto(null);
                // No navigate away, just show Login tab
                return;
            }

            try {
                // Verificar token con backend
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

                    const userEmail = result.data.email;
                    const fullName = result.data.nombre_completo;
                    setUserName(fullName);

                    // Update local storage data just in case
                    localStorage.setItem('novax-user-data', JSON.stringify(result.data));

                    // Cargar foto desde la base de datos usando autenticación JWT
                    try {
                        const photoResponse = await fetch('http://localhost:8001/api/personal-info', {
                            method: 'GET',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            }
                        });

                        if (photoResponse.ok) {
                            const photoResult = await photoResponse.json();
                            if (photoResult.success && photoResult.data && photoResult.data.foto_perfil) {
                                setUserPhoto(photoResult.data.foto_perfil);
                                console.log('✅ Foto cargada desde la base de datos');
                            } else {
                                setUserPhoto(null);
                                console.log('ℹ️ No hay foto de perfil guardada');
                            }
                        } else {
                            setUserPhoto(null);
                            console.log('ℹ️ No se pudo cargar la foto de perfil');
                        }
                    } catch (error) {
                        console.error('Error al cargar foto:', error);
                        setUserPhoto(null);
                    }
                } else {
                    console.warn('⚠️ Token inválido - Cerrando sesión local');
                    setIsUserLoggedIn(false);
                    setUserName('');
                    setUserPhoto(null);
                    localStorage.removeItem('novax-auth-token');
                    localStorage.removeItem('novax-user-data');
                }

            } catch (error) {
                console.error('Error de conexión al verificar sesión:', error);
                // On error (e.g. backend down), safest to assume logged out
                setIsUserLoggedIn(false);
                setUserName('');
                setUserPhoto(null);
            }
        };

        const fetchCategories = async () => {
            try {
                const response = await fetch('http://localhost:8001/api/categories');
                const result = await response.json();
                if (result.success && Array.isArray(result.data)) {
                    setDynamicCategories([
                        { id: 'all', label: t('all') },
                        ...result.data.map(cat => ({ id: cat.name.toLowerCase(), label: cat.name }))
                    ]);
                }
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };

        // Verificar sesión al cargar
        checkUserSession();
        fetchCategories();

        // Escuchar cambios en localStorage
        const handleStorageChange = (e) => {
            if (e.key === 'novax-auth-token' || e.key === 'novax-user-data') {
                checkUserSession();
            }
        };

        window.addEventListener('storage', handleStorageChange);

        // Verificar periódicamente (cada 30s es suficiente para token check)
        const intervalId = setInterval(checkUserSession, 30000);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            clearInterval(intervalId);
        };
    }, []);

    // Set page title
    useEffect(() => {
        document.title = "OrionIA";
    }, []);

    // Función para recargar la foto de perfil
    const reloadUserPhoto = async () => {
        const token = localStorage.getItem('novax-auth-token');
        if (!token) return;

        try {
            const photoResponse = await fetch('http://localhost:8001/api/personal-info', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (photoResponse.ok) {
                const photoResult = await photoResponse.json();
                if (photoResult.success && photoResult.data && photoResult.data.foto_perfil) {
                    setUserPhoto(photoResult.data.foto_perfil);
                    console.log('✅ Foto actualizada desde la base de datos');
                } else {
                    setUserPhoto(null);
                }
            }
        } catch (error) {
            console.error('Error al recargar foto:', error);
        }
    };

    // Efecto para recargar la foto cuando el usuario regrese a la página
    useEffect(() => {
        const handleFocus = () => {
            if (isUserLoggedIn) {
                reloadUserPhoto();
            }
        };

        // Recargar foto cuando la ventana recibe foco (usuario regresa de otra pestaña/página)
        window.addEventListener('focus', handleFocus);

        return () => {
            window.removeEventListener('focus', handleFocus);
        };
    }, [isUserLoggedIn]);

    // Manejar navegación desde el perfil
    useEffect(() => {
        if (location.state?.activeTab) {
            const requestedTab = location.state.activeTab;
            setActiveTab(requestedTab);
            localStorage.setItem('novax-active-tab', requestedTab);
            console.log('✅ Navegando a pestaña:', requestedTab);

            // Limpiar el estado de la ubicación para que no se re-aplique al refrescar
            navigate(location.pathname, { replace: true, state: { ...location.state, activeTab: undefined } });
        }

        // Si el usuario viene de la página de perfil, recargar la foto
        if (location.state?.fromProfile && isUserLoggedIn) {
            reloadUserPhoto();
            // También limpiar fromProfile para evitar recargas innecesarias
            navigate(location.pathname, { replace: true, state: { ...location.state, fromProfile: undefined } });
        }
    }, [location, isUserLoggedIn, navigate]);

    // Tasas de conversión (base USD)
    const currencyRates = {
        'USD': { rate: 1, symbol: '$' },
        'EUR': { rate: 0.85, symbol: '€' },
        'GBP': { rate: 0.73, symbol: '£' },
        'JPY': { rate: 110, symbol: '¥' },
        'CAD': { rate: 1.25, symbol: 'C$' },
        'AUD': { rate: 1.35, symbol: 'A$' },
        'CHF': { rate: 0.92, symbol: 'CHF' },
        'CNY': { rate: 6.45, symbol: '¥' },
        'COP': { rate: 4200, symbol: '$' }
    };

    const handleTabClick = (tabName) => {
        setActiveTab(tabName);
        localStorage.setItem('novax-active-tab', tabName);
    };

    const handleProductFilter = (filterType) => {
        setProductFilter(filterType);
    };

    const openProductModal = (product) => {
        navigate('/descripcionproducto/' + product.id, { state: { product } });
    };

    const handleCurrencyChange = (currency) => {
        setCurrentCurrency(currency.code);
    };

    const handleLogout = () => {
        // Eliminar TODOS los datos de sesión y fotos
        localStorage.removeItem('novax-user-data');
        localStorage.removeItem('novax-auth-token');

        // Eliminar todas las fotos de perfil (genérica y específicas)
        localStorage.removeItem('novax-profile-photo');

        // Eliminar fotos específicas de usuarios
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('novax-profile-photo-')) {
                localStorage.removeItem(key);
            }
        });

        // Limpiar estados
        setIsUserLoggedIn(false);
        setUserPhoto(null);
        setUserName('');
        setShowUserMenu(false);
        localStorage.setItem('novax-active-tab', 'home');
        setActiveTab('home');

        console.log('✅ Sesión cerrada y datos limpiados');
        navigate('/login');
    };

    const handleMenuNavigate = (path) => {
        setShowUserMenu(false);
        setTimeout(() => navigate(path), 0);
    };

    const toggleUserMenu = () => {
        setShowUserMenu(!showUserMenu);
    };

    // Cerrar menú al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showUserMenu && !event.target.closest('.user-profile-nav')) {
                setShowUserMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showUserMenu]);

    const handleCreateCategory = async (e) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;

        const token = localStorage.getItem('novax-auth-token');
        if (!token) {
            showNotification(t('pleaseLogin') || 'Por favor inicia sesión para crear categorías');
            return;
        }

        setIsCreatingCategory(true);
        try {
            const response = await fetch('http://localhost:8001/api/categories', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: newCategoryName })
            });

            const result = await response.json();
            if (result.success) {
                showNotification(t('categoryCreated') || 'Categoría creada exitosamente');
                setNewCategoryName('');
                setShowCreateMenu(false);

                // Refresh categories
                const catRes = await fetch('http://localhost:8001/api/categories');
                const catData = await catRes.json();
                if (catData.success && Array.isArray(catData.data)) {
                    setDynamicCategories([
                        { id: 'all', label: t('all') },
                        ...catData.data.map(cat => ({ id: cat.name.toLowerCase(), label: cat.name }))
                    ]);
                }
            } else {
                showNotification(result.message || 'Error al crear categoría');
            }
        } catch (error) {
            console.error('Error creating category:', error);
            showNotification('Error de conexión');
        } finally {
            setIsCreatingCategory(false);
        }
    };

    // Función para convertir precios
    const convertPrice = (usdPrice) => {
        const numericPrice = parseFloat(usdPrice.replace('$', ''));
        const convertedPrice = numericPrice * currencyRates[currentCurrency].rate;
        const symbol = currencyRates[currentCurrency].symbol;

        if (currentCurrency === 'JPY' || currentCurrency === 'CNY' || currentCurrency === 'COP') {
            return `${symbol}${Math.round(convertedPrice).toLocaleString()}`;
        } else {
            return `${symbol}${convertedPrice.toFixed(2)}`;
        }
    };

    // Lista de productos con categorías y características detalladas
    const allProducts = [
        {
            id: 1,
            name: t('quantumHeadset'),
            description: t('quantumHeadsetDesc'),
            price: '$299',
            category: 'electronics',
            visual: 'headset',
            features: [
                t('quantumFeature1'),
                t('quantumFeature2'),
                t('quantumFeature3'),
                t('quantumFeature4'),
                t('quantumFeature5')
            ]
        },
        {
            id: 2,
            name: t('novaWatchS5'),
            description: t('novaWatchS5Desc'),
            price: '$199',
            category: 'wearables',
            visual: 'watch',
            features: [
                t('watchFeature1'),
                t('watchFeature2'),
                t('watchFeature3'),
                t('watchFeature4'),
                t('watchFeature5')
            ]
        },
        {
            id: 3,
            name: t('smartHubX'),
            description: t('smartHubXDesc'),
            price: '$149',
            category: 'home',
            visual: 'hub',
            features: [
                t('hubFeature1'),
                t('hubFeature2'),
                t('hubFeature3'),
                t('hubFeature4'),
                t('hubFeature5')
            ]
        },
        {
            id: 4,
            name: t('titaniumCharger'),
            description: t('titaniumChargerDesc'),
            price: '$49',
            category: 'electronics',
            visual: 'charger',
            features: [
                t('chargerFeature1'),
                t('chargerFeature2'),
                t('chargerFeature3'),
                t('chargerFeature4'),
                t('chargerFeature5')
            ]
        },
        {
            id: 5,
            name: t('vrVisionPro'),
            description: t('vrVisionProDesc'),
            price: '$899',
            category: 'electronics',
            visual: 'vr',
            features: [
                t('vrFeature1'),
                t('vrFeature2'),
                t('vrFeature3'),
                t('vrFeature4'),
                t('vrFeature5')
            ]
        },
        {
            id: 6,
            name: t('skyDroneMini'),
            description: t('skyDroneMiniDesc'),
            price: '$349',
            category: 'electronics',
            visual: 'drone',
            features: [
                t('droneFeature1'),
                t('droneFeature2'),
                t('droneFeature3'),
                t('droneFeature4'),
                t('droneFeature5')
            ]
        }
    ];

    const categories = dynamicCategories.length > 0 ? dynamicCategories : [
        { id: 'all', label: t('all') },
        { id: 'electronics', label: t('electronics') },
        { id: 'wearables', label: t('wearables') },
        { id: 'home', label: t('home') }
    ];

    // Filtrar productos según la categoría seleccionada
    const filteredProducts = productFilter === 'all'
        ? allProducts
        : allProducts.filter(product => product.category === productFilter);

    // Función para renderizar el visual de cada producto
    const renderProductVisual = (visualType) => {
        switch (visualType) {
            case 'headset':
                return (
                    <div className="headset-visual">
                        <div className="headset-band"></div>
                        <div className="headset-cup left"></div>
                        <div className="headset-cup right"></div>
                        <div className="headset-wire"></div>
                    </div>
                );
            case 'watch':
                return (
                    <div className="watch-visual">
                        <div className="watch-body">
                            <div className="watch-screen">
                                <div className="watch-display">
                                    <div className="time-display">00</div>
                                </div>
                            </div>
                        </div>
                        <div className="watch-band top"></div>
                        <div className="watch-band bottom"></div>
                    </div>
                );
            case 'hub':
                return (
                    <div className="hub-visual">
                        <div className="hub-cylinder">
                            <div className="hub-top"></div>
                            <div className="hub-body"></div>
                            <div className="hub-base"></div>
                            <div className="hub-light"></div>
                        </div>
                    </div>
                );
            case 'charger':
                return (
                    <div className="charger-visual">
                        <div className="charger-base"></div>
                        <div className="charger-pad">
                            <div className="charging-indicator"></div>
                        </div>
                        <div className="charger-cable"></div>
                    </div>
                );
            case 'vr':
                return (
                    <div className="vr-visual">
                        <div className="vr-headset">
                            <div className="vr-visor"></div>
                            <div className="vr-strap"></div>
                            <div className="vr-sensors">
                                <div className="sensor sensor-1"></div>
                                <div className="sensor sensor-2"></div>
                            </div>
                        </div>
                    </div>
                );
            case 'drone':
                return (
                    <div className="drone-visual">
                        <div className="drone-body">
                            <div className="drone-center"></div>
                            <div className="drone-arm arm-1">
                                <div className="propeller prop-1"></div>
                            </div>
                            <div className="drone-arm arm-2">
                                <div className="propeller prop-2"></div>
                            </div>
                            <div className="drone-arm arm-3">
                                <div className="propeller prop-3"></div>
                            </div>
                            <div className="drone-arm arm-4">
                                <div className="propeller prop-4"></div>
                            </div>
                        </div>
                    </div>
                );
            default:
                return <div className="default-visual">📦</div>;
        }
    };

    const projects = [
        {
            id: 1,
            title: t('neuralInterface'),
            category: 'AI',
            image: '/api/placeholder/400/300',
            description: t('neuralInterfaceDesc'),
            tags: ['AI', 'Neural', 'Interface']
        },
        {
            id: 2,
            title: t('quantumWatch'),
            category: 'Hardware',
            image: '/api/placeholder/400/300',
            description: t('quantumWatchDesc'),
            tags: ['Hardware', 'Quantum', 'Wearable']
        },
        {
            id: 3,
            title: t('vrExperience'),
            category: 'VR',
            image: '/api/placeholder/400/300',
            description: t('vrExperienceDesc'),
            tags: ['VR', 'Gaming', 'Immersive']
        },
        {
            id: 4,
            title: t('smartSpeaker'),
            category: 'IoT',
            image: '/api/placeholder/400/300',
            description: t('smartSpeakerDesc'),
            tags: ['IoT', 'Voice', 'Smart Home']
        }
    ];

    const novaxServices = [
        {
            id: 'tech',
            title: t('technology') || 'Tecnología',
            subtitle: t('techSubtitle') || 'Soluciones tecnológicas avanzadas',
            icon: 'tech',
            tags: ['Cloud Computing', 'DevOps', 'Infraestructura']
        },
        {
            id: 'data',
            title: t('data') || 'Datos',
            subtitle: t('dataSubtitle') || 'Análisis y gestión de datos',
            icon: 'data',
            tags: ['Analytics', 'Big Data', 'Data Science']
        },
        {
            id: 'finance',
            title: t('finance') || 'Finanzas',
            subtitle: t('financeSubtitle') || 'Gestión financiera integral',
            icon: 'finance',
            tags: ['Contabilidad', 'Facturación', 'Pagos']
        },
        {
            id: 'security',
            title: t('security') || 'Seguridad',
            subtitle: t('securitySubtitle') || 'Protección y ciberseguridad',
            icon: 'security',
            tags: ['Ciberseguridad', 'Encriptación']
        },
        {
            id: 'ai',
            title: t('ai') || 'Inteligencia Artificial',
            subtitle: t('aiSubtitle') || 'IA y Machine Learning',
            icon: 'ai',
            tags: ['Machine Learning', 'NLP']
        },
        {
            id: 'business',
            title: t('businessManagement') || 'Gestión Empresarial',
            subtitle: t('businessSubtitle') || 'Herramientas de gestión',
            icon: 'business',
            tags: ['CRM', 'ERP', 'Proyectos']
        }
    ];

    const renderServiceIcon = (iconType) => {
        switch (iconType) {
            case 'tech':
                return (
                    <div className="tech-visual">
                        <div className="laptop-screen">
                            <div className="screen-content">
                                <div className="code-lines"></div>
                            </div>
                        </div>
                        <div className="laptop-base"></div>
                    </div>
                );
            case 'data':
                return (
                    <div className="data-visual">
                        <div className="bar-chart-icon">
                            <div className="bar bar-1"></div>
                            <div className="bar bar-2"></div>
                            <div className="bar bar-3"></div>
                        </div>
                    </div>
                );
            case 'finance':
                return (
                    <div className="finance-visual">
                        <div className="coin-stack">
                            <div className="coin"></div>
                            <div className="coin"></div>
                            <div className="coin"></div>
                        </div>
                    </div>
                );
            case 'security':
                return (
                    <div className="security-visual">
                        <div className="shield-icon">
                            <div className="shield-top"></div>
                            <div className="shield-bottom"></div>
                        </div>
                    </div>
                );
            case 'ai':
                return (
                    <div className="ai-visual">
                        <div className="brain-icon">
                            <div className="brain-hemisphere left"></div>
                            <div className="brain-hemisphere right"></div>
                        </div>
                    </div>
                );
            case 'business':
                return (
                    <div className="business-visual">
                        <div className="briefcase-icon">
                            <div className="briefcase-handle"></div>
                            <div className="briefcase-body"></div>
                        </div>
                    </div>
                );
            default:
                return <div className="default-visual">📦</div>;
        }
    };

    return (
        <div className="principal-container">
            {/* Header */}
            <header className="principal-header">
                <div className="header-left">
                    <img src={novaxLogo} alt="Novax Logo" className="novax-logo" />
                </div>

                <nav className="principal-nav">
                    <button
                        className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
                        onClick={() => handleTabClick('home')}
                    >
                        {t('home')}
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'products' ? 'active' : ''}`}
                        onClick={() => handleTabClick('products')}
                    >
                        {t('products')}
                        {isUserLoggedIn && getCartCount() > 0 && (
                            <span className="notification-badge-principal">{getCartCount()}</span>
                        )}
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'services' ? 'active' : ''}`}
                        onClick={() => handleTabClick('services')}
                    >
                        {t('services')}
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'about' ? 'active' : ''}`}
                        onClick={() => handleTabClick('about')}
                    >
                        {t('aboutUs')}
                    </button>
                </nav>

                <div className="header-right">
                    <LanguageSelector />
                    {isUserLoggedIn ? (
                        <div className="user-profile-nav">
                            <button onClick={toggleUserMenu} className="user-avatar-btn">
                                <img
                                    src={userPhoto || 'https://via.placeholder.com/40'}
                                    alt="User"
                                    className="user-avatar"
                                />
                            </button>
                            {showUserMenu && (
                                <div className="user-menu">
                                    <div className="user-menu-header">
                                        <img
                                            src={userPhoto || 'https://via.placeholder.com/40'}
                                            alt="User"
                                            className="user-avatar-menu"
                                        />
                                        <span className="user-name-menu">{userName}</span>
                                    </div>
                                    <button onClick={() => handleMenuNavigate('/profile')} className="user-menu-item">
                                        <span className="menu-icon">👤</span> {t('profile')}
                                    </button>
                                    <button onClick={() => handleMenuNavigate('/control')} className="user-menu-item">
                                        <span className="menu-icon">🌐</span> {t('platformNovax')}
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

            {/* Contenido de la pestaña activa */}
            {activeTab === 'home' && (
                <div className="home-content">
                    {/* Hero Section */}
                    <section className="home-hero-section">
                        <div className="hero-container">
                            <h1 className="home-hero-title">{t('homeHeroTitle')}</h1>
                            <p className="home-hero-subtitle">{t('homeHeroSubtitle')}</p>
                            <div className="hero-buttons">
                                <button className="hero-btn primary">{t('getStarted')}</button>
                                <button className="hero-btn secondary">{t('learnMore')}</button>
                            </div>
                        </div>
                    </section>

                    {/* Services Overview Section */}
                    <section className="services-overview-section">
                        <div className="services-container">
                            <h2 className="services-title">{t('ourServices')}</h2>
                            <div className="services-grid">
                                {novaxServices.map(service => (
                                    <div key={service.id} className="service-card">
                                        <div className="service-icon">
                                            {renderServiceIcon(service.icon)}
                                        </div>
                                        <h3 className="service-card-title">{service.title}</h3>
                                        <p className="service-card-subtitle">{service.subtitle}</p>
                                        <div className="service-tags">
                                            {service.tags.map(tag => (
                                                <span key={tag} className="service-tag">{tag}</span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Our Process Section */}
                    <section className="our-process-section">
                        <div className="process-container">
                            <h2 className="process-title">{t('ourProcess')}</h2>
                            <div className="process-grid">
                                <div className="process-item">
                                    <div className="process-icon strategy-icon">
                                        <div className="icon-circle">
                                            <span className="icon-symbol">📋</span>
                                        </div>
                                    </div>
                                    <h3 className="process-item-title">{t('strategy')}</h3>
                                    <p className="process-item-desc">{t('strategyDesc')}</p>
                                </div>
                                <div className="process-item">
                                    <div className="process-icon development-icon">
                                        <div className="icon-circle">
                                            <span className="icon-symbol">⚙️</span>
                                        </div>
                                    </div>
                                    <h3 className="process-item-title">{t('development')}</h3>
                                    <p className="process-item-desc">{t('developmentDesc')}</p>
                                </div>
                                <div className="process-item">
                                    <div className="process-icon launch-icon">
                                        <div className="icon-circle">
                                            <span className="icon-symbol">🚀</span>
                                        </div>
                                    </div>
                                    <h3 className="process-item-title">{t('launch')}</h3>
                                    <p className="process-item-desc">{t('launchDesc')}</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Impact by Numbers Section */}
                    <section className="impact-numbers-section">
                        <div className="impact-container">
                            <h2 className="impact-title">{t('impactByNumbers')}</h2>
                            <div className="impact-stats">
                                <div className="impact-stat">
                                    <div className="stat-value">98%</div>
                                    <div className="stat-description">{t('clientSatisfaction')}</div>
                                </div>
                                <div className="impact-stat">
                                    <div className="stat-value">500+</div>
                                    <div className="stat-description">{t('projectsDelivered')}</div>
                                </div>
                                <div className="impact-stat">
                                    <div className="stat-value">10M+</div>
                                    <div className="stat-description">{t('usersImpacted')}</div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Testimonial Section */}
                    <section className="testimonial-section">
                        <div className="testimonial-container">
                            <div className="testimonial-content">
                                <p className="testimonial-quote">
                                    "{t('testimonialQuote')}"
                                </p>
                                <div className="testimonial-author">
                                    <div className="author-avatar">
                                        <span className="avatar-icon">👤</span>
                                    </div>
                                    <div className="author-info">
                                        <div className="author-name">{t('testimonialAuthor')}</div>
                                        <div className="author-title">{t('testimonialTitle')}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Ready to Scale Section */}
                    <section className="ready-to-scale-section">
                        <div className="scale-container">
                            <h2 className="scale-title">{t('readyToScale')}</h2>
                            <div className="scale-form-container">
                                <form className="scale-form">
                                    <input
                                        type="text"
                                        placeholder={t('startYourJourney')}
                                        className="scale-input"
                                    />
                                    <button type="submit" className="scale-submit-btn">
                                        →
                                    </button>
                                </form>
                            </div>
                            <div className="scale-features">
                                <div className="scale-feature">
                                    <span className="feature-icon">🎯</span>
                                </div>
                                <div className="scale-feature">
                                    <span className="feature-icon">⚡</span>
                                </div>
                                <div className="scale-feature">
                                    <span className="feature-icon">🔒</span>
                                </div>
                                <div className="scale-feature">
                                    <span className="feature-icon">📈</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            )}

            {activeTab === 'products' && (
                <div className="products-page">
                    {/* Hero Section */}
                    <section className="products-hero-section">
                        <div className="hero-container">
                            <div className="hero-content">
                                <div className="hero-text">
                                    <h1 className="hero-title">{t('createCloudSolutions')}</h1>
                                    <p className="hero-description">{t('createCloudSolutionsDesc')}</p>
                                    <div className="hero-actions">
                                        <button className="hero-btn primary">{t('tryNovaXFree')}</button>
                                        <button className="hero-btn secondary">{t('payPerUse')}</button>
                                    </div>
                                </div>
                                <div className="hero-visual">
                                    <div className="computer-mockup">
                                        <div className="computer-screen">
                                            <div className="screen-header">
                                                <div className="browser-controls">
                                                    <div className="control-dot red"></div>
                                                    <div className="control-dot yellow"></div>
                                                    <div className="control-dot green"></div>
                                                </div>
                                                <div className="address-bar">
                                                    <span className="url-text">novax.io/dashboard</span>
                                                </div>
                                            </div>
                                            <div className="screen-content">
                                                <div className="dashboard-header">
                                                    <h3 className="dashboard-title">{t('welcomeToNovaX')}</h3>
                                                    <p className="dashboard-subtitle">{t('dashboardSubtitle')}</p>
                                                </div>
                                                <div className="dashboard-cards">
                                                    <div className="dashboard-card">
                                                        <div className="card-icon blue">
                                                            <div className="icon-cube">
                                                                <div className="cube-face front"></div>
                                                                <div className="cube-face back"></div>
                                                                <div className="cube-face right"></div>
                                                                <div className="cube-face left"></div>
                                                                <div className="cube-face top"></div>
                                                                <div className="cube-face bottom"></div>
                                                            </div>
                                                        </div>
                                                        <div className="card-content">
                                                            <h4 className="card-title">{t('cloudServices')}</h4>
                                                            <p className="card-desc">{t('cloudServicesDesc')}</p>
                                                        </div>
                                                    </div>
                                                    <div className="dashboard-card">
                                                        <div className="card-icon purple">
                                                            <div className="icon-analytics">
                                                                <div className="chart-bar bar-1"></div>
                                                                <div className="chart-bar bar-2"></div>
                                                                <div className="chart-bar bar-3"></div>
                                                                <div className="chart-bar bar-4"></div>
                                                            </div>
                                                        </div>
                                                        <div className="card-content">
                                                            <h4 className="card-title">{t('analytics')}</h4>
                                                            <p className="card-desc">{t('analyticsDesc')}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="dashboard-actions">
                                                    <button className="dashboard-btn">{t('getStarted')}</button>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="computer-base"></div>
                                        <div className="computer-stand"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Products Header */}
                    <section className="products-header">
                        <div className="products-header-content">
                            <h1 className="products-main-title">OrionIA</h1>
                            <p className="products-subtitle">{t('productsSubtitle')}</p>

                            {/* Search Bar */}
                            <div className="products-search-container">
                                <div className="search-bar">
                                    <span className="search-icon">🔍</span>
                                    <input
                                        type="text"
                                        placeholder={t('searchProducts')}
                                        className="search-input"
                                    />
                                </div>
                            </div>

                            {/* Category Filters */}
                            <div className="category-filters">
                                {categories.map(cat => (
                                    <button
                                        key={cat.id}
                                        className={`category-btn ${productFilter === cat.id ? 'active' : ''}`}
                                        onClick={() => handleProductFilter(cat.id)}
                                    >
                                        {cat.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Featured Products Section */}
                    <section className="featured-products-section">
                        <div className="products-container">
                            <div className="section-header">
                                <h2 className="section-title">{t('featuredProducts')}</h2>
                                <div className="header-controls-right">
                                    <CurrencySelector
                                        onCurrencyChange={handleCurrencyChange}
                                        currentCurrency={currentCurrency}
                                    />
                                    {isUserLoggedIn && (
                                        <button
                                            className="tienda-btn"
                                            onClick={() => navigate('/store')}
                                        >
                                            <span className="tienda-icon">🛒</span>
                                            {t('store') || 'Tienda'}
                                            {getCartCount() > 0 && (
                                                <span className="cart-badge-tienda">{getCartCount()}</span>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Products Grid - New Design */}
                            <div className="products-grid-new">
                                {filteredProducts.slice(0, 6).map(product => (
                                    <div key={product.id} className="product-card-new" onClick={() => openProductModal(product)}>
                                        <div className="product-image-new">
                                            <div className={`product-visual-container ${product.visual}-container`}>
                                                {renderProductVisual(product.visual)}
                                            </div>
                                            <button className="favorite-btn-new">
                                                <span className="heart-icon">♡</span>
                                            </button>
                                            <div className="product-overlay">
                                                <button
                                                    className="see-more-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openProductModal(product);
                                                    }}
                                                >
                                                    {t('seeMore')}
                                                </button>
                                            </div>
                                        </div>
                                        <div className="product-details">
                                            <h3 className="product-title">{product.name}</h3>
                                            <p className="product-desc">{product.description}</p>
                                            <div className="product-actions">
                                                <span className="price-tag">{convertPrice(product.price)}</span>
                                                <button className="add-btn" onClick={(e) => {
                                                    e.stopPropagation();
                                                    openProductModal(product);
                                                }}>
                                                    {t('addToCart')} 🛒
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Create Category Section */}
                            <div className="create-category-container">
                                {!showCreateMenu ? (
                                    <button className="create-category-btn" onClick={() => setShowCreateMenu(true)}>
                                        <span className="plus-icon">+</span> {t('create') || 'Crear'}
                                    </button>
                                ) : (
                                    <div className="create-category-menu">
                                        <form onSubmit={handleCreateCategory} className="create-category-form">
                                            <div className="form-group">
                                                <label>{t('categoryLabel') || 'Categoría'}</label>
                                                <input
                                                    type="text"
                                                    value={newCategoryName}
                                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                                    placeholder={t('name') || "Nombre..."}
                                                    required
                                                    autoFocus
                                                />
                                            </div>
                                            <div className="form-actions">
                                                <button type="submit" className="send-btn" disabled={isCreatingCategory}>
                                                    {isCreatingCategory ? '...' : (t('send') || 'Enviar')}
                                                </button>
                                                <button type="button" className="cancel-btn" onClick={() => setShowCreateMenu(false)}>
                                                    ✕
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                )}
                            </div>

                        </div>
                    </section>

                    {/* NovaX Plans Section */}
                    <section className="novax-plans-section">
                        <div className="plans-container">
                            <div className="plans-grid">
                                {/* Free Trial Plan */}
                                <div className="plan-card">
                                    <div className="plan-header">
                                        <h3 className="plan-title">{t('freeTrialPlan')}</h3>
                                        <p className="plan-subtitle">{t('freeTrialDesc')}</p>
                                    </div>

                                    <div className="plan-pricing">
                                        <div className="price-highlight">$0/mes</div>
                                    </div>

                                    <div className="plan-features">
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('freeTrialFeature1')}</span>
                                        </div>
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('freeTrialFeature2')}</span>
                                        </div>
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('freeTrialFeature3')}</span>
                                        </div>
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('freeTrialFeature4')}</span>
                                        </div>
                                    </div>

                                    <button className="plan-btn primary">{t('startFreeTrial')}</button>
                                    <a href="#" className="plan-link">{t('freeCredit')}</a>
                                </div>

                                {/* Pro Plan */}
                                <div className="plan-card popular">
                                    <div className="plan-badge">{t('popular')}</div>
                                    <div className="plan-header">
                                        <h3 className="plan-title">{t('payAsYouGoPlan')}</h3>
                                        <p className="plan-subtitle">{t('payAsYouGoDesc')}</p>
                                    </div>

                                    <div className="plan-pricing">
                                        <div className="price-highlight">{t('payOnlyWhatYouUse')}</div>
                                        <p className="price-description">{t('payOnlyWhatYouUseDesc')}</p>
                                    </div>

                                    <div className="plan-features">
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('payAsYouGoFeature1')}</span>
                                        </div>
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('payAsYouGoFeature2')}</span>
                                        </div>
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('payAsYouGoFeature3')}</span>
                                        </div>
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('payAsYouGoFeature4')}</span>
                                        </div>
                                    </div>

                                    <button className="plan-btn primary">{t('payPerUse')}</button>
                                    <a href="#" className="plan-link">{t('tryOrionIAFree')}</a>
                                </div>

                                {/* Enterprise Plan */}
                                <div className="plan-card">
                                    <div className="plan-header">
                                        <h3 className="plan-title">{t('enterprisePlan')}</h3>
                                        <p className="plan-subtitle">{t('enterprisePlanDesc')}</p>
                                    </div>

                                    <div className="plan-pricing">
                                        <div className="price-highlight">{t('custom')}</div>
                                    </div>

                                    <div className="plan-features">
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('featureCustom')}</span>
                                        </div>
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('featureDedicated')}</span>
                                        </div>
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('feature247')}</span>
                                        </div>
                                        <div className="feature-item">
                                            <span className="feature-icon">✓</span>
                                            <span className="feature-text">{t('featureSLA')}</span>
                                        </div>
                                    </div>

                                    <button className="plan-btn secondary">{t('contactSales')}</button>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            )}

            {activeTab === 'services' && (
                <div className="services-page">
                    {/* Services Hero */}
                    <section className="services-hero">
                        <div className="services-hero-content">
                            <div className="services-hero-text">
                                <h1 className="services-hero-title">{t('ourServices')}</h1>
                                <p className="services-hero-subtitle">{t('servicesSubtitle')}</p>
                                <div className="services-hero-actions">
                                    <button className="services-hero-btn primary">{t('getStarted')}</button>
                                    <button className="services-hero-btn secondary">{t('learnMore')}</button>
                                </div>
                            </div>

                            <div className="services-hero-icon">
                                <div className="code-window-header">
                                    <div className="code-dot red"></div>
                                    <div className="code-dot yellow"></div>
                                    <div className="code-dot green"></div>
                                    <span className="code-window-title">ServiceCard.jsx</span>
                                </div>
                                <div className="code-editor">
                                    <div className="code-line">
                                        <span className="code-keyword">import</span> <span className="code-variable">React</span><span className="code-bracket">,</span> <span className="code-bracket">{'{'}</span> <span className="code-variable">useState</span> <span className="code-bracket">{'}'}</span> <span className="code-keyword">from</span> <span className="code-string">'react'</span><span className="code-bracket">;</span>
                                    </div>
                                    <div className="code-line"></div>
                                    <div className="code-line">
                                        <span className="code-keyword">const</span> <span className="code-function">ServiceCard</span> = <span className="code-bracket">({'{'}</span> <span className="code-variable">title</span><span className="code-bracket">,</span> <span className="code-variable">description</span> <span className="code-bracket">{'}'}) =&gt; {'{'}</span>
                                    </div>
                                    <div className="code-line">
                                        {'  '}<span className="code-keyword">const</span> <span className="code-bracket">[</span><span className="code-variable">isActive</span><span className="code-bracket">,</span> <span className="code-variable">setActive</span><span className="code-bracket">]</span> = <span className="code-function">useState</span><span className="code-bracket">(</span><span className="code-keyword">false</span><span className="code-bracket">);</span>
                                    </div>
                                    <div className="code-line"></div>
                                    <div className="code-line">
                                        {'  '}<span className="code-keyword">return</span> <span className="code-bracket">(</span>
                                    </div>
                                    <div className="code-line">
                                        {'    '}<span className="code-bracket">&lt;</span><span className="code-variable">div</span>
                                    </div>
                                    <div className="code-line">
                                        {'      '}<span className="code-variable">className</span>=<span className="code-bracket">{'{'}</span><span className="code-string">`service-card $</span><span className="code-bracket">{'{'}</span><span className="code-variable">isActive</span> ? <span className="code-string">'active'</span> : <span className="code-string">''</span><span className="code-bracket">{'}`}'}</span>
                                    </div>
                                    <div className="code-line">
                                        {'      '}<span className="code-variable">onClick</span>=<span className="code-bracket">{'{'}</span><span className="code-bracket">()</span> <span className="code-keyword">=&gt;</span> <span className="code-function">setActive</span><span className="code-bracket">(!</span><span className="code-variable">isActive</span><span className="code-bracket">){'}'}</span>
                                    </div>
                                    <div className="code-line">
                                        {'    '}<span className="code-bracket">&gt;</span>
                                    </div>
                                    <div className="code-line">
                                        {'      '}<span className="code-bracket">&lt;</span><span className="code-variable">h3</span><span className="code-bracket">&gt;{'{'}</span><span className="code-variable">title</span><span className="code-bracket">{'}'}&lt;/</span><span className="code-variable">h3</span><span className="code-bracket">&gt;</span>
                                    </div>
                                    <div className="code-line">
                                        {'      '}<span className="code-bracket">&lt;</span><span className="code-variable">p</span><span className="code-bracket">&gt;{'{'}</span><span className="code-variable">description</span><span className="code-bracket">{'}'}&lt;/</span><span className="code-variable">p</span><span className="code-bracket">&gt;</span>
                                    </div>
                                    <div className="code-line">
                                        {'    '}<span className="code-bracket">&lt;/</span><span className="code-variable">div</span><span className="code-bracket">&gt;</span>
                                    </div>
                                    <div className="code-line">
                                        {'  '}<span className="code-bracket">);</span>
                                    </div>
                                    <div className="code-line">
                                        <span className="code-bracket">{'}'}</span><span className="code-bracket">;</span>
                                    </div>
                                    <div className="code-line"></div>
                                    <div className="code-line">
                                        <span className="code-keyword">export default</span> <span className="code-function">ServiceCard</span><span className="code-bracket">;</span><span className="typing-cursor"></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Services Grid */}
                    <section className="services-grid-section">
                        <div className="services-grid-container">
                            {novaxServices.map(service => (
                                <div key={service.id} className="service-grid-card">
                                    <div className="service-grid-icon">
                                        {renderServiceIcon(service.icon)}
                                    </div>
                                    <h3 className="service-grid-title">{service.title}</h3>
                                    <p className="service-grid-desc">{service.subtitle}</p>
                                    <div className="service-grid-tags">
                                        {service.tags.map(tag => (
                                            <span key={tag} className="service-grid-tag">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            )}

            {activeTab === 'about' && (
                <>
                    {/* About Hero Section */}
                    <section className="about-hero-section">
                        <div className="about-hero-container">
                            <div className="about-badge">{t('aboutUs')}</div>
                            <h1 className="about-main-title">
                                {t('aboutTitle1')} <span className="about-title-highlight">{t('aboutTitle2')}</span>
                            </h1>
                            <p className="about-hero-description">
                                {t('aboutHeroDescription')}
                            </p>
                            <div className="about-scroll-indicator">
                                <div className="scroll-arrow">↓</div>
                            </div>
                        </div>
                    </section>

                    {/* Strategic Pillars Section */}
                    <section className="strategic-pillars-section">
                        <div className="pillars-container">
                            <h2 className="pillars-title">{t('ourPillars')}</h2>
                            <div className="pillars-grid">
                                <div className="pillar-card">
                                    <div className="pillar-icon">
                                        <div className="innovation-icon">
                                            <div className="icon-core"></div>
                                            <div className="icon-rings">
                                                <div className="ring ring-1"></div>
                                                <div className="ring ring-2"></div>
                                                <div className="ring ring-3"></div>
                                            </div>
                                        </div>
                                    </div>
                                    <h3 className="pillar-title">{t('innovationTitle')}</h3>
                                    <p className="pillar-description">{t('innovationDesc')}</p>
                                </div>

                                <div className="pillar-card">
                                    <div className="pillar-icon">
                                        <div className="excellence-icon">
                                            <div className="diamond-shape">
                                                <div className="diamond-facet facet-1"></div>
                                                <div className="diamond-facet facet-2"></div>
                                                <div className="diamond-facet facet-3"></div>
                                                <div className="diamond-facet facet-4"></div>
                                            </div>
                                        </div>
                                    </div>
                                    <h3 className="pillar-title">{t('excellenceTitle')}</h3>
                                    <p className="pillar-description">{t('excellenceDesc')}</p>
                                </div>

                                <div className="pillar-card">
                                    <div className="pillar-icon">
                                        <div className="integrity-icon">
                                            <div className="shield-container">
                                                <div className="shield-outer"></div>
                                                <div className="shield-inner"></div>
                                                <div className="shield-core"></div>
                                            </div>
                                        </div>
                                    </div>
                                    <h3 className="pillar-title">{t('integrityTitle')}</h3>
                                    <p className="pillar-description">{t('integrityDesc')}</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Company Story Section */}
                    <section className="company-story-section">
                        <div className="story-container">
                            <div className="story-text">
                                <h2 className="story-title">{t('ourStoryTitle')}</h2>
                                <p>{t('ourStoryPara1')}</p>
                                <p>{t('ourStoryPara2')}</p>
                                <p>{t('ourStoryPara3')}</p>
                            </div>
                            <div className="story-visual">
                                <div className="timeline-visual">
                                    <div className="timeline-line"></div>
                                    <div className="timeline-point point-1">
                                        <div className="point-year">2020</div>
                                        <div className="point-label">{t('founded')}</div>
                                    </div>
                                    <div className="timeline-point point-2">
                                        <div className="point-year">2022</div>
                                        <div className="point-label">{t('expansion')}</div>
                                    </div>
                                    <div className="timeline-point point-3">
                                        <div className="point-year">2026</div>
                                        <div className="point-label">{t('today')}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Our Values Section */}
                    <section className="our-values-section">
                        <div className="values-container">
                            <h2 className="values-main-title">{t('ourValuesTitle')}</h2>
                            <p className="values-main-subtitle">{t('ourValuesSubtitle')}</p>

                            <div className="values-grid">
                                <div className="value-card">
                                    <div className="value-icon-container">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
                                        </svg>
                                    </div>
                                    <h3 className="value-title">{t('missionTitle')}</h3>
                                    <p className="value-description">{t('missionDesc')}</p>
                                </div>

                                <div className="value-card">
                                    <div className="value-icon-container">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                                        </svg>
                                    </div>
                                    <h3 className="value-title">{t('visionTitle')}</h3>
                                    <p className="value-description">{t('visionDesc')}</p>
                                </div>

                                <div className="value-card">
                                    <div className="value-icon-container">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="8" r="7" /><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
                                        </svg>
                                    </div>
                                    <h3 className="value-title">{t('excellenceTitle')}</h3>
                                    <p className="value-description">{t('excellenceDesc')}</p>
                                </div>

                                <div className="value-card">
                                    <div className="value-icon-container">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                        </svg>
                                    </div>
                                    <h3 className="value-title">{t('collaborationTitle')}</h3>
                                    <p className="value-description">{t('collaborationDesc')}</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Team Section */}
                    <section className="team-section">
                        <div className="team-container">
                            <h2 className="team-title">{t('ourTeam')}</h2>
                            <div className="team-grid">
                                <div className="team-member">
                                    <div className="member-avatar">
                                        <div className="avatar-image-container">
                                            <img src={founderPhoto} alt="Founder" className="member-photo" />
                                        </div>
                                    </div>
                                    <h3 className="member-name">DAVID MAURICIO NEIRA SANTAMARÍA</h3>
                                    <p className="member-role">{t('ceoFounder')}</p>
                                    <p className="member-description">{t('ceoDesc')}</p>
                                </div>

                                <div className="team-member">
                                    <div className="member-avatar">
                                        <div className="avatar-placeholder">
                                            <span className="avatar-initials">MS</span>
                                        </div>
                                    </div>
                                    <h3 className="member-name">MIREYA SÁNCHEZ CONDE</h3>
                                    <p className="member-role">{t('vicePresident')}</p>
                                    <p className="member-description">{t('vpDescription')}</p>
                                </div>


                            </div>
                        </div>
                    </section>

                    {/* Contact Section */}
                    <section className="contact-about-section">
                        <div className="contact-about-container">
                            <div className="contact-about-grid">
                                {/* Left Side: Form */}
                                <div className="contact-form-side">
                                    <h2 className="contact-about-title">{t('sendUsMessageTitle')}</h2>
                                    <p className="contact-about-subtitle">{t('contactSubtitle')}</p>

                                    <form className="about-contact-form" onSubmit={(e) => e.preventDefault()}>
                                        <div className="form-row">
                                            <div className="form-group-about">
                                                <label>{t('fullNameLabel')}</label>
                                                <input type="text" placeholder={t('fullName') || "Tu nombre"} />
                                            </div>
                                            <div className="form-group-about">
                                                <label>{t('emailLabel')}</label>
                                                <input type="email" placeholder="tu@email.com" />
                                            </div>
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group-about">
                                                <label>{t('companyLabel')}</label>
                                                <input type="text" placeholder={t('company') || "Tu empresa"} />
                                            </div>
                                            <div className="form-group-about">
                                                <label>{t('phoneLabel')}</label>
                                                <input type="tel" placeholder="+1 (555) 123-4567" />
                                            </div>
                                        </div>

                                        <div className="form-group-about">
                                            <label>{t('subjectLabel')}</label>
                                            <select className="about-contact-select">
                                                <option value="">{t('selectSubject')}</option>
                                                <option value="sales">{t('sales') || 'Ventas'}</option>
                                                <option value="support">{t('support') || 'Soporte'}</option>
                                                <option value="partnership">{t('partnership') || 'Alianzas'}</option>
                                                <option value="other">{t('other') || 'Otro'}</option>
                                            </select>
                                        </div>

                                        <div className="form-group-about">
                                            <label>{t('messageLabel')}</label>
                                            <textarea placeholder={t('messagePlaceholder')}></textarea>
                                        </div>

                                        <button type="submit" className="about-contact-submit">
                                            {t('sendMessageBtn')} <span className="send-icon-about">⇥</span>
                                        </button>
                                    </form>
                                </div>

                                {/* Right Side: Contact Info */}
                                <div className="contact-info-side">
                                    <div className="info-group-section">
                                        <h3 className="info-section-title">{t('otherContactWays')}</h3>
                                        <div className="contact-card-about">
                                            <div className="contact-card-icon chat">🗨</div>
                                            <div className="contact-card-content">
                                                <h4>{t('liveChat')}</h4>
                                                <p>{t('chatDesc')}</p>
                                                <a href="#" className="contact-card-link">{t('startChat')}</a>
                                            </div>
                                        </div>
                                        <div className="contact-card-about">
                                            <div className="contact-card-icon calendar">📅</div>
                                            <div className="contact-card-content">
                                                <h4>{t('scheduleCall')}</h4>
                                                <p>{t('scheduleCallDesc')}</p>
                                                <a href="#" className="contact-card-link">{t('viewAvailability')}</a>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="info-group-section">
                                        <h3 className="info-section-title">{t('ourOffices')}</h3>
                                        <div className="office-location">
                                            <h4 className="office-city">{t('officeSF')}</h4>
                                            <p className="office-addr">{t('officeSFAddr')}</p>
                                            <p className="office-tel">{t('officeSFPhone')}</p>
                                        </div>
                                        <div className="office-location">
                                            <h4 className="office-city">{t('officeNY')}</h4>
                                            <p className="office-addr">{t('officeNYAddr')}</p>
                                            <p className="office-tel">{t('officeNYPhone')}</p>
                                        </div>
                                        <div className="office-location">
                                            <h4 className="office-city">{t('officeAustin')}</h4>
                                            <p className="office-addr">{t('officeAustinAddr')}</p>
                                            <p className="office-tel">{t('officeAustinPhone')}</p>
                                        </div>
                                    </div>

                                    <div className="info-group-section hours-section">
                                        <h3 className="info-section-title">{t('openingHours')}</h3>
                                        <div className="hours-grid">
                                            <div className="hours-row">
                                                <span>{t('monFri')}</span>
                                                <span>9:00 AM - 6:00 PM</span>
                                            </div>
                                            <div className="hours-row">
                                                <span>{t('sat')}</span>
                                                <span>10:00 AM - 2:00 PM</span>
                                            </div>
                                            <div className="hours-row">
                                                <span>{t('sun')}</span>
                                                <span>{t('closed')}</span>
                                            </div>
                                        </div>
                                        <p className="enterprise-support-note">{t('technicalSupportEnterprise')}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </>
            )}

            {/* Global Footer */}
            <footer className="principal-footer">
                <div className="footer-container-main">
                    <div className="footer-top-section">
                        {/* Brand Column */}
                        <div className="footer-brand-column">
                            <div className="footer-logo-area">
                                <div className="logo-icon-footer">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                                    </svg>
                                </div>
                                <span className="logo-text-footer">ORIONIA</span>
                            </div>
                            <p className="footer-tagline-text">{t('footerBrandTagline')}</p>
                            <div className="footer-contact-details">
                                <div className="footer-contact-row">
                                    <span className="contact-icon-small">✉</span>
                                    <span>{t('footerEmail')}</span>
                                </div>
                                <div className="footer-contact-row">
                                    <span className="contact-icon-small">📞</span>
                                    <span>{t('footerPhone')}</span>
                                </div>
                                <div className="footer-contact-row">
                                    <span className="contact-icon-small">📍</span>
                                    <span>{t('footerAddress')}</span>
                                </div>
                            </div>
                        </div>

                        {/* Links Grid */}
                        <div className="footer-links-grid-system">
                            <div className="footer-link-col">
                                <h3 className="footer-col-title">{t('footerCol1')}</h3>
                                <ul className="footer-ul">
                                    <li><a href="#">{t('serviceLink1')}</a></li>
                                    <li><a href="#">{t('serviceLink2')}</a></li>
                                    <li><a href="#">{t('serviceLink3')}</a></li>
                                    <li><a href="#">{t('serviceLink4')}</a></li>
                                    <li><a href="#">{t('serviceLink5')}</a></li>
                                    <li><a href="#">{t('serviceLink6')}</a></li>
                                </ul>
                            </div>
                            <div className="footer-link-col">
                                <h3 className="footer-col-title">{t('footerCol2')}</h3>
                                <ul className="footer-ul">
                                    <li><a href="#">{t('companyLink1')}</a></li>
                                    <li><a href="#">{t('companyLink2')}</a></li>
                                    <li><a href="#">{t('companyLink3')}</a></li>
                                    <li><a href="#">{t('companyLink4')}</a></li>
                                    <li><a href="#">{t('companyLink5')}</a></li>
                                    <li><a href="#">{t('companyLink6')}</a></li>
                                </ul>
                            </div>
                            <div className="footer-link-col">
                                <h3 className="footer-col-title">{t('footerCol3')}</h3>
                                <ul className="footer-ul">
                                    <li><a href="#">{t('resourceLink1')}</a></li>
                                    <li><a href="#">{t('resourceLink2')}</a></li>
                                    <li><a href="#">{t('resourceLink3')}</a></li>
                                    <li><a href="#">{t('resourceLink4')}</a></li>
                                    <li><a href="#">{t('resourceLink5')}</a></li>
                                    <li><a href="#">{t('resourceLink6')}</a></li>
                                </ul>
                            </div>
                            <div className="footer-link-col">
                                <h3 className="footer-col-title">{t('footerCol4')}</h3>
                                <ul className="footer-ul">
                                    <li><a href="#">{t('legalLink1')}</a></li>
                                    <li><a href="#">{t('legalLink2')}</a></li>
                                    <li><a href="#">{t('legalLink3')}</a></li>
                                    <li><a href="#">{t('legalLink4')}</a></li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="footer-bottom-bar">
                        <div className="footer-copyright-text">
                            {t('footerCopyright')}
                        </div>
                        <div className="footer-social-media">
                            <a href="#" className="social-link-item">in</a>
                            <a href="#" className="social-link-item">X</a>
                            <a href="#" className="social-link-item">⌥</a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Product Modal */}


        </div>
    );
};

export default Principal;
