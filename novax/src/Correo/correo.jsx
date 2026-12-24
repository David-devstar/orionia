import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import LanguageSelector from '../components/LanguageSelector';
import novaxLogo from '../assets/OrionIA.jpeg';
import './correo.css';

const FOLDERS = [
    { id: 'inbox', icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z', label: 'Bandeja de entrada', count: 12 },
    { id: 'starred', icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z', label: 'Destacados', count: 3 },
    { id: 'snoozed', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', label: 'Pospuestos', count: 0 },
    { id: 'sent', icon: 'M12 19l9 2-9-18-9 18 9-2zm0 0v-8', label: 'Enviados', count: 0 },
    { id: 'drafts', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z', label: 'Borradores', count: 2 },
    { id: 'archived', icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8l1 12a2 2 0 002 2h8a2 2 0 002-2l1-12M10 12a1 1 0 102 0 1 1 0 00-2 0', label: 'Archivados', count: 0 },
    { id: 'trash', icon: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16', label: 'Papelera', count: 0 },
];

const DEFAULT_LABELS = [
    { id: 'servicios', color: '#3b82f6', label: 'Servicios' },
    { id: 'productos', color: '#10b981', label: 'Productos' },
    { id: 'tienda', color: '#ef4444', label: 'Tienda' },
];

const DEFAULT_TABS = ['Servicios', 'Productos', 'Tienda'];

const EMAILS = [];

const SvgIcon = ({ d, size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
    </svg>
);

export default function Correo() {
    const navigate = useNavigate();
    // Navegación de menú: cerrar menú y navegar
    const handleMenuNavigate = (path) => {
        setShowUserMenu(false);
        setTimeout(() => navigate(path), 0);
    };
    const { t } = useLanguage();
    const { getCartCount, getFavoritesCount } = useCart();
    const [activeFolder, setActiveFolder] = useState('inbox');
    const [activeTab, setActiveTab] = useState('Servicios');
    const [selectedEmail, setSelectedEmail] = useState(null);
    const [checkedIds, setCheckedIds] = useState([]);
    const [emails, setEmails] = useState(EMAILS);
    const [search, setSearch] = useState('');
    const [searchChip, setSearchChip] = useState('');
    const [showCompose, setShowCompose] = useState(false);
    const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
    const [userName, setUserName] = useState('');
    const [userPhoto, setUserPhoto] = useState(null);
    const [showUserMenu, setShowUserMenu] = useState(false);
    
    // Compose Form State
    const [composeData, setComposeData] = useState({ destino: '', asunto: '', categoria: '', descripcion: '' });
    const [composeImagen, setComposeImagen] = useState(null);
    const [composeArchivo, setComposeArchivo] = useState(null);
    const [isSending, setIsSending] = useState(false);
    const [labels, setLabels] = useState(() => {
        const saved = localStorage.getItem('novax-mail-labels');
        return saved ? JSON.parse(saved) : DEFAULT_LABELS;
    });
    const [tabs, setTabs] = useState(() => {
        const saved = localStorage.getItem('novax-mail-tabs');
        return saved ? JSON.parse(saved) : DEFAULT_TABS;
    });
    const [showLabelInput, setShowLabelInput] = useState(false);
    const [newLabelName, setNewLabelName] = useState('');
    const [counts, setCounts] = useState({ inbox: 0, starred: 0, sent: 0, drafts: 0, archived: 0, trash: 0 });
    const [isLabelsOpen, setIsLabelsOpen] = useState(true);

    const fetchEmails = async (folder) => {
        try {
            const token = localStorage.getItem('novax-auth-token');
            const res = await fetch(`http://localhost:8001/api/correo?folder=${folder}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const result = await res.json();
                if (result.success) {
                    const mapped = result.data.map(e => {
                        const date = new Date(e.created_at);
                        const now = new Date();
                        const timeStr = date.toDateString() === now.toDateString() 
                            ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
                            : date.toLocaleDateString([], { day: '2-digit', month: 'short' });

                        return {
                            id: e.Id_Correo,
                            from: e.Remitente,
                            subject: e.Asunto,
                            preview: e.Descripcion,
                            time: timeStr,
                            read: e.Leido,
                            starred: e.EsDestacado,
                            folder: e.EsPapelera ? 'trash' : (e.EsArchivado ? 'archived' : (e.EsBorrador ? 'drafts' : 'inbox')),
                            tab: e.Categoria,
                            tag: labels.find(l => l.label === e.Categoria) || null,
                            imagen: e.Imagen,
                            archivo: e.Archivo
                        };
                    });
                    setEmails(mapped);
                }
            }
        } catch (e) {
            console.error('Error fetching emails:', e);
        }
    };

    const fetchCounts = async () => {
        try {
            const token = localStorage.getItem('novax-auth-token');
            const res = await fetch('http://localhost:8001/api/correo/counts', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const result = await res.json();
                if (result.success) {
                    setCounts(result.data);
                }
            }
        } catch (e) {
            console.error('Error fetching counts:', e);
        }
    };

    const handleComposeChange = (e) => {
        const { name, value } = e.target;
        setComposeData(prev => ({ ...prev, [name]: value }));
    };

    const handleSendEmail = async (e) => {
        e.preventDefault();
        if (!composeData.destino || !composeData.asunto) {
            alert('Destino y Asunto son requeridos');
            return;
        }
        setIsSending(true);
        try {
            const formData = new FormData();
            formData.append('destino', composeData.destino);
            formData.append('asunto', composeData.asunto);
            formData.append('categoria', composeData.categoria);
            formData.append('descripcion', composeData.descripcion);
            if (composeImagen) formData.append('imagen', composeImagen);
            if (composeArchivo) formData.append('archivo', composeArchivo);

            const token = localStorage.getItem('novax-auth-token');
            const res = await fetch('http://localhost:8001/api/correo', {
                method: 'POST',
                headers: {
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: formData
            });

            const result = await res.json();
            if (result.success) {
                alert('Correo enviado exitosamente.');
                setShowCompose(false);
                setComposeData({ destino: '', asunto: '', categoria: '', descripcion: '' });
                setComposeImagen(null);
                setComposeArchivo(null);
                fetchCounts(); // Actualizar conteos
            } else {
                alert(result.message || 'Error al enviar correo.');
            }
        } catch (error) {
            console.error(error);
            alert('Error al conectar con el servidor.');
        } finally {
            setIsSending(false);
        }
    };

    // Lock body scroll
    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prev;
            document.documentElement.style.overflow = '';
        };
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
        fetchCounts(); 
        fetchEmails(activeFolder);
    }, [activeFolder]);

    // Close user menu on outside click
    useEffect(() => {
        const handler = (e) => {
            if (showUserMenu && !e.target.closest('.user-profile-nav-store')) setShowUserMenu(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [showUserMenu]);

    const handleLogout = () => {
        localStorage.removeItem('novax-auth-token');
        localStorage.removeItem('novax-user-data');
        navigate('/login');
    };

    const effectiveSearch = searchChip || search;
    const visibleEmails = emails.filter(e => {
        const matchTab = (activeFolder === 'inbox' && activeTab) ? e.tab === activeTab : true;
        const matchSearch = effectiveSearch === '' ||
            e.from.toLowerCase().includes(effectiveSearch.toLowerCase()) ||
            e.subject.toLowerCase().includes(effectiveSearch.toLowerCase());
        return matchTab && matchSearch;
    });

    const toggleStar = (id, ev) => {
        ev.stopPropagation();
        setEmails(prev => prev.map(e => e.id === id ? { ...e, starred: !e.starred } : e));
    };

    const toggleCheck = (id, ev) => {
        ev.stopPropagation();
        setCheckedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const openEmail = (email) => {
        setSelectedEmail(email);
        setEmails(prev => prev.map(e => e.id === email.id ? { ...e, read: true } : e));
    };

    const handleDeleteEmail = async (id, ev) => {
        ev.stopPropagation();
        try {
            const token = localStorage.getItem('novax-auth-token');
            const res = await fetch(`http://localhost:8001/api/correo/${id}/trash`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const result = await res.json();
                if (result.success) {
                    fetchCounts();
                    fetchEmails(activeFolder);
                    setCheckedIds(prev => prev.filter(x => x !== id));
                } else {
                    alert(result.message || 'Error al eliminar correo.');
                }
            }
        } catch (e) {
            console.error('Error deleting email:', e);
            alert('Error al conectar con el servidor.');
        }
    };

    const handleAddLabel = (e) => {
        if (e) e.preventDefault();
        if (!newLabelName.trim()) return;

        const newId = newLabelName.toLowerCase().replace(/\s+/g, '-');
        
        // Colores vibrantes para nuevas etiquetas
        const presetColors = ['#8b5cf6', '#ec4899', '#f59e0b', '#06b6d4', '#84cc16'];
        const randomColor = presetColors[labels.length % presetColors.length];

        const newLabel = {
            id: newId,
            color: randomColor,
            label: newLabelName.trim()
        };

        const updatedLabels = [...labels, newLabel];
        const updatedTabs = [...tabs, newLabelName.trim()];

        setLabels(updatedLabels);
        setTabs(updatedTabs);
        localStorage.setItem('novax-mail-labels', JSON.stringify(updatedLabels));
        localStorage.setItem('novax-mail-tabs', JSON.stringify(updatedTabs));
        
        setNewLabelName('');
        setShowLabelInput(false);
    };

    const handleDeleteLabel = (labelId) => {
        const labelToDelete = labels.find(l => l.id === labelId);
        if (!labelToDelete) return;

        const newLabels = labels.filter(l => l.id !== labelId);
        setLabels(newLabels);
        localStorage.setItem('novax-mail-labels', JSON.stringify(newLabels));

        const newTabs = tabs.filter(t => t !== labelToDelete.label);
        setTabs(newTabs);
        localStorage.setItem('novax-mail-tabs', JSON.stringify(newTabs));
        
        // Si la pestaña activa era la que se eliminó, volver a 'Servicios'
        if (activeTab === labelToDelete.label) {
            setActiveTab('Servicios');
        }
    };

    return (
        <div className="mail-root">
            {/* Nav */}
            <nav style={{ display: 'flex', alignItems: 'center', height: '80px', minHeight: '80px', maxHeight: '80px', flexShrink: 0, overflow: 'visible', background: 'rgba(10,14,39,0.95)', borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '0 2rem', zIndex: 50, backdropFilter: 'blur(20px)', width: '100%' }}>
                {/* Logo */}
                <div onClick={() => navigate('/principal')} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', flexShrink: 0, minWidth: '180px' }}>
                    <div style={{ width: '40px', height: '40px', minWidth: '40px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
                        <img src={novaxLogo} alt="OrionIA" style={{ width: '40px', height: '40px', objectFit: 'cover', display: 'block' }} />
                    </div>
                    <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap' }}>OrionIA</span>
                </div>

                {/* Buscador central */}
                <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '0 2rem' }}>
                    <div className="mail-search-bar">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0, marginLeft: '14px' }}>
                            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                        </svg>
                        {searchChip ? (
                            <div className="mail-search-chip" style={{ display: 'flex', alignItems: 'center', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '4px 10px', borderRadius: '15px', fontSize: '0.85rem', gap: '6px', marginLeft: '8px', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                                <span>{searchChip}</span>
                                <button onClick={() => setSearchChip('')} style={{ background: 'transparent', border: 'none', color: '#60a5fa', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 2, borderRadius: '50%' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.2)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
                                </button>
                            </div>
                        ) : (
                            <input 
                                className="mail-search-bar-input" 
                                type="text" 
                                placeholder="Buscar mensajes, contactos, archivos..." 
                                value={search} 
                                onChange={e => setSearch(e.target.value)} 
                                onKeyDown={e => {
                                    if (e.key === 'Enter' && search.includes('@')) {
                                        setSearchChip(search.trim());
                                        setSearch('');
                                    }
                                }}
                            />
                        )}
                        {!searchChip && search && (
                            <button className="mail-search-bar-clear" onClick={() => setSearch('')}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg></button>
                        )}
                    </div>
                </div>

                {/* Acciones */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexShrink: 0, minWidth: '180px', justifyContent: 'flex-end' }}>
                    <LanguageSelector fixed={false} />
                    {isUserLoggedIn ? (
                        <div className="user-profile-nav-store">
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
                                        <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/control')}>
                                            <span className="menu-icon-mini">🏠</span>
                                            <span className="menu-label-mini">{t('platformNovax') || 'Plataforma OrionIA'}</span>
                                        </button>
                                        <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/store')}>
                                            <span className="menu-icon-mini">🛒</span>
                                            <span className="menu-label-mini">{t('tiendaOrionIA') || 'Tienda OrionIA'}</span>
                                            <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
                                                {getFavoritesCount() > 0 && <span className="mini-badge favorites">{getFavoritesCount()} 💗</span>}
                                                {getCartCount() > 0 && <span className="mini-badge">{getCartCount()}</span>}
                                            </div>
                                        </button>
                                        <button className="user-menu-list-item" onClick={() => handleMenuNavigate('/ServicioCliente')}>
                                            <span className="menu-icon-mini">🎧</span>
                                            <span className="menu-label-mini">{t('customerService')}</span>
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

            <div className="mail-body">
                {/* ── Sidebar ── */}
                <aside className="mail-sidebar">
                    <button className="mail-compose-btn" onClick={() => setShowCompose(true)}>
                        <SvgIcon size={16} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        Redactar
                    </button>

                    <nav className="mail-folders">
                        {FOLDERS.map(f => {
                            const count = counts[f.id] || 0;
                            return (
                                <button
                                    key={f.id}
                                    className={`mail-folder-item ${activeFolder === f.id ? 'active' : ''}`}
                                    onClick={() => { setActiveFolder(f.id); setSelectedEmail(null); }}
                                >
                                    <SvgIcon size={17} d={f.icon} />
                                    <span className="mail-folder-label">{f.label}</span>
                                    <span className="mail-folder-badge">{count}</span>
                                </button>
                            );
                        })}
                    </nav>

                    <div className="mail-labels-section">
                        <div 
                            className="mail-labels-header" 
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', userSelect: 'none' }}
                            onClick={() => setIsLabelsOpen(!isLabelsOpen)}
                        >
                            <span>ETIQUETAS</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ 
                                    transform: isLabelsOpen ? 'rotate(0deg)' : 'rotate(180deg)', 
                                    transition: 'transform 0.2s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1rem',
                                    color: '#94a3b8',
                                    width: '20px',
                                    height: '20px'
                                }}>
                                    ^
                                </span>
                                <button 
                                    className="mail-labels-add" 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (!isLabelsOpen) setIsLabelsOpen(true);
                                        setShowLabelInput(!showLabelInput);
                                    }}
                                    title="Crear nueva etiqueta"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                        
                        {isLabelsOpen && (
                            <>
                                {showLabelInput && (
                                    <div style={{ padding: '0 12px 10px 12px', display: 'flex', gap: '8px' }}>
                                        <input 
                                            autoFocus
                                            type="text" 
                                            placeholder="Nombre..."
                                            value={newLabelName}
                                            onChange={e => setNewLabelName(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleAddLabel()}
                                            style={{
                                                background: 'rgba(0,0,0,0.3)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: '4px',
                                                color: '#fff',
                                                fontSize: '0.8rem',
                                                padding: '4px 8px',
                                                width: '100%',
                                                outline: 'none'
                                            }}
                                        />
                                        <button 
                                            onClick={handleAddLabel}
                                            style={{
                                                background: '#3b82f6',
                                                border: 'none',
                                                borderRadius: '4px',
                                                color: '#fff',
                                                cursor: 'pointer',
                                                padding: '0 8px',
                                                fontSize: '0.75rem',
                                                fontWeight: 600
                                            }}
                                        >
                                            Ok
                                        </button>
                                    </div>
                                )}

                                {labels.map(l => (
                                    <div key={l.id} className="mail-label-item-wrapper">
                                        <button className="mail-label-item">
                                            <span className="mail-label-dot" style={{ background: l.color }} />
                                            {l.label}
                                        </button>
                                        <button 
                                            className="delete-label-btn" 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteLabel(l.id);
                                            }}
                                            title="Eliminar etiqueta"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>

                    <div className="mail-settings-section">
                        <button className="mail-settings-item" onClick={() => navigate('/ConfiguracionCorreo')}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12.22 2h-.44a2 2 0 00-2 2v.18a2 2 0 01-1 1.73l-.43.25a2 2 0 01-2 0l-.15-.08a2 2 0 00-2.73.73l-.22.38a2 2 0 00.73 2.73l.15.1a2 2 0 011 1.72v.51a2 2 0 01-1 1.74l-.15.09a2 2 0 00-.73 2.73l.22.38a2 2 0 002.73.73l.15-.08a2 2 0 012 0l.43.25a2 2 0 011 1.73V20a2 2 0 002 2h.44a2 2 0 002-2v-.18a2 2 0 011-1.73l.43-.25a2 2 0 012 0l.15.08a2 2 0 002.73-.73l.22-.39a2 2 0 00-.73-2.73l-.15-.08a2 2 0 01-1-1.74v-.5a2 2 0 011-1.74l.15-.09a2 2 0 00.73-2.73l-.22-.38a2 2 0 00-2.73-.73l-.15.08a2 2 0 01-2 0l-.43-.25a2 2 0 01-1-1.73V4a2 2 0 00-2-2z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                            <span>Configuración</span>
                        </button>
                    </div>
                </aside>

                {/* ── Email list ── */}
                <section className={`mail-list-panel ${selectedEmail ? 'mail-list-panel--narrow' : ''}`}>
                    {/* Tabs */}
                    {activeFolder === 'inbox' && (
                        <div className="mail-tabs">
                            {tabs.map(tab => (
                                <button
                                    key={tab}
                                    className={`mail-tab ${activeTab === tab ? 'active' : ''}`}
                                    onClick={() => setActiveTab(tab)}
                                >{tab}</button>
                            ))}
                            <span className="mail-count-label">{visibleEmails.length > 0 ? `1-${visibleEmails.length} de ${visibleEmails.length}` : '0 mensajes'}</span>
                        </div>
                    )}

                    <div className="mail-list">
                        {visibleEmails.length === 0 && (
                            <div className="mail-empty">
                                <SvgIcon size={40} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                <p>No hay mensajes</p>
                            </div>
                        )}
                        {visibleEmails.map(email => (
                            <div
                                key={email.id}
                                className={`mail-row ${!email.read ? 'mail-row--unread' : ''} ${selectedEmail?.id === email.id ? 'mail-row--active' : ''}`}
                                onClick={() => openEmail(email)}
                            >
                                <input
                                    type="checkbox"
                                    className="mail-check"
                                    checked={checkedIds.includes(email.id)}
                                    onChange={ev => toggleCheck(email.id, ev)}
                                    onClick={ev => ev.stopPropagation()}
                                />
                                <button
                                    className={`mail-star ${email.starred ? 'mail-star--on' : ''}`}
                                    onClick={ev => toggleStar(email.id, ev)}
                                >
                                    <SvgIcon size={16} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                </button>

                                <div className="mail-row-body">
                                    <div className="mail-row-top">
                                        <span className="mail-row-from">{email.from}</span>
                                        {email.tag && (
                                            <span className="mail-tag" style={{ background: email.tag.color + '28', color: email.tag.color, borderColor: email.tag.color + '55' }}>
                                                {email.tag.label}
                                            </span>
                                        )}
                                        {email.hasAttachment && (
                                            <span className="mail-attach-icon">
                                                <SvgIcon size={13} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                            </span>
                                        )}
                                    </div>
                                    <div className="mail-row-subject">{email.subject}</div>
                                    <div className="mail-row-preview">{email.preview}</div>
                                </div>

                                <span className="mail-row-time" style={{ display: 'flex', alignItems: 'center' }}>
                                    {checkedIds.includes(email.id) && activeFolder !== 'trash' && (
                                        <button 
                                            onClick={(ev) => handleDeleteEmail(email.id, ev)}
                                            style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', marginRight: '10px', display: 'flex', alignItems: 'center', padding: '0', opacity: 0.8 }}
                                            onMouseEnter={e => e.currentTarget.style.opacity = 1}
                                            onMouseLeave={e => e.currentTarget.style.opacity = 0.8}
                                            title="Eliminar correo"
                                        >
                                            <SvgIcon size={16} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </button>
                                    )}
                                    {email.time}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Email detail ── */}
                {selectedEmail && (
                    <section className="mail-detail">
                        <div className="mail-detail-header">
                            <button className="mail-detail-back" onClick={() => setSelectedEmail(null)}>
                                <SvgIcon size={18} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </button>
                            <h2 className="mail-detail-subject">{selectedEmail.subject}</h2>
                            {selectedEmail.tag && (
                                <span className="mail-tag" style={{ background: selectedEmail.tag.color + '28', color: selectedEmail.tag.color, borderColor: selectedEmail.tag.color + '55' }}>
                                    {selectedEmail.tag.label}
                                </span>
                            )}
                        </div>

                        <div className="mail-detail-meta">
                            <div className="mail-detail-avatar">{selectedEmail.from[0]}</div>
                            <div>
                                <p className="mail-detail-from">{selectedEmail.from}</p>
                                <p className="mail-detail-to">Para: yo &lt;usuario@orionia.com&gt;</p>
                            </div>
                            <span className="mail-detail-time">{selectedEmail.time}</span>
                        </div>

                        <div className="mail-detail-body">
                            <div style={{ whiteSpace: 'pre-wrap', color: '#e2e8f0', lineHeight: '1.6' }}>
                                {selectedEmail.preview}
                            </div>
                            
                            {(selectedEmail.imagen || selectedEmail.archivo) && (
                                <div style={{ marginTop: '30px', padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '10px' }}>ADJUNTOS</p>
                                    <div style={{ display: 'flex', gap: '15px' }}>
                                        {selectedEmail.imagen && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '6px', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                                                <SvgIcon size={14} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                <span style={{ fontSize: '0.9rem', color: '#60a5fa' }}>{selectedEmail.imagen}</span>
                                            </div>
                                        )}
                                        {selectedEmail.archivo && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '6px', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                                                <SvgIcon size={14} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                <span style={{ fontSize: '0.9rem', color: '#a78bfa' }}>{selectedEmail.archivo}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mail-detail-reply">
                            <input className="mail-reply-input" placeholder={`Responder a ${selectedEmail.from}...`} />
                            <button className="mail-reply-btn">
                                <SvgIcon size={15} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                Responder
                            </button>
                        </div>
                    </section>
                )}
            </div>

            {/* ── Compose modal ── */}
            {showCompose && (
                <div className="mail-compose" style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 1000, width: '800px', height: 'auto', maxHeight: '98vh', display: 'flex', flexDirection: 'column', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 50px 100px -20px rgba(0, 0, 0, 0.8)', background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div className="mail-compose-header" style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 600, fontSize: '1.1rem', color: '#e2e8f0' }}>Nuevo mensaje</span>
                        <button onClick={() => setShowCompose(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
                    </div>
                    <form onSubmit={handleSendEmail} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto', padding: '24px', gap: '16px', maxHeight: 'calc(95vh - 60px)' }}>
                        
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '5px' }}>Destino *</label>
                                <input name="destino" type="email" required value={composeData.destino} onChange={handleComposeChange} className="mail-compose-field" placeholder="ejemplo@correo.com" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white', outline: 'none' }} />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '5px' }}>Categoría</label>
                                <select name="categoria" value={composeData.categoria} onChange={handleComposeChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white', outline: 'none' }}>
                                    <option value="" style={{ color: 'black' }}>Seleccionar...</option>
                                    <option value="Trabajo" style={{ color: 'black' }}>Trabajo</option>
                                    <option value="Personal" style={{ color: 'black' }}>Personal</option>
                                    <option value="Proyectos" style={{ color: 'black' }}>Proyectos</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '5px' }}>Asunto *</label>
                            <input name="asunto" required value={composeData.asunto} onChange={handleComposeChange} className="mail-compose-field" placeholder="Escribe el asunto" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white', outline: 'none' }} />
                        </div>

                        <div style={{ display: 'flex', gap: '10px' }}>
                            <div style={{ flex: 1, border: '1px dashed rgba(255,255,255,0.2)', padding: '10px', borderRadius: '6px', textAlign: 'center', position: 'relative' }}>
                                <label style={{ fontSize: '0.85rem', color: '#94a3b8', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
                                    <SvgIcon size={20} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    {composeImagen ? <span style={{color:'#60a5fa'}}>{composeImagen.name}</span> : 'Adjuntar Imagen'}
                                    <input type="file" accept="image/*" onChange={e => setComposeImagen(e.target.files[0])} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
                                </label>
                            </div>
                            <div style={{ flex: 1, border: '1px dashed rgba(255,255,255,0.2)', padding: '10px', borderRadius: '6px', textAlign: 'center', position: 'relative' }}>
                                <label style={{ fontSize: '0.85rem', color: '#94a3b8', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
                                    <SvgIcon size={20} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                    {composeArchivo ? <span style={{color:'#60a5fa'}}>{composeArchivo.name}</span> : 'Adjuntar Archivo'}
                                    <input type="file" onChange={e => setComposeArchivo(e.target.files[0])} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
                                </label>
                            </div>
                        </div>

                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '5px' }}>Descripción</label>
                            <textarea name="descripcion" value={composeData.descripcion} onChange={handleComposeChange} className="mail-compose-body" placeholder="Escribe tu mensaje..." style={{ width: '100%', minHeight: '180px', height: '180px', padding: '12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: 'white', resize: 'vertical', outline: 'none', fontFamily: 'inherit' }} />
                        </div>

                        <div className="mail-compose-footer" style={{ marginTop: 'auto', display: 'flex', gap: '15px', paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                            <button type="button" className="mail-compose-discard" onClick={() => setShowCompose(false)} style={{ flex: 1, background: 'transparent', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem', transition: 'all 0.3s' }}>Cancelar</button>
                            <button type="submit" className="mail-compose-send" disabled={isSending} style={{ flex: 3, background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem', transition: 'all 0.3s', opacity: isSending ? 0.7 : 1, boxShadow: '0 4px 14px 0 rgba(37, 99, 235, 0.39)' }}>
                                {isSending ? 'Enviando...' : 'Enviar Correo'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
