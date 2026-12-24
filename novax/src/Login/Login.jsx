import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';
import ForgotPasswordModal from './ForgotPasswordModal';
import gmailIcon from '../assets/gmail.jpg';
import pinIcon from '../assets/pin_access.png';
import './Login.css';

const Login = () => {
    const { t, currentLanguage } = useLanguage();
    const navigate = useNavigate();

    // ── Formulario principal ──────────────────────────────────────────────────
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState('');
    const [showForgotModal, setShowForgotModal] = useState(false);

    // ── Modal PIN ─────────────────────────────────────────────────────────────
    const [showPinModal, setShowPinModal] = useState(false);
    const [pinEmail, setPinEmail] = useState('');
    const [pinDigits, setPinDigits] = useState(['', '', '', '']);
    const [pinError, setPinError] = useState('');
    const [pinSuccess, setPinSuccess] = useState('');
    const [isPinLoading, setIsPinLoading] = useState(false);

    // ── Modal 2FA ─────────────────────────────────────────────────────────────
    const [show2FAModal, setShow2FAModal] = useState(false);
    const [twoFAEmail, setTwoFAEmail] = useState('');
    const [twoFADigits, setTwoFADigits] = useState(['', '', '', '', '', '']);
    const [twoFAError, setTwoFAError] = useState('');
    const [twoFASuccess, setTwoFASuccess] = useState('');
    const [is2FALoading, setIs2FALoading] = useState(false);

    const twoFARef0 = useRef(null);
    const twoFARef1 = useRef(null);
    const twoFARef2 = useRef(null);
    const twoFARef3 = useRef(null);
    const twoFARef4 = useRef(null);
    const twoFARef5 = useRef(null);
    const twoFARefs = [twoFARef0, twoFARef1, twoFARef2, twoFARef3, twoFARef4, twoFARef5];

    const pinRef0 = useRef(null);
    const pinRef1 = useRef(null);
    const pinRef2 = useRef(null);
    const pinRef3 = useRef(null);
    const pinInputRefs = [pinRef0, pinRef1, pinRef2, pinRef3];

    useEffect(() => {
        if (showPinModal) {
            setTimeout(() => { pinRef0.current?.focus(); }, 150);
        }
    }, [showPinModal]);

    useEffect(() => {
        if (show2FAModal) {
            setTimeout(() => { twoFARef0.current?.focus(); }, 150);
        }
    }, [show2FAModal]);

    // ── Handlers formulario principal ─────────────────────────────────────────
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validateForm = () => {
        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email.trim()) {
            newErrors.email = 'El email es obligatorio';
        } else if (!emailRegex.test(formData.email.trim())) {
            newErrors.email = 'El formato del email no es válido';
        }
        if (!formData.password) {
            newErrors.password = 'La contraseña es obligatoria';
        } else if (formData.password.length < 6) {
            newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);
        setErrors({});
        setSuccessMessage('');
        const email = formData.email.trim();

        try {
            const response = await fetch('http://localhost:8001/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ correo: email, contraseña: formData.password })
            });
            const data = await response.json();

            if (data.success && data.requires2FA) {
                // Usuario tiene 2FA activado — abrir modal de Google Authenticator
                setSuccessMessage('✅ Credenciales correctas. Verificando 2FA...');
                setTimeout(() => {
                    setTwoFAEmail(email);
                    setTwoFADigits(['', '', '', '', '', '']);
                    setTwoFAError('');
                    setTwoFASuccess('');
                    setShow2FAModal(true);
                    setSuccessMessage('');
                    setFormData({ email: '', password: '' });
                }, 900);
            } else if (data.success) {
                // Usuario NO tiene 2FA — acceso directo
                setSuccessMessage('¡Inicio de sesión exitoso! Redirigiendo...');
                localStorage.setItem('novax-user-data', JSON.stringify({
                    fullName: data.data.nombre_completo || 'Usuario',
                    email: data.data.email,
                    id: data.data.id,
                    login_time: data.data.login_time
                }));
                if (data.token) localStorage.setItem('novax-auth-token', data.token);
                setFormData({ email: '', password: '' });
                setTimeout(() => navigate('/profile'), 1500);
            } else {
                setErrors({ general: response.status === 401 ? 'Email o contraseña incorrectos' : (data.message || 'Error en el inicio de sesión') });
            }
        } catch {
            setErrors({ general: 'Error de conexión. Por favor, verifica que el servidor esté funcionando.' });
        } finally {
            setIsLoading(false);
        }
    };
