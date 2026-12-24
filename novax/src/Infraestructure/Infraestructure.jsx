import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import LanguageSelector from '../components/LanguageSelector';
import novaxLogo from '../assets/OrionIA.jpeg';
import './Infraestructure.css';
import '../PanelControl/PanelControl.css';

const sidebarItems = [
    { id: 'cloud', svg: 'M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z', label: 'Cloud Computing', projects: 11 },
    { id: 'servers', svg: 'M5 12H3a2 2 0 00-2 2v4a2 2 0 002 2h18a2 2 0 002-2v-4a2 2 0 00-2-2h-2M5 12V7a2 2 0 012-2h10a2 2 0 012 2v5M5 12h14', label: 'Gestión de Servidores', projects: 8 },
    { id: 'monitoring', svg: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', label: 'Monitoreo 24/7', projects: 14 },
    { id: 'optimization', svg: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4', label: 'Optimización de Recursos', projects: 6 },
    { id: 'virtualization', svg: 'M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18', label: 'Virtualización', projects: 10 },
    { id: 'networks', svg: 'M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9', label: 'Gestión de Redes', projects: 5 },
    { id: 'data', svg: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4', label: 'Infraestructura de Datos', projects: 9 },
    { id: 'security', svg: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', label: 'Seguridad', projects: 4 },
    { id: 'backup', svg: 'M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4', label: 'Backup & DR', projects: 7 },
];

const dashboardData = {
    cloud: {
        title: 'Cloud Computing & Migración',
        subtitle: 'Gestiona tus proyectos de cloud y migraciones',
        kpis: [
            { icon: '📁', value: '12', label: 'Proyectos Activos', color: '#3b82f6' },
            { icon: '📈', value: '99.9%', label: 'Uptime Promedio', color: '#10b981' },
            { icon: '💰', value: '$8,450', label: 'Ahorro Mensual', color: '#f59e0b' },
            { icon: '⚡', value: '247', label: 'Recursos Activos', color: '#8b5cf6' },
        ],
        actions: [
            { icon: '➕', title: 'Migración a Cloud', desc: 'Inicia un nuevo proyecto de migración', cta: 'Comenzar →', gradient: 'linear-gradient(135deg, #1e3a5f, #1e40af)' },
            { icon: '📊', title: 'Gestionar Servicios', desc: 'Administra recursos y configuraciones', cta: 'Acceder →', gradient: 'linear-gradient(135deg, #3b1f6e, #6d28d9)' },
            { icon: '💲', title: 'Optimizar Costos', desc: 'Analiza y reduce gastos en cloud', cta: 'Analizar →', gradient: 'linear-gradient(135deg, #064e3b, #059669)' },
        ],
        projects: [
            { name: 'Migración AWS Producción', provider: 'AWS', status: 'En progreso', statusColor: '#3b82f6', progress: 75 },
            { name: 'Azure DevOps Pipeline', provider: 'Azure', status: 'Activo', statusColor: '#10b981', progress: 100 },
            { name: 'GCP Data Warehouse', provider: 'GCP', status: 'Planificado', statusColor: '#f59e0b', progress: 20 },
        ],
    },
    servers: {
        title: 'Gestión de Servidores',
        subtitle: 'Administra y monitorea tu infraestructura de servidores',
        kpis: [
            { icon: '🖥️', value: '34', label: 'Servidores Activos', color: '#3b82f6' },
            { icon: '📈', value: '98.5%', label: 'Disponibilidad', color: '#10b981' },
            { icon: '🌡️', value: '42°C', label: 'Temp. Promedio', color: '#f59e0b' },
            { icon: '💾', value: '78%', label: 'Uso de Disco', color: '#8b5cf6' },
        ],
        actions: [
            { icon: '➕', title: 'Nuevo Servidor', desc: 'Aprovisiona un nuevo servidor', cta: 'Crear →', gradient: 'linear-gradient(135deg, #1e3a5f, #1e40af)' },
            { icon: '🔧', title: 'Mantenimiento', desc: 'Programa tareas de mantenimiento', cta: 'Programar →', gradient: 'linear-gradient(135deg, #3b1f6e, #6d28d9)' },
            { icon: '📋', title: 'Ver Logs', desc: 'Revisa registros del sistema', cta: 'Ver →', gradient: 'linear-gradient(135deg, #064e3b, #059669)' },
        ],
        projects: [
            { name: 'Servidor Web Principal', provider: 'On-Premise', status: 'Activo', statusColor: '#10b981', progress: 100 },
            { name: 'DB Server Replica', provider: 'VMware', status: 'En progreso', statusColor: '#3b82f6', progress: 60 },
            { name: 'Backup Server Setup', provider: 'Hyper-V', status: 'Planificado', statusColor: '#f59e0b', progress: 15 },
        ],
    },
    monitoring: {
        title: 'Monitoreo 24/7',
        subtitle: 'Supervisión continua de todos tus sistemas',
        kpis: [
            { icon: '🔔', value: '3', label: 'Alertas Activas', color: '#ef4444' },
            { icon: '📡', value: '99.99%', label: 'Uptime Global', color: '#10b981' },
            { icon: '⏱️', value: '12ms', label: 'Latencia Media', color: '#3b82f6' },
            { icon: '📊', value: '1.2K', label: 'Métricas/min', color: '#8b5cf6' },
        ],
        actions: [
            { icon: '🔔', title: 'Configurar Alertas', desc: 'Define umbrales y notificaciones', cta: 'Configurar →', gradient: 'linear-gradient(135deg, #1e3a5f, #1e40af)' },
            { icon: '📊', title: 'Ver Dashboard', desc: 'Panel de métricas en tiempo real', cta: 'Abrir →', gradient: 'linear-gradient(135deg, #3b1f6e, #6d28d9)' },
            { icon: '📄', title: 'Generar Reporte', desc: 'Exporta informes de rendimiento', cta: 'Exportar →', gradient: 'linear-gradient(135deg, #064e3b, #059669)' },
        ],
        projects: [
            { name: 'Monitor API Gateway', provider: 'Datadog', status: 'Activo', statusColor: '#10b981', progress: 100 },
            { name: 'Alertas Base de Datos', provider: 'Grafana', status: 'En progreso', statusColor: '#3b82f6', progress: 80 },
            { name: 'Log Aggregation Setup', provider: 'ELK Stack', status: 'Planificado', statusColor: '#f59e0b', progress: 30 },
        ],
    },
    optimization: {
        title: 'Optimización de Recursos',
        subtitle: 'Maximiza el rendimiento y reduce costos operativos',
        kpis: [
            { icon: '📉', value: '23%', label: 'Reducción Costos', color: '#10b981' },
            { icon: '⚡', value: '91%', label: 'Eficiencia CPU', color: '#3b82f6' },
            { icon: '💾', value: '67%', label: 'Uso RAM', color: '#f59e0b' },
            { icon: '🔋', value: '18%', label: 'Ahorro Energía', color: '#8b5cf6' },
        ],
        actions: [
            { icon: '🔍', title: 'Análisis de Recursos', desc: 'Identifica cuellos de botella', cta: 'Analizar →', gradient: 'linear-gradient(135deg, #1e3a5f, #1e40af)' },
            { icon: '⚙️', title: 'Auto-Scaling', desc: 'Configura escalado automático', cta: 'Configurar →', gradient: 'linear-gradient(135deg, #3b1f6e, #6d28d9)' },
            { icon: '💰', title: 'Cost Explorer', desc: 'Visualiza y optimiza gastos', cta: 'Ver →', gradient: 'linear-gradient(135deg, #064e3b, #059669)' },
        ],
        projects: [
            { name: 'CPU Rightsizing Plan', provider: 'AWS', status: 'En progreso', statusColor: '#3b82f6', progress: 55 },
            { name: 'Memory Optimization', provider: 'Azure', status: 'Activo', statusColor: '#10b981', progress: 100 },
            { name: 'Storage Tiering', provider: 'GCP', status: 'Planificado', statusColor: '#f59e0b', progress: 10 },
        ],
    },
    virtualization: {
        title: 'Virtualización',
        subtitle: 'Gestiona máquinas virtuales y contenedores',
        kpis: [
            { icon: '🔲', value: '56', label: 'VMs Activas', color: '#3b82f6' },
            { icon: '🐳', value: '128', label: 'Contenedores', color: '#10b981' },
            { icon: '📦', value: '14', label: 'Clusters K8s', color: '#f59e0b' },
            { icon: '💻', value: '89%', label: 'Consolidación', color: '#8b5cf6' },
        ],
        actions: [
            { icon: '➕', title: 'Nueva VM', desc: 'Crea una máquina virtual', cta: 'Crear →', gradient: 'linear-gradient(135deg, #1e3a5f, #1e40af)' },
            { icon: '🐳', title: 'Deploy Container', desc: 'Despliega un nuevo contenedor', cta: 'Deploy →', gradient: 'linear-gradient(135deg, #3b1f6e, #6d28d9)' },
            { icon: '📦', title: 'Gestionar Cluster', desc: 'Administra tus clusters K8s', cta: 'Gestionar →', gradient: 'linear-gradient(135deg, #064e3b, #059669)' },
        ],
        projects: [
            { name: 'K8s Production Cluster', provider: 'VMware', status: 'Activo', statusColor: '#10b981', progress: 100 },
            { name: 'Docker Swarm Migration', provider: 'Docker', status: 'En progreso', statusColor: '#3b82f6', progress: 70 },
            { name: 'VM Consolidation', provider: 'Hyper-V', status: 'Planificado', statusColor: '#f59e0b', progress: 25 },
        ],
    },
    networks: {
        title: 'Gestión de Redes',
        subtitle: 'Administra y optimiza tu infraestructura de red',
        kpis: [
            { icon: '🌐', value: '99.8%', label: 'Disponibilidad', color: '#10b981' },
            { icon: '📶', value: '10Gbps', label: 'Ancho de Banda', color: '#3b82f6' },
            { icon: '🔒', value: '0', label: 'Brechas Activas', color: '#ef4444' },
            { icon: '🔀', value: '24', label: 'VLANs Activas', color: '#8b5cf6' },
        ],
        actions: [
            { icon: '🔀', title: 'Configurar VPN', desc: 'Gestiona túneles VPN seguros', cta: 'Configurar →', gradient: 'linear-gradient(135deg, #1e3a5f, #1e40af)' },
            { icon: '📊', title: 'Tráfico en Vivo', desc: 'Monitorea el flujo de red', cta: 'Ver →', gradient: 'linear-gradient(135deg, #3b1f6e, #6d28d9)' },
            { icon: '🛡️', title: 'Firewall Rules', desc: 'Administra reglas de seguridad', cta: 'Gestionar →', gradient: 'linear-gradient(135deg, #064e3b, #059669)' },
        ],
        projects: [
            { name: 'SD-WAN Deployment', provider: 'Cisco', status: 'En progreso', statusColor: '#3b82f6', progress: 65 },
            { name: 'Zero Trust Network', provider: 'Palo Alto', status: 'Planificado', statusColor: '#f59e0b', progress: 20 },
            { name: 'BGP Route Optimization', provider: 'Juniper', status: 'Activo', statusColor: '#10b981', progress: 100 },
        ],
    },
    data: {
        title: 'Infraestructura de Datos',
        subtitle: 'Gestiona almacenamiento, bases de datos y pipelines',
        kpis: [
            { icon: '🗄️', value: '4.2TB', label: 'Datos Gestionados', color: '#3b82f6' },
            { icon: '⚡', value: '2.1ms', label: 'Query Promedio', color: '#10b981' },
            { icon: '🔄', value: '99.95%', label: 'Disponibilidad DB', color: '#f59e0b' },
            { icon: '📦', value: '18', label: 'Pipelines Activos', color: '#8b5cf6' },
        ],
        actions: [
            { icon: '🗄️', title: 'Nueva Base de Datos', desc: 'Aprovisiona una nueva DB', cta: 'Crear →', gradient: 'linear-gradient(135deg, #1e3a5f, #1e40af)' },
            { icon: '🔄', title: 'ETL Pipeline', desc: 'Configura flujos de datos', cta: 'Configurar →', gradient: 'linear-gradient(135deg, #3b1f6e, #6d28d9)' },
            { icon: '📊', title: 'Data Analytics', desc: 'Analiza tus datos en tiempo real', cta: 'Analizar →', gradient: 'linear-gradient(135deg, #064e3b, #059669)' },
        ],
        projects: [
            { name: 'PostgreSQL HA Cluster', provider: 'AWS RDS', status: 'Activo', statusColor: '#10b981', progress: 100 },
            { name: 'Data Lake Migration', provider: 'Azure', status: 'En progreso', statusColor: '#3b82f6', progress: 45 },
            { name: 'Real-time Analytics', provider: 'Snowflake', status: 'Planificado', statusColor: '#f59e0b', progress: 10 },
        ],
    },
    security: {
        title: 'Seguridad',
        subtitle: 'Protege tu infraestructura con seguridad avanzada',
        kpis: [
            { icon: '🛡️', value: '100%', label: 'Cobertura AES-256', color: '#10b981' },
            { icon: '🔍', value: '0', label: 'Vulnerabilidades', color: '#ef4444' },
            { icon: '🔐', value: '2FA', label: 'Auth Activa', color: '#3b82f6' },
            { icon: '📋', value: '47', label: 'Auditorías/mes', color: '#8b5cf6' },
        ],
        actions: [
            { icon: '🔍', title: 'Escaneo de Seguridad', desc: 'Detecta vulnerabilidades', cta: 'Escanear →', gradient: 'linear-gradient(135deg, #1e3a5f, #1e40af)' },
            { icon: '🔐', title: 'Gestión de Accesos', desc: 'Administra permisos IAM', cta: 'Gestionar →', gradient: 'linear-gradient(135deg, #3b1f6e, #6d28d9)' },
            { icon: '📋', title: 'Compliance Report', desc: 'Genera informes de cumplimiento', cta: 'Generar →', gradient: 'linear-gradient(135deg, #064e3b, #059669)' },
        ],
        projects: [
            { name: 'SOC 2 Compliance', provider: 'Internal', status: 'En progreso', statusColor: '#3b82f6', progress: 82 },
            { name: 'Penetration Testing', provider: 'CrowdStrike', status: 'Activo', statusColor: '#10b981', progress: 100 },
            { name: 'Zero Trust Implementation', provider: 'Okta', status: 'Planificado', statusColor: '#f59e0b', progress: 35 },
        ],
    },
    backup: {
        title: 'Backup & DR',
        subtitle: 'Recuperación ante desastres y continuidad del negocio',
        kpis: [
            { icon: '💾', value: '99.99%', label: 'Tasa de Éxito', color: '#10b981' },
            { icon: '⏱️', value: '4h', label: 'RTO Objetivo', color: '#3b82f6' },
            { icon: '📅', value: '15min', label: 'RPO Objetivo', color: '#f59e0b' },
            { icon: '🗂️', value: '2.8TB', label: 'Datos Respaldados', color: '#8b5cf6' },
        ],
        actions: [
            { icon: '💾', title: 'Nuevo Backup', desc: 'Configura una política de backup', cta: 'Configurar →', gradient: 'linear-gradient(135deg, #1e3a5f, #1e40af)' },
            { icon: '🔄', title: 'Test de Recuperación', desc: 'Simula un escenario de DR', cta: 'Simular →', gradient: 'linear-gradient(135deg, #3b1f6e, #6d28d9)' },
            { icon: '📊', title: 'Estado de Backups', desc: 'Revisa el historial de copias', cta: 'Ver →', gradient: 'linear-gradient(135deg, #064e3b, #059669)' },
        ],
        projects: [
            { name: 'Daily DB Backup', provider: 'Veeam', status: 'Activo', statusColor: '#10b981', progress: 100 },
            { name: 'DR Site Replication', provider: 'Zerto', status: 'En progreso', statusColor: '#3b82f6', progress: 58 },
            { name: 'Cold Storage Archive', provider: 'AWS Glacier', status: 'Planificado', statusColor: '#f59e0b', progress: 5 },
        ],
    },
};

const Infraestructure = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const { getCartCount, getFavoritesCount } = useCart();
    const [currency, setCurrency] = useState('USD');
    const [activeSection, setActiveSection] = useState('cloud');
    const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
    const [userName, setUserName] = useState('');
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [showUserMenu, setShowUserMenu] = useState(false);

    useEffect(() => {
        const checkUserSession = async () => {
            const token = localStorage.getItem('novax-auth-token');
            if (!token) return;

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

                    const photoResponse = await fetch('http://localhost:8001/api/personal-info', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (photoResponse.ok) {
                        const photoResult = await photoResponse.json();
                        if (photoResult.success && photoResult.data.foto_perfil) {
                            setProfilePhoto(photoResult.data.foto_perfil);
                        }
                    }
                } else {
                    localStorage.removeItem('novax-auth-token');
                }
            } catch (error) {
                console.error('Error verifying session:', error);
            }
        };
        checkUserSession();
    }, []);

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

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showUserMenu && !event.target.closest('.user-profile-nav')) {
                setShowUserMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showUserMenu]);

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

    const handleTabClick = (tabName) => {
        navigate('/principal', { state: { activeTab: tabName } });
    };

    return (
        <div className="infra-container">
            <header className="principal-header">
                <div className="header-left" onClick={() => navigate('/principal')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img src={novaxLogo} alt="Novax Logo" className="novax-logo" />
                    <span className="logo-text-control" style={{ fontSize: '1.5rem', fontWeight: '700', color: 'white', letterSpacing: '0.5px' }}>ORIONIA</span>
                </div>

                <nav className="principal-nav invisible"></nav>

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
                            <button onClick={() => setShowUserMenu(!showUserMenu)} className="user-avatar-btn">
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
                                                {getFavoritesCount() > 0 && (
                                                    <span className="notification-badge-principal favorites" style={{ position: 'static' }}>{getFavoritesCount()} ❤️</span>
                                                )}
                                                {getCartCount() > 0 && (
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

            <div className="infra-dashboard">
                {/* Sidebar */}
                <aside className="infra-sidebar">
                    {/* Brand block */}
                    <div className="sb-brand">
                        <div className="sb-brand-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                            </svg>
                        </div>
                        <div>
                            <p className="sb-brand-title">Infraestructura TI</p>
                            <p className="sb-brand-sub">Panel de Control</p>
                        </div>
                    </div>

                    {/* Section label */}
                    <div className="sb-section-label">
                        <p className="sb-section-title">Servicios</p>
                        <p className="sb-section-sub">Gestiona tu infraestructura</p>
                    </div>

                    {/* Nav items */}
                    <nav className="sb-nav">
                        {sidebarItems.map(item => (
                            <button
                                key={item.id}
                                className={`sb-item ${activeSection === item.id ? 'sb-item--active' : ''}`}
                                onClick={() => setActiveSection(item.id)}
                            >
                                <span className="sb-item-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <path d={item.svg} />
                                    </svg>
                                </span>
                                <span className="sb-item-text">
                                    <span className="sb-item-label">{item.label}</span>
                                    <span className="sb-item-count">{item.projects} proyectos activos</span>
                                </span>
                                {activeSection === item.id && (
                                    <span className="sb-item-arrow">›</span>
                                )}
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* Main content */}
                <div className="infra-content">
                    {(() => {
                        const data = dashboardData[activeSection];
                        return (
                            <>
                                <div className="infra-content-header">
                                    <div>
                                        <h1 className="infra-content-title">{data.title}</h1>
                                        <p className="infra-content-subtitle">{data.subtitle}</p>
                                    </div>
                                    <button className="infra-create-btn">+ Crear Proyecto</button>
                                </div>

                                {/* KPIs */}
                                <div className="infra-kpi-grid">
                                    {data.kpis.map((kpi, i) => (
                                        <div key={i} className="infra-kpi-card">
                                            <div className="infra-kpi-icon" style={{ background: kpi.color + '22', color: kpi.color }}>
                                                {kpi.icon}
                                            </div>
                                            <div className="infra-kpi-value" style={{ color: kpi.color }}>{kpi.value}</div>
                                            <div className="infra-kpi-label">{kpi.label}</div>
                                        </div>
                                    ))}
                                </div>

                                {/* Quick Actions */}
                                <div className="infra-actions-grid">
                                    {data.actions.map((action, i) => (
                                        <div key={i} className="infra-action-card" style={{ background: action.gradient }}>
                                            <div className="infra-action-icon">{action.icon}</div>
                                            <h3 className="infra-action-title">{action.title}</h3>
                                            <p className="infra-action-desc">{action.desc}</p>
                                            <span className="infra-action-cta">{action.cta}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Recent Projects */}
                                <div className="infra-projects-section">
                                    <h2 className="infra-projects-title">Proyectos Recientes</h2>
                                    <div className="infra-projects-list">
                                        {data.projects.map((project, i) => (
                                            <div key={i} className="infra-project-row">
                                                <div className="infra-project-info">
                                                    <span className="infra-project-name">{project.name}</span>
                                                    <div className="infra-project-meta">
                                                        <span className="infra-project-provider">Provider: {project.provider}</span>
                                                        <span className="infra-project-status" style={{ color: project.statusColor, borderColor: project.statusColor + '44', background: project.statusColor + '18' }}>
                                                            {project.status}
                                                        </span>
                                                    </div>
                                                    <div className="infra-progress-bar-wrap">
                                                        <span className="infra-progress-label">Progreso</span>
                                                        <div className="infra-progress-track">
                                                            <div className="infra-progress-fill" style={{ width: `${project.progress}%`, background: project.statusColor }} />
                                                        </div>
                                                        <span className="infra-progress-pct">{project.progress}%</span>
                                                    </div>
                                                </div>
                                                <button className="infra-manage-btn">Gestionar</button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        );
                    })()}
                </div>
            </div>

            <footer className="infra-footer">
                <p>&copy; 2026 OrionIA - Todos los derechos reservados. Plataforma de Servicios y Productos Empresariales con IA.</p>
            </footer>
        </div>
    );
};

export default Infraestructure;
