import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import LanguageSelector from '../components/LanguageSelector';
import novaxLogo from '../assets/OrionIA.jpeg';
import '../Carrito/Carrito.css';
import './descripcion.css';

const DescripcionProducto = () => {
    const { t } = useLanguage();
    const { addToCart, toggleFavorite, favorites } = useCart();
    const navigate = useNavigate();
    const location = useLocation();
    
    // Fallback if accessed directly without state
    const product = location.state?.product;
    
    const [currentSlide, setCurrentSlide] = useState(0);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
    const [userName, setUserName] = useState('');
    const [userPhoto, setUserPhoto] = useState(null);

    useEffect(() => {
        if (!product) {
            navigate('/store');
        }
    }, [product, navigate]);

    useEffect(() => {
        const token = localStorage.getItem('novax-auth-token');
        const userData = JSON.parse(localStorage.getItem('novax-user-data') || 'null');
        
        if (token && userData) {
            setIsUserLoggedIn(true);
            setUserName(userData.nombre_completo || '');
            
            // Fetch photo from backend using JWT
            const fetchPhoto = async () => {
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
                            localStorage.setItem('novax-profile-photo', result.data.foto_perfil);
                        } else {
                            setUserPhoto(null);
                        }
                    }
                } catch (error) {
                    console.error("Error fetching user photo:", error);
                    const photo = localStorage.getItem('novax-profile-photo');
                    if (photo) setUserPhoto(photo);
                }
            };
            fetchPhoto();
        }
        
        const handleClickOutside = (event) => {
            if (showUserMenu && !event.target.closest('.user-profile-nav-store') && !event.target.closest('.user-menu-dropdown-store')) {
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
        localStorage.removeItem('novax-profile-photo');
        setIsUserLoggedIn(false);
        navigate('/home');
    };

    const handleMenuNavigate = (path) => {
        setShowUserMenu(false);
        navigate(path);
    };

    if (!product) return null;

    const renderProductVisual = (visualType) => {
        if (visualType && (visualType.startsWith('http') || visualType.startsWith('data:image'))) {
            return <img src={visualType} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
        }
        
        // Simulating the existing CSS visuals from Carrito.jsx if not an image
        switch (visualType) {
            case 'headset':
                return (
                    <div className="desc-visual-wrapper">
                        <div style={{ width: '100px', height: '120px', border: '15px solid #00f2fe', borderRadius: '40px', position: 'relative' }}></div>
                    </div>
                );
            case 'watch':
                return (
                    <div className="desc-visual-wrapper">
                         <div style={{ width: '100px', height: '100px', background: '#4facfe', borderRadius: '20px' }}></div>
                    </div>
                );
            case 'hub':
                return (
                    <div className="desc-visual-wrapper">
                        <div style={{ width: '120px', height: '60px', background: '#333', borderRadius: '10px' }}></div>
                    </div>
                );
            default:
                return <div className="desc-visual-wrapper" style={{ fontSize: '3rem' }}>🚀</div>;
        }
    };

    const slides = [
        renderProductVisual(product.visual),
        renderProductVisual(product.visual) // duplicated for lateral transition demo
    ];

    const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
    const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));

    const handleAddFavorite = async () => {
        const isFav = favorites.some(fav => String(fav.id) === String(product.id));
        if (!isFav) {
            await toggleFavorite(product);
        }
        navigate('/store', { state: { activeTab: 'favoritos' } });
    };

    const convertPrice = (priceStr) => {
        // Mock currency converter matching the app's basic behavior if needed
        return priceStr;
    };

    const relatedProducts = [
        {
            id: 'r1',
            badge: 'MÁS VENDIDO',
            badgeColor: 'cyan',
            title: 'Quantum Headset',
            categoryText: 'CANCELACIÓN ACTIVA DE RUIDO CON IA',
            rating: 4.9,
            reviews: 2917,
            price: 299,
            originalPrice: 399,
            features: [
                'Cancelación activa de ruido con IA',
                'Audio espacial 3D inmersivo',
                '30 horas de batería continua',
                'Bluetooth 5.3 multidevice'
            ],
            imageClass: 'headset-related' // Will use CSS shape for now
        },
        {
            id: 'r2',
            badge: 'NUEVO',
            badgeColor: 'purple',
            title: 'Aero Buds Pro',
            categoryText: 'TRUE WIRELESS CON AJUSTE PERFECTO',
            rating: 4.8,
            reviews: 1223,
            price: 149,
            originalPrice: 199,
            features: [
                'ANC Híbrido + modo transparencia',
                '8h + 32h con estuche de carga',
                'Resistencia al agua IPX5',
                'Multipoint Bluetooth 5.2'
            ],
            imageClass: 'buds-related'
        },
        {
            id: 'r3',
            badge: 'PRO',
            badgeColor: 'yellow',
            title: 'Studio Monitor X',
            categoryText: 'PRECISIÓN PROFESIONAL PARA ESTUDIO',
            rating: 4.8,
            reviews: 192,
            price: 449,
            originalPrice: 549,
            features: [
                'Drivers planares magnéticos 50mm',
                'Certificación Hi-Res Audio',
                'Cable desmontable OCC',
                'Respuesta 10Hz-40kHz plana'
            ],
            imageClass: 'monitor-related'
        },
        {
            id: 'r4',
            badge: 'OFERTA',
            badgeColor: 'red',
            title: 'Sport Pulse',
            categoryText: 'DISEÑADO PARA IR AL LÍMITE CONTIGO',
            rating: 4.7,
            reviews: 3201,
            price: 99,
            originalPrice: 130,
            features: [
                'Resistencia al agua IP68',
                'Carga rápida: 10 min = 3 horas',
                '12 horas de reproducción continua',
                'Modo ambiente para deporte seguro'
            ],
            imageClass: 'sport-related'
        }
    ];

    return (
        <div className="descripcion-page-wrapper">
            {/* Nav Menu */}
            <nav className="store-top-nav">
                <div className="nav-content-unified">
                    {/* Logo Section */}
                    <div className="nav-logo" onClick={() => navigate('/principal')}>
                        <div className="logo-icon-small">
                            <img src={novaxLogo} alt="OrionIA Logo" className="nav-logo-image" />
                        </div>
                        <span className="logo-text">OrionIA</span>
                    </div>

                    <div className="nav-links">
                        {/* Pestañas eliminadas */}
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
                                                <span className="user-role-menu-store">{t('orioniaMember') || 'MIEMBRO DE ORIONIA'}</span>
                                            </div>
                                        </div>

                                        <div className="user-menu-list-store">
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/principal')}>
                                                <span className="menu-icon-mini">🚀</span>
                                                <span className="menu-label-mini">{t('principal') || 'Principal'}</span>
                                            </button>
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/profile')}>
                                                <span className="menu-icon-mini">👤</span>
                                                <span className="menu-label-mini">{t('myAccount') || 'Mi Cuenta'}</span>
                                            </button>
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/splash')}>
                                                <span className="menu-icon-mini">🏠</span>
                                                <span className="menu-label-mini">{t('platformNovax') || 'Plataforma OrionIA'}</span>
                                            </button>
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/ServicioCliente')}>
                                                <span className="menu-icon-mini">🎧</span>
                                                <span className="menu-label-mini">{t('customerService') || 'Servicio al Cliente'}</span>
                                            </button>
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/correo')}>
                                                <span className="menu-icon-mini">📧</span>
                                                <span className="menu-label-mini">{t('email') || 'Email'}</span>
                                            </button>
                                            <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/store')}>
                                                <span className="menu-icon-mini">🛒</span>
                                                <span className="menu-label-mini">{t('tiendaOrionIA') || 'Tienda OrionIA'}</span>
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

            {/* Main Content */}
            <main className="desc-main-content">
                {/* Visual / Carousel Section */}
                <section className="desc-visual-section">
                    <div className="desc-carousel-container">
                        <div 
                            className="desc-carousel-track" 
                            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                        >
                            {slides.map((slideContent, index) => (
                                <div className="desc-carousel-slide" key={index}>
                                    {slideContent}
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    {/* Carousel Controls */}
                    <button className="desc-carousel-btn prev" onClick={prevSlide}>❮</button>
                    <button className="desc-carousel-btn next" onClick={nextSlide}>❯</button>
                    <div className="desc-carousel-controls">
                        {slides.map((_, index) => (
                            <button 
                                key={index} 
                                className={`desc-carousel-dot ${index === currentSlide ? 'active' : ''}`}
                                onClick={() => setCurrentSlide(index)}
                            />
                        ))}
                    </div>
                </section>

                {/* Information Section */}
                <section className="desc-info-section">
                    <div className="desc-category">{product.category || 'Producto Premium'}</div>
                    <h1 className="desc-title">{product.name}</h1>
                    
                    <div className="desc-price-container">
                        <span className="desc-price">{convertPrice(product.price)}</span>
                    </div>

                    <p className="desc-description">
                        {product.description || 'Experimenta la mejor tecnología con OrionIA.'}
                    </p>

                    <h3 className="desc-features-title">{t('features') || 'Beneficios y Características'}</h3>
                    <ul className="desc-features-list">
                        {product.features && product.features.length > 0 ? (
                            product.features.map((feature, idx) => (
                                <li key={idx} className="desc-feature-item">
                                    <span className="desc-feature-icon">✨</span>
                                    <span>{feature}</span>
                                </li>
                            ))
                        ) : (
                            <li className="desc-feature-item">
                                <span className="desc-feature-icon">✨</span>
                                <span>Calidad superior garantizada</span>
                            </li>
                        )}
                    </ul>

                    <div className="desc-actions">
                        <button className="desc-btn desc-btn-secondary" onClick={handleAddFavorite}>
                            Agregar
                        </button>
                        <button className="desc-btn desc-btn-primary" onClick={() => {
                            addToCart(product);
                            navigate('/pago');
                        }}>
                            {t('buyNow') || 'Comprar Ahora'}
                        </button>
                    </div>
                </section>
            </main>

            {/* Related Products Section */}
            <section className="related-products-section">
                <div className="related-header">
                    <span className="related-subtitle">TODA LA COLECCIÓN</span>
                    <h2 className="related-title">Nuestros productos</h2>
                    <p className="related-description">
                        Cada modelo muestra sus beneficios. Imagen y precio real. Sin letras pequeñas.
                    </p>
                </div>

                <div className="related-cards-grid">
                    {relatedProducts.map((prod) => (
                        <div key={prod.id} className={`related-card theme-${prod.badgeColor}`}>
                            <div className="related-image-container">
                                <span className={`related-badge badge-${prod.badgeColor}`}>{prod.badge}</span>
                                <div className={`related-visual ${prod.imageClass}`}></div>
                            </div>
                            
                            <div className="related-card-content">
                                <p className={`related-category-text text-${prod.badgeColor}`}>
                                    {prod.categoryText}
                                </p>
                                <h3 className="related-product-title">{prod.title}</h3>
                                
                                <div className="related-rating">
                                    <span className="stars">★★★★★</span>
                                    <span className="rating-score">{prod.rating}</span>
                                    <span className="rating-reviews">({prod.reviews})</span>
                                </div>

                                <div className="related-features">
                                    <span className="related-features-title">BENEFICIOS INCLUIDOS</span>
                                    <ul className="related-features-list">
                                        {prod.features.map((feat, idx) => (
                                            <li key={idx}>
                                                <span className={`feat-icon icon-${prod.badgeColor}`}>✦</span>
                                                {feat}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="related-price-action">
                                    <div className="related-price-info">
                                        <div className="related-price">
                                            <span className="current-price">${prod.price}</span>
                                            <span className="original-price">${prod.originalPrice}</span>
                                        </div>
                                        <div className={`related-savings save-${prod.badgeColor}`}>
                                            Ahorras ${prod.originalPrice - prod.price}
                                        </div>
                                    </div>
                                    
                                    <button className={`related-add-btn btn-${prod.badgeColor}`}>
                                        🛒 AÑADIR AL CARRITO
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Footer */}
            <footer className="desc-footer">
                <div className="desc-footer-content">
                    <div className="footer-logo">
                        <img src={novaxLogo} alt="OrionIA Logo" className="footer-logo-img"/>
                        <span>OrionIA</span>
                    </div>
                    <div className="footer-copyright">
                        © 2026 OrionIA. Todos los derechos reservados.
                    </div>
                    <div className="footer-links">
                        <a href="#">Privacidad</a>
                        <a href="#">Términos</a>
                        <a href="#">Contacto</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default DescripcionProducto;