const handleGmailLogin = () => navigate('/profile');

// ── Handlers modal PIN ────────────────────────────────────────────────────
const openPinModal = () => {
    setPinEmail('');
    setPinDigits(['', '', '', '']);
    setPinError('');
    setPinSuccess('');
    setShowPinModal(true);
};

const closePinModal = () => {
    setShowPinModal(false);
    setPinError('');
    setPinSuccess('');
};

const handlePinDigitChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return;
    const newDigits = [...pinDigits];
    newDigits[index] = value;
    setPinDigits(newDigits);
    setPinError('');
    if (value && index < 3) pinInputRefs[index + 1].current?.focus();
};

const handlePinKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
        pinInputRefs[index - 1].current?.focus();
    } else if (e.key === 'Enter') {
        handlePinSubmit();
    }
};

const handlePinPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasted.length === 4) {
        setPinDigits(pasted.split(''));
        pinInputRefs[3].current?.focus();
    }
};

const handlePinSubmit = async () => {
    const pin = pinDigits.join('');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!pinEmail.trim()) { setPinError('Por favor ingresa tu correo electrónico.'); return; }
    if (!emailRegex.test(pinEmail)) { setPinError('El formato del correo no es válido.'); return; }
    if (pin.length < 4) { setPinError('Ingresa los 4 dígitos del PIN.'); return; }

    setIsPinLoading(true);
    setPinError('');

    try {
        const response = await fetch('http://localhost:8001/api/pin-access/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: pinEmail.trim(), pin })
        });
        const data = await response.json();

        if (data.success && data.requires2FA) {
            // Tiene 2FA activado — abrir modal de Google Authenticator
            setPinSuccess('✅ PIN verificado. Ingresa tu código 2FA.');
            setTimeout(() => {
                setTwoFAEmail(pinEmail.trim());
                setTwoFADigits(['', '', '', '', '', '']);
                setTwoFAError('');
                setTwoFASuccess('');
                setShowPinModal(false);
                setShow2FAModal(true);
                setPinSuccess('');
            }, 900);
        } else if (data.success) {
            setPinSuccess('✅ PIN verificado. Accediendo a tu perfil...');
            localStorage.setItem('novax-user-data', JSON.stringify({
                fullName: data.data.nombre_completo || 'Usuario',
                email: data.data.email,
                id: data.data.id,
                login_time: data.data.login_time
            }));
            if (data.token) localStorage.setItem('novax-auth-token', data.token);
            setTimeout(() => { closePinModal(); navigate('/profile'); }, 1500);
        } else {
            setPinError(data.message || 'PIN incorrecto. Intenta nuevamente.');
            setPinDigits(['', '', '', '']);
            setTimeout(() => pinRef0.current?.focus(), 50);
        }
    } catch {
        setPinError('Error de conexión. Verifica que el servidor esté activo.');
    } finally {
        setIsPinLoading(false);
    }
};

// ── Handlers modal 2FA ────────────────────────────────────────────────────
const handle2FADigitChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return;
    const newDigits = [...twoFADigits];
    newDigits[index] = value;
    setTwoFADigits(newDigits);
    setTwoFAError('');
    if (value && index < 5) twoFARefs[index + 1].current?.focus();
};

const handle2FAKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !twoFADigits[index] && index > 0) {
        twoFARefs[index - 1].current?.focus();
    } else if (e.key === 'Enter') {
        handle2FASubmit();
    }
};

const handle2FAPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
        setTwoFADigits(pasted.split(''));
        twoFARefs[5].current?.focus();
    }
};

