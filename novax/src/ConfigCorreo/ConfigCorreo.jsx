import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ConfigCorreo.css';

const ConfigCorreo = () => {
    const navigate = useNavigate();
    const [systemNotifications, setSystemNotifications] = useState(true);
    const [productAnnouncements, setProductAnnouncements] = useState(true);
    const [activityReports, setActivityReports] = useState(false);
    const [securityAlerts, setSecurityAlerts] = useState(true);
    const [teamUpdates, setTeamUpdates] = useState(false);
    const [emailFrequency, setEmailFrequency] = useState('real-time');
    const [newsletter, setNewsletter] = useState(false);
    const [events, setEvents] = useState(false);
    const [specialOffers, setSpecialOffers] = useState(true);
    const [feedback, setFeedback] = useState(false);
    const [userEmail, setUserEmail] = useState('');
    const [status, setStatus] = useState({ type: '', message: '' });
    const [isUpdating, setIsUpdating] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [emailFormData, setEmailFormData] = useState({
        currentEmail: '',
        newEmail: '',
        confirmEmail: '',
        password: ''
    });

    // Cargar el correo actual al iniciar
    useEffect(() => {
        const loadUserEmail = async () => {
            const token = localStorage.getItem('novax-auth-token');
            const userData = localStorage.getItem('novax-user-data');

            // Primero intentamos cargar del localStorage para mostrar algo rápido
            if (userData) {
                try {
                    const parsed = JSON.parse(userData);
                    if (parsed.email) {
                        setUserEmail(parsed.email);
                    }
                } catch (e) {
                    console.error('Error parsing user data:', e);
                }
            }

            // Luego actualizamos con la base de datos para estar 100% sincronizados
            if (token) {
                try {
                    const response = await fetch('http://localhost:8001/api/personal-info', {
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        }
                    });

                    if (response.ok) {
                        const result = await response.json();
                        if (result.success && result.data && result.data.email) {
                            setUserEmail(result.data.email);

                            // Actualizamos también el localStorage por si hay discrepancias
                            if (userData) {
                                try {
                                    const parsed = JSON.parse(userData);
                                    if (parsed.email !== result.data.email) {
                                        parsed.email = result.data.email;
                                        localStorage.setItem('novax-user-data', JSON.stringify(parsed));
                                    }
                                } catch (e) { }
                            }
                        }
                    }
                } catch (error) {
                    console.error('Error fetching latest email:', error);
                }
            }
        };

        loadUserEmail();
    }, []);

    const handleEmailChangeModal = () => {
        setShowEmailModal(true);
        setEmailFormData({
            currentEmail: '',
            newEmail: '',
            confirmEmail: '',
            password: ''
        });
        setStatus({ type: '', message: '' });
    };

    const handleConfirmEmailUpdate = async () => {
        if (!emailFormData.currentEmail || !emailFormData.newEmail || !emailFormData.confirmEmail || !emailFormData.password) {
            setStatus({ type: 'error', message: 'Por favor completa todos los campos' });
            return;
        }

        if (emailFormData.newEmail !== emailFormData.confirmEmail) {
            setStatus({ type: 'error', message: 'Los correos electrónicos no coinciden' });
            return;
        }

        if (!emailFormData.newEmail.toLowerCase().endsWith('@orionia.com')) {
            setStatus({ type: 'error', message: 'El correo debe tener la extensión @orionia.com' });
            return;
        }

        setIsUpdating(true);
        setStatus({ type: '', message: '' });

        try {
            const token = localStorage.getItem('novax-auth-token');
            const response = await fetch('http://localhost:8001/api/personal-info/email', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    currentEmail: emailFormData.currentEmail,
                    newEmail: emailFormData.newEmail,
                    confirmEmail: emailFormData.confirmEmail,
                    password: emailFormData.password
                })
            });

            const result = await response.json();

            if (result.success) {
                setStatus({ type: 'success', message: '¡Correo actualizado exitosamente!' });
                setUserEmail(emailFormData.newEmail);

                const userData = localStorage.getItem('novax-user-data');
                if (userData) {
                    const parsed = JSON.parse(userData);
                    parsed.email = emailFormData.newEmail;
                    localStorage.setItem('novax-user-data', JSON.stringify(parsed));
                }

                window.dispatchEvent(new Event('storage'));
                setTimeout(() => setShowEmailModal(false), 2000);
            } else {
                setStatus({ type: 'error', message: result.message || 'Error al actualizar el correo' });
            }
        } catch (error) {
            console.error('Error updating email:', error);
            setStatus({ type: 'error', message: 'Error de conexión con el servidor' });
        } finally {
            setIsUpdating(false);
        }
    };

    const frequencies = [
        { id: 'real-time', title: 'Tiempo real', desc: 'Recibe notificaciones inmediatamente cuando ocurran eventos' },
        { id: 'daily', title: 'Resumen diario', desc: 'Recibe un resumen de todas las notificaciones una vez al día' },
        { id: 'weekly', title: 'Resumen semanal', desc: 'Recibe un resumen de la semana cada lunes' },
        { id: 'monthly', title: 'Resumen mensual', desc: 'Recibe un resumen mensual el primer día de cada mes' },
    ];

    return (
        <div className="config-correo-container">
            <header className="config-header">
                <div className="title-section">
                    <div className="icon-wrapper">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                            <polyline points="22,6 12,13 2,6"></polyline>
                        </svg>
                    </div>
                    <div>
                        <h1>Configuración de Correo Electrónico OrionIA</h1>
                        <p className="subtitle">Personaliza tus preferencias de notificaciones y comunicación de OrionIA</p>
                    </div>
                </div>
                <button className="back-btn" onClick={() => navigate('/correo')}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="19" y1="12" x2="5" y2="12"></line>
                        <polyline points="12 19 5 12 12 5"></polyline>
                    </svg>
                    Volver al Correo
                </button>
            </header>

            <main className="config-main">
                {/* Sección: Dirección de Correo */}
                <section className="config-section">
                    <div className="section-header">
                        <svg className="section-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="4"></circle>
                            <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"></path>
                        </svg>
                        <h2>Dirección de Correo Electrónico</h2>
                    </div>
                    <p className="section-desc">Actualiza tu dirección de correo electrónico principal</p>

                    <div className="config-card email-card">
                        <div className="input-group">
                            <label>Correo electrónico actual</label>
                            <div className="input-wrapper">
                                <input
                                    type="text"
                                    value={userEmail}
                                    readOnly
                                    placeholder="usuario@orionia.com"
                                />
                                <svg className="verified-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                            </div>
                            <span className="last-verified">Verificado el 15 de marzo de 2026</span>
                            {status.message && (
                                <div className={`status-message ${status.type}`}>
                                    {status.message}
                                </div>
                            )}
                        </div>
                        <button
                            className="action-btn"
                            onClick={handleEmailChangeModal}
                        >
                            Cambiar Correo
                        </button>

                        <div className="tip-banner">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9.663 17h4.674"></path>
                                <path d="M10 20h4"></path>
                                <path d="M12 2v1"></path>
                                <path d="M4.929 4.929l.707.707"></path>
                                <path d="M19.071 4.929l-.707.707"></path>
                                <path d="M12 13v4"></path>
                                <path d="M9.07 10.071c0-1.618 1.314-2.929 2.93-2.929s2.93 1.311 2.93 2.929c0 .799-.32 1.521-.837 2.046a6.012 6.012 0 0 0-4.186 0 2.936 2.936 0 0 1-.837-2.046z"></path>
                            </svg>
                            <p>Te enviaremos un correo de confirmación si cambias tu dirección de correo electrónico</p>
                        </div>
                    </div>
                </section>

                {/* Sección: Preferencias de Notificaciones */}
                <section className="config-section">
                    <div className="section-header">
                        <h2>Preferencias de Notificaciones</h2>
                    </div>
                    <p className="section-desc">Elige qué tipo de notificaciones deseas recibir por correo electrónico</p>

                    <div className="config-card notification-card">
                        {/* Notificaciones del sistema */}
                        <div className="notification-item">
                            <div className="notif-icon-box">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                                </svg>
                            </div>
                            <div className="notif-text">
                                <span className="notif-title">Notificaciones del sistema</span>
                                <span className="notif-subtitle">Actualizaciones importantes sobre tu cuenta y el sistema OrionIA</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={systemNotifications} onChange={() => setSystemNotifications(!systemNotifications)} />
                                <span className="slider round"></span>
                            </label>
                        </div>

                        {/* Anuncios de producto */}
                        <div className="notification-item">
                            <div className="notif-icon-box megaphone">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
                                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                                </svg>
                            </div>
                            <div className="notif-text">
                                <span className="notif-title">Anuncios de producto</span>
                                <span className="notif-subtitle">Nuevas funciones, mejoras y lanzamientos de productos</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={productAnnouncements} onChange={() => setProductAnnouncements(!productAnnouncements)} />
                                <span className="slider round"></span>
                            </label>
                        </div>

                        {/* Informes de actividad */}
                        <div className="notification-item">
                            <div className="notif-icon-box chart">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
                                    <polyline points="16 7 22 7 22 13"></polyline>
                                </svg>
                            </div>
                            <div className="notif-text">
                                <span className="notif-title">Informes de actividad</span>
                                <span className="notif-subtitle">Resúmenes semanales y mensuales de tu actividad</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={activityReports} onChange={() => setActivityReports(!activityReports)} />
                                <span className="slider round"></span>
                            </label>
                        </div>

                        {/* Alertas de seguridad */}
                        <div className="notification-item">
                            <div className="notif-icon-box shield">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                                </svg>
                            </div>
                            <div className="notif-text">
                                <span className="notif-title">Alertas de seguridad</span>
                                <span className="notif-subtitle">Notificaciones sobre actividad sospechosa y cambios de seguridad</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={securityAlerts} onChange={() => setSecurityAlerts(!securityAlerts)} />
                                <span className="slider round"></span>
                            </label>
                        </div>

                        {/* Actualizaciones de equipo */}
                        <div className="notification-item">
                            <div className="notif-icon-box team">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                                    <circle cx="9" cy="7" r="4"></circle>
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                                </svg>
                            </div>
                            <div className="notif-text">
                                <span className="notif-title">Actualizaciones de equipo</span>
                                <span className="notif-subtitle">Actividad y cambios relacionados con tu equipo</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={teamUpdates} onChange={() => setTeamUpdates(!teamUpdates)} />
                                <span className="slider round"></span>
                            </label>
                        </div>
                    </div>
                </section>
                {/* Sección: Comunicaciones de Marketing */}
                <section className="config-section">
                    <div className="section-header">
                        <svg className="section-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m12 3 1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3Z"></path>
                            <path d="M5 3v4"></path>
                            <path d="M3 5h4"></path>
                        </svg>
                        <h2>PERSONALIZACIÓN DEL CORREO</h2>
                    </div>
                    <p className="section-desc">Gestiona tus preferencias de correo electrónico </p>

                    <div className="config-card marketing-card">
                        <div className="marketing-item">
                            <div className="notif-text">
                                <span className="notif-title">Tipo de letra</span>
                                <span className="notif-subtitle">Actualiza la fuente de la letra como quieres que se vea tu correo</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={newsletter} onChange={() => setNewsletter(!newsletter)} />
                                <span className="slider round"></span>
                            </label>
                        </div>

                        <div className="marketing-item">
                            <div className="notif-text">
                                <span className="notif-title">Tamaño de letra</span>
                                <span className="notif-subtitle">Ajusta el tamaño de la letra de tu correo</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={events} onChange={() => setEvents(!events)} />
                                <span className="slider round"></span>
                            </label>
                        </div>

                        <div className="marketing-item">
                            <div className="notif-text">
                                <span className="notif-title">Ofertas especiales</span>
                                <span className="notif-subtitle">Descuentos, promociones y ofertas exclusivas para clientes</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={specialOffers} onChange={() => setSpecialOffers(!specialOffers)} />
                                <span className="slider round"></span>
                            </label>
                        </div>

                        <div className="marketing-item">
                            <div className="notif-text">
                                <span className="notif-title">Encuestas y feedback</span>
                                <span className="notif-subtitle">Ayúdanos a mejorar compartiendo tu opinión sobre OrionIA</span>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={feedback} onChange={() => setFeedback(!feedback)} />
                                <span className="slider round"></span>
                            </label>
                        </div>
                    </div>
                </section>
                <section className="config-section">
                    <div className="section-header">
                        <svg className="section-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg><h2>FRECUENCIA DE CORREOS</h2>
                    </div>
                    <p className="section-desc">Controla con qué frecuencia deseas recibir resúmenes por correo</p>

                    <div className="config-card frequency-card">
                        {frequencies.map((freq) => (
                            <div
                                key={freq.id}
                                className={`frequency-item ${emailFrequency === freq.id ? 'active' : ''}`}
                                onClick={() => setEmailFrequency(freq.id)}
                            >
                                <div className="radio-outer">
                                    <div className="radio-inner"></div>
                                </div>
                                <div className="freq-text">
                                    <span className="freq-title">{freq.title}</span>
                                    <span className="freq-subtitle">{freq.desc}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <footer className="config-footer">
                    <div className="save-section">
                        <p className="save-tip">Los cambios se aplicarán inmediatamente</p>
                        <button className="save-btn" onClick={() => alert('Cambios guardados')}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                                <polyline points="7 3 7 8 15 8"></polyline>
                            </svg>
                            Guardar Cambios
                        </button>
                    </div>

                    <div className="site-footer">
                        <div className="footer-main">
                            <div className="footer-brand">
                                <div className="brand-logo">
                                    <div className="logo-box">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                                        </svg>
                                    </div>
                                    <span>ORIONIA</span>
                                </div>
                                <p className="brand-desc">Transformamos negocios con soluciones de IA avanzada y servicios empresariales especializados.</p>
                                <div className="contact-list">
                                    <div className="contact-item">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                                        <span>notificaciones.orionia@gmail.com</span>
                                    </div>
                                    <div className="contact-item">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                                        <span>(+57) 320 365 20 91</span>
                                    </div>
                                    <div className="contact-item">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                                        <span>Tolima, Colombia</span>
                                    </div>
                                </div>
                            </div>

                            <div className="footer-links-grid">
                                <div className="footer-col">
                                    <h4>SERVICIOS</h4>
                                    <ul>
                                        <li>Infraestructura TI</li>
                                        <li>Análisis de Datos</li>
                                        <li>Servicios Financieros</li>
                                        <li>Ciberseguridad</li>
                                        <li>IA & Automatización</li>
                                        <li>Gestión Empresarial</li>
                                    </ul>
                                </div>
                                <div className="footer-col">
                                    <h4>EMPRESA</h4>
                                    <ul>
                                        <li>Sobre Nosotros</li>
                                        <li>Casos de Éxito</li>
                                        <li>Equipo</li>
                                        <li>Carreras</li>
                                        <li>Blog</li>
                                        <li>Contacto</li>
                                    </ul>
                                </div>
                                <div className="footer-col">
                                    <h4>RECURSOS</h4>
                                    <ul>
                                        <li>Documentación</li>
                                        <li>API Reference</li>
                                        <li>Tutoriales</li>
                                        <li>Webinars</li>
                                        <li>Soporte</li>
                                        <li>Status</li>
                                    </ul>
                                </div>
                                <div className="footer-col">
                                    <h4>LEGAL</h4>
                                    <ul>
                                        <li>Términos de Uso</li>
                                        <li>Política de Privacidad</li>
                                        <li>Cookies</li>
                                        <li>GDPR Compliance</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div className="footer-bottom">
                            <p className="copyright-text">© 2026 OrionIA. Todos los derechos reservados.</p>
                            <div className="social-links">
                                <a href="#" className="social-icon">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                                </a>
                                <a href="#" className="social-icon">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
                                </a>
                                <a href="#" className="social-icon">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                                </a>
                            </div>
                        </div>
                    </div>
                </footer>
            </main>

            {/* Modal de Cambio de Correo */}
            {showEmailModal && (
                <div className="modal-overlay" onClick={() => setShowEmailModal(false)}>
                    <div className="email-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content">
                            <div className="modal-header">
                                <div className="modal-icon-circle">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                                        <polyline points="22,6 12,13 2,6"></polyline>
                                    </svg>
                                </div>
                                <h3>Cambiar Correo Electrónico</h3>
                                <p>Actualiza tu dirección de correo electrónico de forma segura</p>
                            </div>

                            <div className="modal-body">
                                <div className="modal-input-group">
                                    <label>Correo Electrónico Actual</label>
                                    <input
                                        type="email"
                                        placeholder="actual@email.com"
                                        value={emailFormData.currentEmail}
                                        onChange={(e) => setEmailFormData({ ...emailFormData, currentEmail: e.target.value })}
                                    />
                                </div>

                                <div className="modal-input-group">
                                    <label>Nuevo Correo Electrónico</label>
                                    <input
                                        type="email"
                                        placeholder="nuevo@email.com"
                                        value={emailFormData.newEmail}
                                        onChange={(e) => setEmailFormData({ ...emailFormData, newEmail: e.target.value })}
                                    />
                                </div>

                                <div className="modal-input-group">
                                    <label>Confirmar Nuevo Correo</label>
                                    <input
                                        type="email"
                                        placeholder="nuevo@email.com"
                                        value={emailFormData.confirmEmail}
                                        onChange={(e) => setEmailFormData({ ...emailFormData, confirmEmail: e.target.value })}
                                    />
                                </div>

                                <div className="modal-input-group">
                                    <label>Contraseña Actual</label>
                                    <input
                                        type="password"
                                        placeholder="········"
                                        value={emailFormData.password}
                                        onChange={(e) => setEmailFormData({ ...emailFormData, password: e.target.value })}
                                    />
                                    <span className="input-hint">Confirma tu identidad para realizar este cambio</span>
                                </div>

                                {status.message && (
                                    <div className={`modal-status ${status.type}`}>
                                        {status.message}
                                    </div>
                                )}

                                <button
                                    className={`modal-submit-btn ${isUpdating ? 'loading' : ''}`}
                                    onClick={handleConfirmEmailUpdate}
                                    disabled={isUpdating}
                                >
                                    {isUpdating ? 'Procesando...' : 'Actualizar Correo Electrónico'}
                                </button>

                                <div className="modal-footer">
                                    <span>¿Necesitas ayuda? <a href="#">Contactar soporte</a></span>
                                </div>
                            </div>
                        </div>
                        <div className="modal-banner">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                            </svg>
                            <span>Tu información está protegida y encriptada</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ConfigCorreo;
