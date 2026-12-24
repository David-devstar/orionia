import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import './InactivityLogout.css';

/**
 * Componente que gestiona la expiración de sesión por inactividad
 * 
 * Funcionalidades:
 * - Detecta inactividad del usuario (sin movimiento de mouse, teclado o scroll)
 * - Muestra un modal de advertencia antes de cerrar sesión
 * - Cierra la sesión automáticamente si no hay interacción
 * - Respeta la configuración del usuario (tiempos y activación)
 */
const InactivityLogout = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [showWarning, setShowWarning] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [config, setConfig] = useState({
        inactivityMinutes: 15,
        warningSeconds: 60,
        active: true
    });

    const inactivityTimerRef = useRef(null);
    const warningTimerRef = useRef(null);
    const countdownIntervalRef = useRef(null);

    // Cargar configuración desde el backend
    const loadConfig = useCallback(async () => {
        try {
            const token = localStorage.getItem('novax-auth-token');
            if (!token) return;

            const response = await fetch('http://localhost:8001/api/session-expiration', {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const result = await response.json();
                if (result.success) {
                    setConfig(result.data);
                }
            }
        } catch (error) {
            console.error('Error al cargar configuración de expiración:', error);
        }
    }, []);

    // Cerrar sesión
    const handleLogout = useCallback(async (reason = 'inactivity') => {
        try {
            // Notificar al backend
            const token = localStorage.getItem('novax-auth-token');
            if (token) {
                await fetch('http://localhost:8001/api/login/logout', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ reason })
                });
            }
        } catch (error) {
            console.error('Error al notificar logout:', error);
        }

        // Limpiar sesión local
        localStorage.removeItem('novax-user-data');
        localStorage.removeItem('novax-auth-token');
        localStorage.removeItem('novax-cart-items');
        localStorage.removeItem('novax-favorites');

        // Limpiar fotos de perfil
        localStorage.removeItem('novax-profile-photo');
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('novax-profile-photo-')) {
                localStorage.removeItem(key);
            }
        });

        console.log(`🔒 Sesión cerrada por ${reason}`);
        navigate('/login');
    }, [navigate]);

    // Limpiar todos los timers
    const clearAllTimers = useCallback(() => {
        if (inactivityTimerRef.current) {
            clearTimeout(inactivityTimerRef.current);
            inactivityTimerRef.current = null;
        }
        if (warningTimerRef.current) {
            clearTimeout(warningTimerRef.current);
            warningTimerRef.current = null;
        }
        if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
        }
    }, []);

    // Iniciar cuenta regresiva de advertencia
    const startWarningCountdown = useCallback(() => {
        setShowWarning(true);
        setCountdown(config.warningSeconds);

        // Actualizar countdown cada segundo
        countdownIntervalRef.current = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearAllTimers();
                    handleLogout('inactivity');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        // Timer final para cerrar sesión
        warningTimerRef.current = setTimeout(() => {
            handleLogout('inactivity');
        }, config.warningSeconds * 1000);
    }, [config.warningSeconds, clearAllTimers, handleLogout]);

    // Resetear timer de inactividad
    const resetInactivityTimer = useCallback(() => {
        clearAllTimers();
        setShowWarning(false);

        if (!config.active) return;

        // Calcular tiempo hasta la advertencia
        const timeUntilWarning = (config.inactivityMinutes * 60 - config.warningSeconds) * 1000;

        inactivityTimerRef.current = setTimeout(() => {
            startWarningCountdown();
        }, timeUntilWarning);
    }, [config, clearAllTimers, startWarningCountdown]);

    // Continuar sesión (cerrar modal de advertencia)
    const handleContinueSession = () => {
        resetInactivityTimer();
    };

    // Eventos que resetean el timer de inactividad
    useEffect(() => {
        if (!config.active) {
            clearAllTimers();
            setShowWarning(false);
            return;
        }

        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];

        const handleActivity = () => {
            if (!showWarning) {
                resetInactivityTimer();
            }
        };

        // Agregar listeners
        events.forEach(event => {
            document.addEventListener(event, handleActivity);
        });

        // Iniciar timer al montar
        resetInactivityTimer();

        // Limpiar al desmontar
        return () => {
            events.forEach(event => {
                document.removeEventListener(event, handleActivity);
            });
            clearAllTimers();
        };
    }, [config.active, showWarning, resetInactivityTimer, clearAllTimers]);

    // Cargar configuración al montar y escuchar cambios
    useEffect(() => {
        loadConfig();

        // Escuchar actualizaciones de configuración desde el perfil
        const handleConfigUpdate = (event) => {
            const newConfig = event.detail;
            setConfig(newConfig);
            resetInactivityTimer();
        };

        window.addEventListener('novax-session-expiration-updated', handleConfigUpdate);

        return () => {
            window.removeEventListener('novax-session-expiration-updated', handleConfigUpdate);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadConfig]);

    // No renderizar nada si la funcionalidad está desactivada o no hay advertencia
    if (!config.active || !showWarning) {
        return null;
    }

    return (
        <div className="inactivity-modal-overlay">
            <div className="inactivity-modal">
                <div className="inactivity-modal-icon">⏱️</div>
                <h2 className="inactivity-modal-title">
                    {t('sessionExpirationWarning') || 'Tu sesión está a punto de expirar'}
                </h2>
                <p className="inactivity-modal-message">
                    {t('sessionWillExpire') || `Tu sesión se cerrará automáticamente en ${countdown} segundos debido a inactividad.`}
                </p>
                <div className="inactivity-countdown-circle">
                    <svg className="countdown-svg" width="120" height="120">
                        <circle
                            className="countdown-circle-bg"
                            cx="60"
                            cy="60"
                            r="54"
                        />
                        <circle
                            className="countdown-circle-progress"
                            cx="60"
                            cy="60"
                            r="54"
                            style={{
                                strokeDasharray: 339.292,
                                strokeDashoffset: 339.292 * (1 - countdown / config.warningSeconds)
                            }}
                        />
                    </svg>
                    <div className="countdown-number">{countdown}</div>
                </div>
                <div className="inactivity-modal-actions">
                    <button
                        className="inactivity-btn inactivity-btn-continue"
                        onClick={handleContinueSession}
                    >
                        {t('continueSession') || '✓ Continuar Sesión'}
                    </button>
                    <button
                        className="inactivity-btn inactivity-btn-logout"
                        onClick={() => handleLogout('manual')}
                    >
                        {t('logout') || 'Cerrar Sesión'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InactivityLogout;