const handle2FASubmit = async () => {
    const code = twoFADigits.join('');
    if (code.length < 6) { setTwoFAError('Ingresa los 6 dígitos del código.'); return; }

    setIs2FALoading(true);
    setTwoFAError('');

    try {
        const response = await fetch('http://localhost:8001/api/2fa/verify-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: twoFAEmail, code })
        });
        const data = await response.json();

        if (data.success) {
            setTwoFASuccess('✅ Acceso verificado. Bienvenido a OrionIA...');
            localStorage.setItem('novax-user-data', JSON.stringify({
                fullName: data.data.nombre_completo || 'Usuario',
                email: data.data.email,
                id: data.data.id,
                login_time: data.data.login_time
            }));
            if (data.token) localStorage.setItem('novax-auth-token', data.token);
            setTimeout(() => { setShow2FAModal(false); navigate('/profile'); }, 1500);
        } else {
            setTwoFAError(data.message || 'Código incorrecto. Intenta nuevamente.');
            setTwoFADigits(['', '', '', '', '', '']);
            setTimeout(() => twoFARef0.current?.focus(), 50);
        }
    } catch {
        setTwoFAError('Error de conexión. Verifica que el servidor esté activo.');
    } finally {
        setIs2FALoading(false);
    }
};

return (
    <div className="login-container" key={currentLanguage}>
        <LanguageSelector />

        <nav className="login-nav">
            <div className="nav-brand" onClick={() => navigate('/principal')} style={{ cursor: 'pointer' }}>
                <h1 className="nav-brand-name">OrionIA</h1>
            </div>
        </nav>

        <div className="login-content">
            <div className="login-form-container">
                <div className="form-header">
                    <h2 className="form-title">{t('accessTheFuture')}</h2>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                    {errors.general && <div className="error-message general-error">{errors.general}</div>}
                    {successMessage && <div className="success-message">{successMessage}</div>}

                    {/* Email */}
                    <div className="form-group">
                        <label className="form-label">{t('emailAddress')}</label>
                        <div className="input-container">
                            <span className="input-icon">📧</span>
                            <input
                                type="email" name="email" value={formData.email}
                                onChange={handleInputChange} placeholder={t('emailPlaceholder')}
                                className={`form-input ${errors.email ? 'error' : ''}`} required
                            />
                        </div>
                        {errors.email && <span className="error-text">{errors.email}</span>}
                    </div>

                    {/* Password */}
                    <div className="form-group">
                        <label className="form-label">{t('password')}</label>
                        <div className="input-container">
                            <span className="input-icon">🔒</span>
                            <input
                                type={showPassword ? 'text' : 'password'} name="password"
                                value={formData.password} onChange={handleInputChange}
                                placeholder={t('passwordPlaceholder')}
                                className={`form-input ${errors.password ? 'error' : ''}`} required
                            />
                            <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? '🙈' : '👁️'}
                            </button>
                        </div>
                        {errors.password && <span className="error-text">{errors.password}</span>}
                    </div>

                    {/* Forgot Password */}
                    <div className="forgot-password">
                        <a href="#" className="forgot-link" onClick={(e) => { e.preventDefault(); setShowForgotModal(true); }}>
                            {t('forgotPassword')}
                        </a>
                    </div>

                    <button type="submit" className={`login-button ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
                        {isLoading ? t('loggingIn') : `${t('logIn')} →`}
                    </button>

                    <div className="login-divider">
                        <span className="divider-text">{t('orContinueWith')}</span>
                    </div>

                    <div className="alternative-login">
                        <button type="button" className="alt-login-btn gmail-btn" onClick={handleGmailLogin}>
                            <img src={gmailIcon} alt="Gmail" className="alt-icon-img" />
                            <span className="alt-text">Gmail</span>
                        </button>
                        <button type="button" className="alt-login-btn pin-btn" onClick={openPinModal}>
                            <img src={pinIcon} alt="PIN de Acceso" className="alt-icon-img" />
                            <span className="alt-text">PIN de Acceso</span>
                        </button>
                    </div>

                    <div className="create-account">
                        <span className="create-text">{t('newHere')} </span>
                        <button type="button" className="create-link" onClick={() => { window.location.href = '/register'; }}>
                            {t('createAccount')}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <ForgotPasswordModal isOpen={showForgotModal} onClose={() => setShowForgotModal(false)} />

        {/* ── Modal de inicio de sesión con PIN ────────────────────────── */}
        {showPinModal && (
            <div
                className="pin-modal-overlay"
                onClick={(e) => { if (e.target === e.currentTarget) closePinModal(); }}
            >
                <div className="pin-modal">
                    {/* Header del modal */}
                    <div className="pin-modal-header">
                        <div className="pin-modal-icon-wrap">
                            <img src={pinIcon} alt="PIN" className="pin-modal-icon" />
                        </div>
                        <h3 className="pin-modal-title">Acceso con PIN</h3>
                        <p className="pin-modal-subtitle">
                            Ingresa tu correo y el PIN de 4 dígitos para acceder a tu cuenta
                        </p>
                        <button className="pin-modal-close" onClick={closePinModal} aria-label="Cerrar">✕</button>
                    </div>

                    {/* Cuerpo del modal */}
                    <div className="pin-modal-body">
                        {/* Correo */}
                        <div className="pin-email-group">
                            <label className="pin-email-label">Correo electrónico</label>
                            <div className="pin-email-input-wrap">
                                <span className="pin-email-icon">📧</span>
                                <input
                                    type="email"
                                    className="pin-email-input"
                                    placeholder="tucorreo@ejemplo.com"
                                    value={pinEmail}
                                    onChange={(e) => { setPinEmail(e.target.value); setPinError(''); }}
                                    onKeyDown={(e) => { if (e.key === 'Enter') pinRef0.current?.focus(); }}
                                    autoComplete="email"
                                />
                            </div>
                        </div>

                        {/* Dígitos del PIN */}
                        <div className="pin-digits-label">PIN de acceso (4 dígitos)</div>
                        <div className="pin-digits-row">
                            {pinDigits.map((digit, i) => (
                                <input
                                    key={i}
                                    ref={pinInputRefs[i]}
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handlePinDigitChange(i, e.target.value)}
                                    onKeyDown={(e) => handlePinKeyDown(i, e)}
                                    onPaste={i === 0 ? handlePinPaste : undefined}
                                    className={`pin-digit-input ${pinError ? 'pin-input-error' : ''} ${digit ? 'pin-digit-filled' : ''}`}
                                    autoComplete="off"
                                    aria-label={`Dígito ${i + 1} del PIN`}
                                />
                            ))}
                        </div>

                        {/* Mensajes de error / éxito */}
                        {pinError && (
                            <div className="pin-msg pin-msg-error">
                                <span>⚠️</span> {pinError}
                            </div>
                        )}
                        {pinSuccess && (
                            <div className="pin-msg pin-msg-success">
                                {pinSuccess}
                            </div>
                        )}

                        {/* Botón de verificar */}
                        <button
                            className={`pin-submit-btn ${isPinLoading ? 'pin-submit-loading' : ''}`}
                            onClick={handlePinSubmit}
                            disabled={isPinLoading || !!pinSuccess}
                        >
                            {isPinLoading
                                ? <span className="pin-spinner"></span>
                                : '🔓 Verificar PIN y Acceder'
                            }
                        </button>

                        <p className="pin-modal-note">
                            ¿No tienes PIN configurado?<br />
                            Inicia sesión con correo y contraseña, luego configúralo en tu perfil.
                        </p>
                    </div>
                </div>
            </div>
        )}

        {/* ── Modal de verificación 2FA (Google Authenticator) ─────────── */}
        {show2FAModal && (
            <div
                className="twofa-modal-overlay"
                onClick={(e) => { if (e.target === e.currentTarget && !is2FALoading) setShow2FAModal(false); }}
            >
                <div className="twofa-modal">
                    {/* Header */}
                    <div className="twofa-modal-header">
                        <div className="twofa-header-glow" />
                        <div className="twofa-shield-icon">
                            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M24 4L8 10v12c0 10.5 7 20.3 16 23 9-2.7 16-12.5 16-23V10L24 4z" fill="url(#shieldGrad)" />
                                <path d="M18 24l4 4 8-8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                <defs>
                                    <linearGradient id="shieldGrad" x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
                                        <stop stopColor="#6366f1" />
                                        <stop offset="1" stopColor="#8b5cf6" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>
                        <h3 className="twofa-title">Verificación en 2 pasos</h3>
                        <p className="twofa-subtitle">
                            Abre <strong>Google Authenticator</strong> e ingresa el código de 6 dígitos para <strong>{twoFAEmail}</strong>
                        </p>
                        {!is2FALoading && !twoFASuccess && (
                            <button className="twofa-close-btn" onClick={() => setShow2FAModal(false)} aria-label="Cerrar">✕</button>
                        )}
                    </div>

                    {/* Cuerpo */}
                    <div className="twofa-modal-body">
                        {/* Instrucción visual */}
                        <div className="twofa-instruction-row">
                            <div className="twofa-app-badge">
                                <span className="twofa-app-icon">🔐</span>
                                <span className="twofa-app-name">Google Authenticator</span>
                            </div>
                            <div className="twofa-arrow">→</div>
                            <div className="twofa-code-hint">Código de 6 dígitos</div>
                        </div>

                        {/* Inputs de 6 dígitos */}
                        <div className="twofa-digits-label">Código de verificación</div>
                        <div className="twofa-digits-row">
                            {twoFADigits.map((digit, i) => (
                                <input
                                    key={i}
                                    ref={twoFARefs[i]}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handle2FADigitChange(i, e.target.value)}
                                    onKeyDown={(e) => handle2FAKeyDown(i, e)}
                                    onPaste={i === 0 ? handle2FAPaste : undefined}
                                    className={`twofa-digit-input ${twoFAError ? 'twofa-input-error' : ''} ${digit ? 'twofa-digit-filled' : ''} ${twoFASuccess ? 'twofa-input-success' : ''}`}
                                    autoComplete="one-time-code"
                                    aria-label={`Dígito ${i + 1} del código 2FA`}
                                    disabled={!!twoFASuccess || is2FALoading}
                                />
                            ))}
                        </div>

                        {/* Separador visual entre grupos 3-3 */}
                        <div className="twofa-digits-hint">
                            <span className="twofa-refresh-icon">⏱</span> El código cambia cada 30 segundos
                        </div>

                        {/* Mensajes */}
                        {twoFAError && (
                            <div className="twofa-msg twofa-msg-error">
                                <span className="twofa-msg-icon">⚠️</span>
                                <span>{twoFAError}</span>
                            </div>
                        )}
                        {twoFASuccess && (
                            <div className="twofa-msg twofa-msg-success">
                                <span className="twofa-msg-icon">✅</span>
                                <span>{twoFASuccess}</span>
                            </div>
                        )}

                        {/* Botón principal */}
                        <button
                            className={`twofa-submit-btn ${is2FALoading ? 'twofa-btn-loading' : ''} ${twoFASuccess ? 'twofa-btn-success' : ''}`}
                            onClick={handle2FASubmit}
                            disabled={is2FALoading || !!twoFASuccess || twoFADigits.join('').length < 6}
                        >
                            {is2FALoading ? (
                                <><span className="twofa-spinner" /> Verificando...</>
                            ) : twoFASuccess ? (
                                '✅ Acceso concedido'
                            ) : (
                                '🔐 Ingresar Verificación 2FA'
                            )}
                        </button>

                        <p className="twofa-back-note">
                            ¿No ves el código? Abre <strong>Google Authenticator</strong> y busca la cuenta <em>OrionIA</em>.
                        </p>
                    </div>
                </div>
            </div>
        )}
    </div>
);
};

export default Login;
