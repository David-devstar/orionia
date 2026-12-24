import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import LanguageSelector from '../components/LanguageSelector';
import novaxLogo from '../assets/OrionIA.jpeg';
import './ServicioCliente.css';

const SvgIcon = ({ d, size = 20, className = "" }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d={d} />
    </svg>
);

export default function ServicioCliente() {
    const { t } = useLanguage();
    const { getCartCount, getFavoritesCount } = useCart();
    const navigate = useNavigate();

    const [messages, setMessages] = useState([]);
    const [botTyping, setBotTyping] = useState(false);

    useEffect(() => {
        setBotTyping(true);
        const timer = setTimeout(() => {
            setBotTyping(false);
            setMessages([{ 
                id: 1, 
                type: 'bot', 
                text: '¡Hola! Soy tu asistente de servicio al cliente. Por favor, selecciona una opción:', 
                options: [
                    { id: 1, label: 'Reclamo' },
                    { id: 2, label: 'Derecho de petición' },
                    { id: 3, label: 'Sugerencia' },
                    { id: 4, label: 'Consulta' },
                    { id: 5, label: 'Felicitaciones' }
                ],
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
            }]);
        }, 1500);
        return () => clearTimeout(timer);
    }, []);
    const [inputText, setInputText] = useState('');
    const [showAttachMenu, setShowAttachMenu] = useState(false);
    const [attachedFiles, setAttachedFiles] = useState([]);
    const fileInputRef = useRef(null);
    const [acceptType, setAcceptType] = useState('*/*');

    const handleFileSelect = (type) => {
        if (type === 'pdf') setAcceptType('application/pdf');
        else if (type === 'image') setAcceptType('image/jpeg, image/png');
        else if (type === 'video') setAcceptType('video/mp4');
        
        setShowAttachMenu(false);
        setTimeout(() => fileInputRef.current?.click(), 0);
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            const newAttachments = files.map(f => ({
                file: f,
                name: f.name,
                type: f.type.includes('pdf') ? 'pdf' : f.type.includes('image') ? 'image' : 'video',
                url: URL.createObjectURL(f)
            }));
            setAttachedFiles(prev => [...prev, ...newAttachments]);
        }
        e.target.value = null; // reset
    };

    const removeAttachment = (index) => {
        setAttachedFiles(prev => prev.filter((_, i) => i !== index));
    };

    // Session State
    const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
    const [userName, setUserName] = useState('');
    const [userPhoto, setUserPhoto] = useState(null);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showAppsMenu, setShowAppsMenu] = useState(false);

    const [history, setHistory] = useState([]);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [requestToDelete, setRequestToDelete] = useState(null);

    const handleDeleteClick = (id) => {
        setRequestToDelete(id);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = async () => {
        try {
            const res = await fetch(`http://localhost:8001/api/servicio-cliente/${requestToDelete}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('novax-auth-token')}` }
            });
            const result = await res.json();
            if (result.success) {
                fetchHistory();
            }
        } catch (error) {
            console.error('Error deleting request:', error);
        } finally {
            setShowDeleteModal(false);
            setRequestToDelete(null);
        }
    };

    const fetchHistory = async () => {
        try {
            // Petición segura con JWT para asegurar que solo se vean las del usuario
            const url = 'http://localhost:8001/api/servicio-cliente';
            const res = await fetch(url, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('novax-auth-token')}` }
            });
            const result = await res.json();
            if (result.success) {
                setHistory(result.data);
            }
        } catch (error) {
            console.error('Error fetching history:', error);
        }
    };

    // Tiempo real: Polling cada 3 segundos
    useEffect(() => {
        fetchHistory(); // Fetch inicial
        const intervalId = setInterval(fetchHistory, 3000);
        return () => clearInterval(intervalId);
    }, []);

    // Session check
    useEffect(() => {
        const checkSession = async () => {
            const token = localStorage.getItem('novax-auth-token');
            const userData = JSON.parse(localStorage.getItem('novax-user-data') || 'null');
            if (token && userData) {
                setIsUserLoggedIn(true);
                setUserName(userData.nombre_completo || '');
                try {
                    const res = await fetch('http://localhost:8001/api/personal-info', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (res.ok) {
                        const result = await res.json();
                        if (result.success && result.data?.foto_perfil) setUserPhoto(result.data.foto_perfil);
                    }
                } catch (e) { /* silent */ }
            }
        };
        checkSession();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('novax-auth-token');
        localStorage.removeItem('novax-user-data');
        navigate('/login');
    };

    const handleMenuNavigate = (path) => {
        setShowUserMenu(false);
        setShowAppsMenu(false);
        setTimeout(() => navigate(path), 0);
    };

    const [solicitudEnCurso, setSolicitudEnCurso] = useState(null);

    const handleSend = (textOverride = null) => {
        const textToSend = typeof textOverride === 'string' ? textOverride : (inputText || solicitudEnCurso || 'Consulta General');
        
        if (!textToSend.trim() && attachedFiles.length === 0) return;

        const userMsg = { 
            id: Date.now(), 
            type: 'user', 
            text: typeof textOverride === 'string' ? textOverride : inputText, 
            attachments: attachedFiles,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        };
        
        setMessages(prev => [...prev, userMsg]);
        
        if (typeof textOverride === 'string') {
            setSolicitudEnCurso(textOverride);
            setBotTyping(true);
            setTimeout(() => {
                setBotTyping(false);
                const botMsg = { id: Date.now() + 1, type: 'bot', text: `Has seleccionado "${textOverride}". Por favor, adjunte el o los archivos según la opción que escogió.`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
                setMessages(prev => [...prev, botMsg]);
            }, 1500);
            return;
        }

        // Save to Backend
        const sendToBackend = async () => {
            try {
                const formData = new FormData();
                formData.append('tipo_solicitud', textToSend);
                formData.append('nombre_solicitante', userName || 'Usuario Registrado');
                
                attachedFiles.forEach(att => {
                    formData.append('archivos', att.file);
                });

                const response = await fetch('http://localhost:8001/api/servicio-cliente', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('novax-auth-token')}` },
                    body: formData
                });
                const result = await response.json();
                
                fetchHistory(); // Refresh history
                
                let radicadoStr = '';
                if (result.success && result.data && result.data.Radicado) {
                    radicadoStr = ` Tu número de radicado es: ${result.data.Radicado}.`;
                }

                setBotTyping(false);
                const botMsg = { id: Date.now() + 1, type: 'bot', text: `Hemos recibido tu solicitud y archivos.${radicadoStr} Un asesor los revisará pronto para darte una respuesta.`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
                setMessages(prev => [...prev, botMsg]);
            } catch (error) {
                console.error('Error enviando solicitud:', error);
                setBotTyping(false);
            }
        };

        setInputText('');
        setAttachedFiles([]);
        setSolicitudEnCurso(null);
        setBotTyping(true);
        
        sendToBackend();
    };

    const handleOptionClick = (optionLabel) => {
        handleSend(optionLabel);
    };

    const totalSolicitudes = history.length;
    const pendientes = history.filter(req => req.Estado_Servicio === 'Pendiente').length;
    const resueltas = history.filter(req => req.Estado_Servicio === 'Resuelta' || req.Estado_Servicio === 'Completada').length;

    const stats = [
        { label: 'Total de Solicitudes', value: totalSolicitudes.toString(), icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', colorClass: 'icon-blue' },
        { label: 'Resueltas', value: resueltas.toString(), icon: 'M22 11.08V12a10 10 0 1 1-5.93-9.14 M22 4L12 14.01l-3-3', colorClass: 'icon-green' },
        { label: 'Pendientes', value: pendientes.toString(), icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', colorClass: 'icon-orange' },
        { label: 'Satisfacción', value: '98%', icon: 'M22 12h-4l-3 9L9 3l-3 9H2', colorClass: 'icon-purple' },
    ];

    return (
        <div className="sc-root">
            {/* Nav */}
            <nav style={{ display: 'flex', alignItems: 'center', height: '80px', minHeight: '80px', maxHeight: '80px', flexShrink: 0, overflow: 'visible', background: 'rgba(10,14,39,0.95)', borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '0 2rem', zIndex: 50, backdropFilter: 'blur(20px)', width: '100%' }}>

                {/* Apps Menu Button */}
                <button className="menu-button" onClick={() => setShowAppsMenu(!showAppsMenu)} style={{ marginRight: '1rem' }}>
                    <div className="menu-dots">
                        {[...Array(9)].map((_, i) => <div key={i} className="dot"></div>)}
                    </div>
                </button>

                {/* Logo */}
                <div onClick={() => navigate('/principal')} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', flexShrink: 0, minWidth: '180px' }}>
                    <div style={{ width: '40px', height: '40px', minWidth: '40px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
                        <img src={novaxLogo} alt="OrionIA" style={{ width: '40px', height: '40px', objectFit: 'cover', display: 'block' }} />
                    </div>
                    <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap' }}>OrionIA</span>
                </div>

                <div style={{ flex: 1 }}></div>

                {/* Acciones */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexShrink: 0, minWidth: '180px', justifyContent: 'flex-end' }}>
                    <LanguageSelector fixed={false} />
                    {isUserLoggedIn ? (
                        <div className="user-profile-nav-store" style={{ position: 'relative' }}>
                            <button onClick={(e) => { e.stopPropagation(); setShowUserMenu(!showUserMenu); }} className="user-avatar-btn-store">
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
                                        <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/store')}>
                                            <span className="menu-icon-mini">🛒</span>
                                            <span className="menu-label-mini">{t('tiendaOrionIA') || 'Tienda OrionIA'}</span>
                                            <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
                                                {getFavoritesCount() > 0 && <span className="mini-badge favorites">{getFavoritesCount()} ❤️</span>}
                                                {getCartCount() > 0 && <span className="mini-badge">{getCartCount()}</span>}
                                            </div>
                                        </button>
                                        <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/correo')}>
                                            <span className="menu-icon-mini">📧</span>
                                            <span className="menu-label-mini">{t('email') || 'Correo'}</span>
                                        </button>
                                    </div>

                                    <button onClick={handleLogout} className="user-menu-logout-store">
                                        <span className="logout-icon-mini">🚪</span> {t('logout') || 'Cerrar Sesión'}
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button className="mail-nav-login-btn" onClick={() => navigate('/login')}>{t('login') || 'Iniciar sesión'}</button>
                    )}
                </div>
            </nav>

            <header className="sc-header">
                <h1>Centro de Atención al Cliente</h1>
                <p>Estamos aquí para ayudarte las 24 horas del día</p>
            </header>

            <main className="sc-container">
                {/* Stats Section */}
                <div className="sc-stats-row">
                    {stats.map((stat, index) => (
                        <div key={index} className="sc-stat-card">
                            <div className="sc-stat-info">
                                <h3>{stat.label}</h3>
                                <p className="sc-stat-value">{stat.value}</p>
                            </div>
                            <div className="sc-stat-icon">
                                <SvgIcon d={stat.icon} size={24} className={stat.colorClass} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Grid */}
                <div className="sc-main-grid">
                    {/* Assistant Section */}
                    <section className="sc-section-card">
                        <div className="sc-section-header gradient-blue">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <SvgIcon d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" size={24} />
                                <div>
                                    <h2>Asistente Virtual</h2>
                                    <p>Siempre disponible para ayudarte</p>
                                </div>
                                <div style={{ marginLeft: 'auto' }}>
                                    <SvgIcon d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" size={20} className="icon-purple" />
                                </div>
                            </div>
                        </div>

                        <div className="sc-chat-body" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {messages.map((msg, index) => (
                                <div key={msg.id} className={`sc-chat-msg ${msg.type}`} style={{ animation: 'fadeInUp 0.4s ease forwards', display: 'flex', justifyContent: msg.type === 'user' ? 'flex-end' : 'flex-start' }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', maxWidth: '85%', flexDirection: msg.type === 'user' ? 'row-reverse' : 'row' }}>
                                        {msg.type === 'bot' && (
                                            <div style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 10px rgba(79, 70, 229, 0.3)' }}>
                                                <SvgIcon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 12l2 2 4-4" size={16} style={{ color: 'white' }} />
                                            </div>
                                        )}
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: msg.type === 'user' ? 'flex-end' : 'flex-start' }}>
                                            <div style={{ 
                                                background: msg.type === 'bot' ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #3b82f6, #2563eb)',
                                                border: msg.type === 'bot' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                                                padding: '12px 16px',
                                                borderRadius: msg.type === 'bot' ? '0 12px 12px 12px' : '12px 0 12px 12px',
                                                color: '#e2e8f0',
                                                fontSize: '0.95rem',
                                                lineHeight: '1.5',
                                                boxShadow: msg.type === 'user' ? '0 4px 10px rgba(37, 99, 235, 0.2)' : 'none',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '8px'
                                            }}>
                                                {msg.text && <div>{msg.text}</div>}
                                                {msg.attachments && msg.attachments.length > 0 && (
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: msg.text ? '8px' : '0' }}>
                                                        {msg.attachments.map((att, i) => (
                                                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(0,0,0,0.2)', padding: '6px 10px', borderRadius: '6px', fontSize: '0.8rem' }}>
                                                                {att.type === 'pdf' && <SvgIcon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" size={14} style={{ color: '#fca5a5' }} />}
                                                                {att.type === 'image' && <SvgIcon d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z" size={14} style={{ color: '#93c5fd' }} />}
                                                                {att.type === 'video' && <SvgIcon d="M23 7l-7 5 7 5V7z M14 5H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" size={14} style={{ color: '#d8b4fe' }} />}
                                                                <span style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{att.name}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                            {msg.options && (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px', width: '100%' }}>
                                                    {msg.options.map((opt, i) => (
                                                        <button 
                                                            key={opt.id}
                                                            onClick={() => handleOptionClick(opt.label)}
                                                            style={{
                                                                background: 'rgba(99, 102, 241, 0.1)',
                                                                border: '1px solid rgba(99, 102, 241, 0.3)',
                                                                padding: '10px 16px',
                                                                borderRadius: '8px',
                                                                color: '#818cf8',
                                                                fontSize: '0.9rem',
                                                                fontWeight: '500',
                                                                cursor: 'pointer',
                                                                textAlign: 'left',
                                                                display: 'flex',
                                                                justifyContent: 'space-between',
                                                                alignItems: 'center',
                                                                transition: 'all 0.2s ease',
                                                                animation: `fadeInUp 0.3s ease forwards ${0.3 + (i * 0.1)}s`,
                                                                opacity: 0,
                                                                transform: 'translateY(10px)'
                                                            }}
                                                            onMouseEnter={(e) => {
                                                                e.currentTarget.style.background = 'rgba(99, 102, 241, 0.2)';
                                                                e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.5)';
                                                                e.currentTarget.style.transform = 'translateY(-2px)';
                                                            }}
                                                            onMouseLeave={(e) => {
                                                                e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)';
                                                                e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.3)';
                                                                e.currentTarget.style.transform = 'translateY(0)';
                                                            }}
                                                        >
                                                            <span>{opt.label}</span>
                                                            <span style={{ fontSize: '0.8rem', background: 'rgba(99,102,241,0.2)', padding: '2px 8px', borderRadius: '12px' }}>Opción {opt.id}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                            <div className="sc-msg-time" style={{ marginTop: '6px', fontSize: '0.75rem', color: '#64748b' }}>
                                                {msg.time}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {botTyping && (
                                <div className="sc-chat-msg bot" style={{ animation: 'fadeIn 0.3s ease' }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                        <div style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 10px rgba(79, 70, 229, 0.3)' }}>
                                            <SvgIcon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 12l2 2 4-4" size={16} style={{ color: 'white' }} />
                                        </div>
                                        <div style={{ 
                                            background: 'rgba(255,255,255,0.05)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            padding: '14px 20px',
                                            borderRadius: '0 12px 12px 12px',
                                            display: 'flex',
                                            gap: '6px',
                                            width: 'fit-content'
                                        }}>
                                            <div className="typing-dot" style={{ width: '6px', height: '6px', background: '#818cf8', borderRadius: '50%', animation: 'typingBounce 1.4s infinite ease-in-out both' }}></div>
                                            <div className="typing-dot" style={{ width: '6px', height: '6px', background: '#818cf8', borderRadius: '50%', animation: 'typingBounce 1.4s infinite ease-in-out both', animationDelay: '0.2s' }}></div>
                                            <div className="typing-dot" style={{ width: '6px', height: '6px', background: '#818cf8', borderRadius: '50%', animation: 'typingBounce 1.4s infinite ease-in-out both', animationDelay: '0.4s' }}></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <style>{`
                                @keyframes typingBounce {
                                    0%, 80%, 100% { transform: scale(0); opacity: 0.5; }
                                    40% { transform: scale(1); opacity: 1; }
                                }
                                @keyframes fadeInUp {
                                    from { opacity: 0; transform: translateY(15px); }
                                    to { opacity: 1; transform: translateY(0); }
                                }
                                @keyframes fadeIn {
                                    from { opacity: 0; }
                                    to { opacity: 1; }
                                }
                            `}</style>
                        </div>

                        <div className="sc-chat-input-area" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {attachedFiles.length > 0 && (
                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', padding: '0 10px' }}>
                                    {attachedFiles.map((file, i) => (
                                        <div key={i} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '8px', color: '#e2e8f0', fontSize: '0.85rem' }}>
                                            {file.type === 'pdf' && <SvgIcon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" size={14} style={{ color: '#ef4444' }} />}
                                            {file.type === 'image' && <SvgIcon d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z" size={14} style={{ color: '#3b82f6' }} />}
                                            {file.type === 'video' && <SvgIcon d="M23 7l-7 5 7 5V7z M14 5H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" size={14} style={{ color: '#a855f7' }} />}
                                            <span style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                                            <button onClick={() => removeAttachment(i)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', padding: '2px' }} title="Eliminar archivo">
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="sc-input-wrapper" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    style={{ display: 'none' }} 
                                    accept={acceptType} 
                                    multiple 
                                    onChange={handleFileChange} 
                                />
                                <input
                                    type="text"
                                    placeholder="Escribe tu mensaje..."
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    style={{ flex: 1 }}
                                />
                                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                    <button
                                        className="sc-attach-btn"
                                        onClick={() => setShowAttachMenu(!showAttachMenu)}
                                        style={{
                                            background: 'rgba(255,255,255,0.05)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            color: '#e2e8f0',
                                            borderRadius: '50%',
                                            width: '36px',
                                            height: '36px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            marginRight: '10px',
                                            transition: 'all 0.3s ease',
                                            transform: showAttachMenu ? 'rotate(45deg)' : 'rotate(0deg)'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                    >
                                        <SvgIcon d="M12 5v14M5 12h14" size={20} />
                                    </button>
                                    
                                    {showAttachMenu && (
                                        <div style={{
                                            position: 'absolute',
                                            bottom: '100%',
                                            right: '46px',
                                            marginBottom: '12px',
                                            background: 'rgba(15, 23, 42, 0.95)',
                                            backdropFilter: 'blur(16px)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            borderRadius: '12px',
                                            padding: '8px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '4px',
                                            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.3)',
                                            minWidth: '180px',
                                            zIndex: 100
                                        }}>
                                            <button style={{ background: 'transparent', border: 'none', color: '#e2e8f0', padding: '10px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', textAlign: 'left', transition: 'background 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'} onClick={() => handleFileSelect('pdf')}>
                                                <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '6px', borderRadius: '6px', display: 'flex' }}>
                                                    <SvgIcon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8" size={16} style={{ color: '#ef4444' }} />
                                                </div>
                                                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Documento PDF</span>
                                            </button>
                                            <button style={{ background: 'transparent', border: 'none', color: '#e2e8f0', padding: '10px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', textAlign: 'left', transition: 'background 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'} onClick={() => handleFileSelect('image')}>
                                                <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '6px', borderRadius: '6px', display: 'flex' }}>
                                                    <SvgIcon d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z M21 15l-5-5L5 21 M9 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" size={16} style={{ color: '#3b82f6' }} />
                                                </div>
                                                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Imagen JPE</span>
                                            </button>
                                            <button style={{ background: 'transparent', border: 'none', color: '#e2e8f0', padding: '10px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', textAlign: 'left', transition: 'background 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'} onClick={() => handleFileSelect('video')}>
                                                <div style={{ background: 'rgba(168, 85, 247, 0.1)', padding: '6px', borderRadius: '6px', display: 'flex' }}>
                                                    <SvgIcon d="M23 7l-7 5 7 5V7z M14 5H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" size={16} style={{ color: '#a855f7' }} />
                                                </div>
                                                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Vídeo mp4</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <button className="sc-send-btn" onClick={handleSend}>
                                    <SvgIcon d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" size={18} />
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* History Section */}
                    <section className="sc-section-card">
                        <div className="sc-section-header">
                            <h2>Historial de Solicitudes</h2>
                            <p>Seguimiento en tiempo real de tus peticiones</p>
                        </div>

                        <div className="sc-history-body">
                            {(!Array.isArray(history) || history.length === 0) ? (
                                <div className="sc-empty-state" style={{ textAlign: 'center', color: '#94a3b8', padding: '40px 0' }}>
                                    <div className="sc-empty-icon" style={{ fontSize: '3rem', marginBottom: '15px' }}>📂</div>
                                    <p>No hay solicitudes registradas aún</p>
                                </div>
                            ) : (
                                history.map((req) => {
                                    let archivosParsed = [];
                                    try {
                                        if (req.Archivo) {
                                            const parsed = JSON.parse(req.Archivo);
                                            if (Array.isArray(parsed)) archivosParsed = parsed;
                                        }
                                    } catch (e) {}

                                    return (
                                        <div key={req.Id_ServicioCliente} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', transition: 'all 0.3s ease' }} onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.transform = 'translateY(-2px)'; }} onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '6px', borderRadius: '8px' }}>
                                                        <SvgIcon d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" size={16} style={{ color: '#60a5fa' }} />
                                                    </div>
                                                    <span style={{ fontWeight: '600', color: '#e2e8f0', fontSize: '1.05rem' }}>{req.Tipo_Solicitud}</span>
                                                    <span style={{ fontSize: '0.85rem', color: '#94a3b8', marginLeft: '6px' }}>por {req.Nombre_Solicitante}</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <span style={{ background: 'rgba(234, 179, 8, 0.1)', color: '#facc15', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', border: '1px solid rgba(234, 179, 8, 0.2)' }}>
                                                        {req.Estado_Servicio}
                                                    </span>
                                                    <button className="sc-delete-btn" title="Eliminar solicitud" onClick={() => handleDeleteClick(req.Id_ServicioCliente)}>
                                                        <SvgIcon d="M18 6L6 18M6 6l12 12" size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            {archivosParsed.length > 0 && (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
                                                    {archivosParsed.map((att, i) => {
                                                        const isPdf = att?.mimetype?.includes('pdf');
                                                        const isImage = att?.mimetype?.includes('image');
                                                        const isVideo = att?.mimetype?.includes('video');
                                                        return (
                                                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(0,0,0,0.3)', padding: '6px 10px', borderRadius: '6px', fontSize: '0.85rem', color: '#cbd5e1' }}>
                                                                {isPdf && <SvgIcon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" size={14} style={{ color: '#fca5a5' }} />}
                                                                {isImage && <SvgIcon d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z" size={14} style={{ color: '#93c5fd' }} />}
                                                                {isVideo && <SvgIcon d="M23 7l-7 5 7 5V7z M14 5H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" size={14} style={{ color: '#d8b4fe' }} />}
                                                                {!isPdf && !isImage && !isVideo && <SvgIcon d="M12 5v14M5 12h14" size={14} style={{ color: '#cbd5e1' }} />}
                                                                <span style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{att?.name || 'Archivo Adjunto'}</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                            
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: '0.8rem', color: '#94a3b8' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><SvgIcon d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" size={14} /> {req.Fecha_Servicio ? new Date(req.Fecha_Servicio).toLocaleDateString() : ''}</span>
                                                    {req.Radicado && (
                                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#cbd5e1' }}><SvgIcon d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" size={14} /> Radicado: {req.Radicado}</span>
                                                    )}
                                                </div>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><SvgIcon d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" size={14} /> {req.Hora_Servicio}</span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                </div>
            </main>

            <footer className="sc-footer">
                <p>Atención al cliente profesional - Disponible 24/7</p>
            </footer>

            {showDeleteModal && (
                <div className="sc-modal-overlay">
                    <div className="sc-modal-card">
                        <div className="sc-modal-icon">
                            <SvgIcon d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" size={32} />
                        </div>
                        <h3 className="sc-modal-title">¿Eliminar solicitud?</h3>
                        <p className="sc-modal-text">¿Estás seguro de que deseas eliminar esta solicitud? Esta acción no se puede deshacer.</p>
                        <div className="sc-modal-buttons">
                            <button className="sc-btn-cancel" onClick={() => setShowDeleteModal(false)}>Cancelar</button>
                            <button className="sc-btn-confirm" onClick={handleDeleteConfirm}>Eliminar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
