import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { useNavigate, useLocation } from 'react-router-dom';
import novaxLogo from '../assets/OrionIA.jpeg';
import LanguageSelector from '../components/LanguageSelector';
import CurrencySelector from '../components/CurrencySelector';
import './Carrito.css';

// Hardcoded Default Products and Categories
const DEFAULT_PRODUCTS = (t) => [
    {
        id: 'def-1',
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
        id: 'def-2',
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
        id: 'def-3',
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
        id: 'def-4',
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
        id: 'def-5',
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
        id: 'def-6',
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

const DEFAULT_CATEGORIES = (t) => [
    { id: 'all', label: t('all') },
    { id: 'electronics', label: t('electronics') },
    { id: 'wearables', label: t('wearables') },
    { id: 'home', label: t('home') }
];

const Carrito = () => {
    const { t, currentLanguage } = useLanguage();
    const {
        cartItems,
        favorites,
        addToCart,
        removeFromCart,
        updateQuantity,
        toggleFavorite: toggleCartFavorite,
        getCartCount,
        getFavoritesCount,
        loadCartFromServer,
        getCartTotal
    } = useCart();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [activeCustomFilter, setActiveCustomFilter] = useState('all');
    const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
    const [userName, setUserName] = useState('');
    const [userPhoto, setUserPhoto] = useState(null);
    const [currentCurrency, setCurrentCurrency] = useState('USD');
    const [activeTab, setActiveTab] = useState('productos');
    const [notification, setNotification] = useState({ show: false, message: '' });
    const [dynamicCategories, setDynamicCategories] = useState([]);
    const [showCreateMenu, setShowCreateMenu] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [isCreatingCategory, setIsCreatingCategory] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('card');

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showUserMenu && !event.target.closest('.user-profile-nav-store')) {
                setShowUserMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showUserMenu]);

    const toggleUserMenu = (e) => {
        e.stopPropagation();
        setShowUserMenu(!showUserMenu);
    };

    const handleLogout = () => {
        localStorage.removeItem('novax-auth-token');
        localStorage.removeItem('novax-user-data');
        localStorage.removeItem('novax-cart-items');
        localStorage.removeItem('novax-favorites');
        navigate('/login');
    };

    const handleMenuNavigate = (path) => {
        setShowUserMenu(false);
        setTimeout(() => navigate(path), 0);
    };

    // Product Creation State
    const [showProductModal, setShowProductModal] = useState(false);
    const [isCreatingProduct, setIsCreatingProduct] = useState(false);
    const [newProduct, setNewProduct] = useState({
        title: '',
        price: '',
        features: '',
        image: '',
        category: ''
    });

    // Get cart count from context
    const cartCount = getCartCount();

    // Wrapper function to handle shouldRedirect parameter
    const handleAddToCart = (product, shouldRedirect = true) => {
        addToCart(product);
        if (shouldRedirect) {
            setActiveTab('carrito');
        }
    };

    // Calculate totals using context
    const calculateSubtotal = () => {
        return getCartTotal();
    };

    const calculateTotal = () => {
        const subtotal = getCartTotal();
        const tax = subtotal * 0.08;
        return subtotal + tax;
    };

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

    // Cart count logic (stub)
    // Cart count logic (stub)
    const [dbProducts, setDbProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);

    const fetchProducts = async () => {
        try {
            const token = localStorage.getItem('novax-auth-token');
            const headers = {};
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch('http://localhost:8001/api/products', { headers });
            const result = await response.json();
            if (result.success && Array.isArray(result.data)) {
                setDbProducts(result.data.map(p => ({
                    ...p,
                    category: p.category || 'electronics', // Default category if missing
                    features: Array.isArray(p.features) ? p.features : []
                })));
            }
        } catch (error) {
            console.error('Error loading products:', error);
        } finally {
            setLoadingProducts(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await fetch('http://localhost:8001/api/categories');
            const result = await response.json();
            if (result.success && Array.isArray(result.data)) {
                setDynamicCategories([
                    { id: 'all', label: t('all') },
                    ...result.data.map(cat => ({ id: cat.name.toLowerCase(), label: cat.label || cat.name }))
                ]);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, [t]);

    // Session check for user info
    useEffect(() => {
        const checkUserSession = async () => {
            const token = localStorage.getItem('novax-auth-token');
            const userData = JSON.parse(localStorage.getItem('novax-user-data') || 'null');

            if (token && userData) {
                setIsUserLoggedIn(true);
                setUserName(userData.nombre_completo || '');

                // Cargar foto desde la base de datos usando autenticación JWT
                try {
                    const response = await fetch('http://localhost:8001/api/personal-info', {
                        method: 'GET',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        }
                    });

                    if (response.ok) {
                        const result = await response.json();
                        if (result.success && result.data && result.data.foto_perfil) {
                            setUserPhoto(result.data.foto_perfil);
                            console.log('✅ Foto cargada desde la base de datos en /store/');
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
            }
        };
        checkUserSession();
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
                    console.log('✅ Foto actualizada desde la base de datos en /store/');
                } else {
                    setUserPhoto(null);
                }
            }
        } catch (error) {
            console.error('Error al recargar foto en /store/:', error);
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

    // Efecto para detectar navegación desde la página de perfil
    useEffect(() => {
        // Si el usuario viene de la página de perfil, recargar la foto
        if (location.state?.fromProfile && isUserLoggedIn) {
            reloadUserPhoto();
        }

        // Manejar cambio de pestaña desde el estado de navegación
        if (location.state?.activeTab) {
            setActiveTab(location.state.activeTab);
            // Limpiar el estado para que no se re-aplique al refrescar
            navigate(location.pathname, { replace: true, state: { ...location.state, activeTab: undefined } });
        }
    }, [location.state, isUserLoggedIn, navigate]);

    const handleCurrencyChange = (currency) => {
        setCurrentCurrency(currency.code);
    };

    // Función para convertir precios
    const convertPrice = (usdPrice) => {
        const numericPrice = typeof usdPrice === 'string'
            ? parseFloat(usdPrice.replace(/[^0-9.]/g, ''))
            : usdPrice;

        const convertedPrice = numericPrice * currencyRates[currentCurrency].rate;
        const symbol = currencyRates[currentCurrency].symbol;

        if (currentCurrency === 'JPY' || currentCurrency === 'CNY' || currentCurrency === 'COP') {
            return `${symbol}${Math.round(convertedPrice).toLocaleString()}`;
        } else {
            return `${symbol}${convertedPrice.toFixed(2)}`;
        }
    };

    const logAction = async (productId, action) => {
        try {
            const userData = JSON.parse(localStorage.getItem('novax-user-data') || '{}');
            await fetch('http://localhost:8001/api/products/action', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    productId,
                    action,
                    userId: userData.id || null,
                    userName: userData.nombre_completo || 'Guest',
                    timestamp: new Date().toISOString()
                })
            });
        } catch (err) {
            console.error('Log action failed', err);
        }
    };

    // List of products
    const featuredProductsList = DEFAULT_PRODUCTS(t);
    const categoriesDefault = DEFAULT_CATEGORIES(t);

    const handleCreateCategory = async (e) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;

        const token = localStorage.getItem('novax-auth-token') || 'temp-token'; // Allow creation without strict auth for demo if needed, or enforce it. 
        // For now, assuming some check or letting it pass if backend allows.

        setIsCreatingCategory(true);
        try {
            const response = await fetch('http://localhost:8001/api/categories', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': `Bearer ${token}` 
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
                        ...catData.data.map(cat => ({ id: cat.name.toLowerCase(), label: cat.label || cat.name }))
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

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewProduct({ ...newProduct, image: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCreateProduct = async (e) => {
        e.preventDefault();
        setIsCreatingProduct(true);

        // Ensure category is set, fallback to active filter if empty
        let finalCategory = newProduct.category;
        if (!finalCategory && activeCustomFilter !== 'all') {
            finalCategory = activeCustomFilter;
        }

        // Prepare payload with lowercase category
        const payload = {
            ...newProduct,
            category: finalCategory.toLowerCase()
        };

        try {
            const token = localStorage.getItem('novax-auth-token');
            if (!token) {
                showNotification('Debes iniciar sesión para crear un producto.');
                setIsCreatingProduct(false);
                return;
            }

            const response = await fetch('http://localhost:8001/api/products/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            if (result.success) {
                showNotification(`Producto creado en: ${payload.category}`);
                setShowProductModal(false);
                setNewProduct({
                    title: '',
                    price: '',
                    features: '',
                    image: '',
                    category: activeCustomFilter !== 'all' ? activeCustomFilter : ''
                });
                // Refresh products
                fetchProducts();
            } else {
                showNotification(result.message || 'Error al crear producto');
            }
        } catch (error) {
            console.error('Error creating product:', error);
            showNotification('Error de conexión');
        } finally {
            setIsCreatingProduct(false);
        }
    };

    const isFavorite = (productId) => {
        return favorites.some(fav => {
            const f1 = String(fav.id);
            const f2 = String(productId);
            return f1 === f2 || f1 === `custom_${f2}` || f2 === `custom_${f1}`;
        });
    };

    const filteredFeaturedProducts = featuredProductsList.filter(product => {
        const matchesCategory = activeFilter === 'all' || product.category === activeFilter;
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTab = activeTab === 'favoritos' ? isFavorite(product.id) : true;
        return matchesCategory && matchesSearch && matchesTab;
    });

    const filteredCreatedProducts = dbProducts.filter(product => {
        const prodCat = (product.category || '').toLowerCase();
        const activeCat = activeCustomFilter.toLowerCase();

        const matchesCategory = activeCustomFilter === 'all' || prodCat === activeCat;
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTab = activeTab === 'favoritos' ? isFavorite(product.id) : true;
        return matchesCategory && matchesSearch && matchesTab;
    });

    // Unified favorites for the favorites tab to show even "orphan" favorites
    const unifiedFavorites = favorites.filter(fav => {
        const matchesSearch = fav.name.toLowerCase().includes(searchTerm.toLowerCase());
        // Since we don't know the exact category split in the unified view easily without re-filtering,
        // we'll just respect the search for now, or unified categories if we want.
        // For now, let's keep it simple: if in favorites tab, show all matching search.
        return matchesSearch;
    });

    const allProductsForModal = [...featuredProductsList, ...dbProducts];

    const toggleFavorite = (product, e) => {
        if (!product) return;
        e.stopPropagation();
        toggleCartFavorite(product);

        const isCurrentlyFavorite = isFavorite(product.id);
        if (!isCurrentlyFavorite) {
            showNotification(t('savedInFavorites') || '¡Guardado en favoritos! ❤️');
        }
    };

    const showNotification = (message) => {
        setNotification({ show: true, message });
        setTimeout(() => {
            setNotification({ show: false, message: '' });
        }, 3000);
    };

    const openProductModal = (product) => {
        navigate('/descripcionproducto/' + product.id, { state: { product } });
    };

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
                // Check if it's an image (URL or Base64)
                if (visualType && (visualType.startsWith('http') || visualType.startsWith('data:image'))) {
                    return <img src={visualType} alt="Product Visual" className="product-custom-image" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }} />;
                }
                return <div className="default-visual">📦</div>;
        }
    };

    return (
        <div className="store-container" key={currentLanguage}>
            {/* Notification Alert */}
            {notification.show && (
                <div className="store-notification">
                    <span className="notification-icon">✨</span>
                    <span className="notification-message">{notification.message}</span>
                </div>
            )}

            {/* Unified Global Navigation */}
            <nav className="store-top-nav">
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
                        {/* Pestañas eliminadas por requerimiento del usuario (ahora accesibles desde el menú desplegable) */}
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
                                                <span className="user-role-menu-store">{t('orioniaMember')}</span>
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
                                            <button className="user-menu-list-item active" onClick={() => setShowUserMenu(false)}>
                                                <span className="menu-icon-mini">🛒</span>
                                                <span className="menu-label-mini">{t('tiendaOrionIA') || 'Tienda OrionIA'}</span>
                                                <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
                                                    {getFavoritesCount() > 0 && (
                                                        <span className="mini-badge favorites">{getFavoritesCount()} ❤️</span>
                                                    )}
                                                    {cartCount > 0 && (
                                                        <span className="mini-badge cart">{cartCount}</span>
                                                    )}
                                                </div>
                                            </button>
                                        </div>

                                        <button onClick={handleLogout} className="user-menu-logout-store">
                                            <span className="logout-icon-mini">🚪</span> {t('logout')}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            {/* Content Layout */}
            <div className="store-main-layout">
                {/* Main Content Area */}
                <main className="store-content-area">
                    {/* Store Tabs */}
                    <section className="store-tabs-section">
                        <div className="store-tabs">
                            <button
                                className={`store-tab ${activeTab === 'productos' ? 'active' : ''}`}
                                onClick={() => setActiveTab('productos')}
                            >
                                <span className="tab-icon">📋</span>
                                <span className="tab-label">{t('productList') || 'Lista de Productos'}</span>
                            </button>
                            <button
                                className={`store-tab ${activeTab === 'favoritos' ? 'active' : ''}`}
                                onClick={() => setActiveTab('favoritos')}
                            >
                                <span className="tab-icon">❤️</span>
                                <span className="tab-label">{t('favorites') || 'Favoritos'}</span>
                                {getFavoritesCount() > 0 && <span className="favorites-badge-tab">{getFavoritesCount()}</span>}
                            </button>
                            <button
                                className={`store-tab ${activeTab === 'carrito' ? 'active' : ''}`}
                                onClick={() => setActiveTab('carrito')}
                            >
                                <span className="tab-icon">🛒</span>
                                <span className="tab-label">{t('shoppingCart') || 'Carrito de Compras'}</span>
                                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                            </button>
                        </div>
                    </section>

                    {activeTab !== 'carrito' ? (
                        <>
                            {/* Search */}
                            <section className="search-section">
                                <div className="search-bar-container">
                                    <span className="search-icon-inside">🔍</span>
                                    <input
                                        type="text"
                                        placeholder={t('searchProducts') || "Search products..."}
                                        className="store-search-input"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </section>

                            {/* Category Filters for Featured Section */}
                            {activeTab !== 'favoritos' && (
                                <div className="category-filters">
                                    {categoriesDefault.map(cat => (
                                        <button
                                            key={cat.id}
                                            className={`category-btn ${activeFilter === cat.id ? 'active' : ''}`}
                                            onClick={() => setActiveFilter(cat.id)}
                                        >
                                            {cat.label}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {activeTab === 'favoritos' ? (
                                <>
                                    <div className="featured-section-title">
                                        <h2>{t('favorites')} ❤️</h2>
                                        <div className="header-controls-right-store">
                                            <CurrencySelector
                                                onCurrencyChange={handleCurrencyChange}
                                                currentCurrency={currentCurrency}
                                            />
                                        </div>
                                    </div>

                                    <div className="store-grid">
                                        {unifiedFavorites.length > 0 ? (
                                            unifiedFavorites.map(product => (
                                                <div key={product.id} className="product-card-new" onClick={() => openProductModal(product)}>
                                                    <div className="product-image-new">
                                                        <div className={`product-visual-container ${product.visual}-container`}>
                                                            {renderProductVisual(product.visual)}
                                                        </div>
                                                        <button
                                                            className={`favorite-btn-new active`}
                                                            onClick={(e) => toggleFavorite(product, e)}
                                                        >
                                                            <span className="heart-icon">❤️</span>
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
                                                                handleAddToCart(product, false);
                                                                showNotification(t('addedToCartSuccess') || 'Se ha añadido exitosamente al Carrito de Compras');
                                                                logAction(product.id, 'add_to_cart_grid');
                                                            }}>
                                                                {t('addToCart')} 🛒
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="empty-favorites-tab">
                                                <p>{t('noFavoritesYet') || 'No tienes productos en favoritos aún'}</p>
                                                <button className="continue-shopping-btn" onClick={() => setActiveTab('productos')}>
                                                    {t('exploreStore') || 'Explorar Tienda'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <>
                                    {/* Featured Products Section */}
                                    <div className="featured-section-title">
                                        <h2>{t('featuredProducts')}</h2>
                                        <div className="header-controls-right-store">
                                            <CurrencySelector
                                                onCurrencyChange={handleCurrencyChange}
                                                currentCurrency={currentCurrency}
                                            />
                                        </div>
                                    </div>

                                    <div className="store-grid">
                                        {filteredFeaturedProducts.map(product => (
                                            <div key={product.id} className="product-card-new" onClick={() => openProductModal(product)}>
                                                <div className="product-image-new">
                                                    <div className={`product-visual-container ${product.visual}-container`}>
                                                        {renderProductVisual(product.visual)}
                                                    </div>
                                                    <button
                                                        className={`favorite-btn-new ${isFavorite(product.id) ? 'active' : ''}`}
                                                        onClick={(e) => toggleFavorite(product, e)}
                                                    >
                                                        <span className="heart-icon">{isFavorite(product.id) ? '❤️' : '♡'}</span>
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
                                                            handleAddToCart(product, false);
                                                            showNotification(t('addedToCartSuccess') || 'Se ha añadido exitosamente al Carrito de Compras');
                                                            logAction(product.id, 'add_to_cart_grid');
                                                        }}>
                                                            {t('addToCart')} 🛒
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* USER CREATED PRODUCTS SECTION */}
                                    <div className="featured-section-title" style={{ marginTop: '4rem' }}>
                                        <h2>{t('createdProducts')}</h2>
                                        <div className="header-controls-right-store">
                                            {!showCreateMenu ? (
                                                <div style={{ display: 'flex', gap: '1rem' }}>
                                                    <button
                                                        className="create-category-btn"
                                                        onClick={() => {
                                                            setNewProduct(prev => ({
                                                                ...prev,
                                                                category: activeCustomFilter !== 'all' ? activeCustomFilter : ''
                                                            }));
                                                            setShowProductModal(true);
                                                        }}
                                                    >
                                                        <span className="plus-icon">+</span> Crear Producto
                                                    </button>
                                                    <button className="create-category-btn" onClick={() => setShowCreateMenu(true)}>
                                                        <span className="plus-icon">+</span> {t('createCategory') || 'Crear Categoría'}
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="create-category-menu">
                                                    <form onSubmit={handleCreateCategory} className="create-category-form">
                                                        <div className="form-group">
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

                                    {/* Category Filters for Created Products Section */}
                                    <div className="category-filters">
                                        {dynamicCategories.length > 0 ? (
                                            dynamicCategories.map(cat => (
                                                <button
                                                    key={cat.id}
                                                    className={`category-btn ${activeCustomFilter === cat.id ? 'active' : ''}`}
                                                    onClick={() => setActiveCustomFilter(cat.id)}
                                                >
                                                    {cat.label}
                                                </button>
                                            ))
                                        ) : (
                                            <p className="no-created-cats">{t('noCategoriesCreated') || 'No hay categorías creadas'}</p>
                                        )}
                                    </div>

                                    <div className="store-grid">
                                        {filteredCreatedProducts.length > 0 ? (
                                            filteredCreatedProducts.map(product => (
                                                <div key={product.id} className="product-card-new" onClick={() => openProductModal(product)}>
                                                    <div className="product-image-new">
                                                        <div className={`product-visual-container ${product.visual}-container`}>
                                                            {renderProductVisual(product.visual)}
                                                        </div>
                                                        <button
                                                            className={`favorite-btn-new ${isFavorite(product.id) ? 'active' : ''}`}
                                                            onClick={(e) => toggleFavorite(product, e)}
                                                        >
                                                            <span className="heart-icon">{isFavorite(product.id) ? '❤️' : '♡'}</span>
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
                                                                handleAddToCart(product, false);
                                                                showNotification(t('addedToCartSuccess') || 'Se ha añadido exitosamente al Carrito de Compras');
                                                                logAction(product.id, 'add_to_cart_grid');
                                                            }}>
                                                                {t('addToCart')} 🛒
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="empty-created-products">
                                                <button
                                                    className="create-category-btn"
                                                    onClick={() => {
                                                        setNewProduct(prev => ({ ...prev, category: activeCustomFilter !== 'all' ? activeCustomFilter : '' }));
                                                        setShowProductModal(true);
                                                    }}
                                                    style={{ marginTop: '1rem' }}
                                                >
                                                    <span className="plus-icon">+</span> Crear Producto
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}

                            {/* Removed old create button position from here */}
                        </>
                    ) : (
                        <div className="cart-container">
                            <h2 className="cart-title">{t('yourCart') || 'Your Cart'} <span className="cart-count-title">({cartCount} {t('items') || 'Items'})</span></h2>

                            {cartItems.length === 0 ? (
                                <div className="empty-cart">
                                    <span className="empty-cart-icon">🛒</span>
                                    <p>{t('emptyCart') || 'Your cart is empty'}</p>
                                    <button className="continue-shopping-btn" onClick={() => setActiveTab('productos')}>
                                        {t('continueShopping') || 'Continue Shopping'}
                                    </button>
                                </div>
                            ) : (
                                <div className="cart-content-wrapper">
                                    <div className="cart-items-list">
                                        {cartItems.map(item => (
                                            <div key={item.id} className="cart-item">
                                                <div className="cart-item-image">
                                                    <div className={`cart-visual-container ${item.visual}-container`}>
                                                        {renderProductVisual(item.visual)}
                                                    </div>
                                                </div>
                                                <div className="cart-item-details">
                                                    <div className="cart-item-header">
                                                        <h3 className="cart-item-name">{item.name}</h3>
                                                        <button className="remove-item-btn" onClick={() => removeFromCart(item.id)}>🗑️</button>
                                                    </div>
                                                    <p className="cart-item-desc">{item.description}</p>
                                                    <div className="cart-item-footer">
                                                        <span className="cart-item-price">{convertPrice(item.price)}</span>
                                                        <div className="quantity-controls">
                                                            <button className="qty-btn" onClick={() => updateQuantity(item.id, -1)}>-</button>
                                                            <span className="qty-value">{item.quantity}</span>
                                                            <button className="qty-btn" onClick={() => updateQuantity(item.id, 1)}>+</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="order-summary">
                                        <h3 className="summary-title">{t('orderSummary') || 'Order Summary'}</h3>
                                        <div className="summary-row">
                                            <span>{t('subtotal') || 'Subtotal'}</span>
                                            <span>{convertPrice(calculateSubtotal())}</span>
                                        </div>
                                        <div className="summary-row">
                                            <span>{t('shipping') || 'Shipping'}</span>
                                            <span className="free-text">{t('free') || 'Free'}</span>
                                        </div>
                                        <div className="summary-row">
                                            <span>{t('taxEstimate') || 'Tax Estimate'}</span>
                                            <span>{convertPrice(calculateSubtotal() * 0.08)}</span>
                                        </div>
                                        <div className="summary-divider"></div>
                                        <div className="summary-total">
                                            <span>{t('totalAmount') || 'Total Amount'}</span>
                                            <span>{convertPrice(calculateSubtotal() * 1.08)}</span>
                                        </div>
                                        <button
                                            className="checkout-btn"
                                            onClick={() => navigate('/pago/', {
                                                state: {
                                                    cartItems,
                                                    currentCurrency,
                                                    subtotal: calculateSubtotal(),
                                                    tax: calculateSubtotal() * 0.08,
                                                    total: calculateSubtotal() * 1.08
                                                }
                                            })}
                                        >
                                            {t('proceedToCheckout') || 'Proceed to Checkout'} →
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </main>
            </div>


            {/* Create Product Modal */}
            {
                showProductModal && (
                    <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
                        <div className="create-product-modal" onClick={e => e.stopPropagation()}>
                            <h2>{t('createProduct')}</h2>
                            <form onSubmit={handleCreateProduct} className="create-product-form">
                                <div className="form-group">
                                    <label>{t('productTitle')}</label>
                                    <input
                                        type="text"
                                        value={newProduct.title}
                                        onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                                        placeholder="Ej: Super Cargador"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>{t('price')}</label>
                                    <input
                                        type="number"
                                        value={newProduct.price}
                                        onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                                        placeholder="Ej: 49.99"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Imagen (Seleccionar archivo o URL)</label>
                                    <div className="image-input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="file-input"
                                        />
                                        <input
                                            type="text"
                                            value={newProduct.image}
                                            onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                                            placeholder="O pega una URL de imagen..."
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>{t('category')}</label>
                                    <select
                                        value={newProduct.category}
                                        onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(30, 41, 59, 0.5)', color: 'white' }}
                                    >
                                        <option value="">Seleccionar categoría...</option>
                                        {dynamicCategories
                                            .filter(cat => cat.id !== 'all')
                                            .map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.label}</option>
                                            ))
                                        }
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>{t('features')}</label>
                                    <textarea
                                        value={newProduct.features}
                                        onChange={(e) => setNewProduct({ ...newProduct, features: e.target.value })}
                                        placeholder="Describe las características principales..."
                                        required
                                    />
                                </div>
                                <div className="form-actions">
                                    <button type="button" className="cancel-btn" onClick={() => setShowProductModal(false)}>
                                        {t('cancel')}
                                    </button>
                                    <button type="submit" className="send-btn" disabled={isCreatingProduct}>
                                        {isCreatingProduct ? t('creating') : t('enterProduct')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }


        </div >
    );
};

export default Carrito;
