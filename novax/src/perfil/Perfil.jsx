import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import LanguageSelector from '../components/LanguageSelector';
import CitySelector from '../components/CitySelector';
import PhoneInput from '../components/PhoneInput';
import { getCountryFromLocation } from '../data/cities';
import novaxLogo from '../assets/OrionIA.jpeg';
import './Perfil.css';

const Perfil = () => {
    const { t } = useLanguage();
    const { getCartCount, getFavoritesCount } = useCart();
    const navigate = useNavigate();
    const location = useLocation();
    const [activeTab, setActiveTab] = useState('');
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [activeSection, setActiveSection] = useState('personal');
    const [showAppsMenu, setShowAppsMenu] = useState(false);
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    
    // Plan state
    const [activePlanAccordion, setActivePlanAccordion] = useState(false);
    const [userPlan, setUserPlan] = useState(null);
    const [planLoading, setPlanLoading] = useState(false);
    
    // Payment Method state
    const [paymentAccordionOpen, setPaymentAccordionOpen] = useState(false);
    const [paymentStep, setPaymentStep] = useState(1);
    const [paymentMethod, setPaymentMethod] = useState('debit');
    const [cardDetails, setCardDetails] = useState({
        bankName: '',
        number: '',
        name: '',
        expiry: '',
        cvv: '',
        saveCard: true
    });

    const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [showSuccessNotification, setShowSuccessNotification] = useState(false);
    const [successMessage, setSuccessMessage] = useState('Cambios guardados exitosamente');
    const [showPersonalModal, setShowPersonalModal] = useState(false);
    const [showPinNotificationModal, setShowPinNotificationModal] = useState(false);
    const [userData, setUserData] = useState({
        fullName: '',
        email: '',
        phone: '',
        location: '',
        jobTitle: ''
    });
    const [notifications, setNotifications] = useState({ logins: [], emails: [] });

    // Estado para el país actual
    const [currentCountry, setCurrentCountry] = useState('Colombia');

    // Estados para controlar la edición de campos
    const [isEditingPhone, setIsEditingPhone] = useState(false);
    const [isEditingLocation, setIsEditingLocation] = useState(false);
    const [isEditingJobTitle, setIsEditingJobTitle] = useState(false);

    // Estados temporales para los valores mientras se editan
    const [tempPhone, setTempPhone] = useState('');
    const [tempLocation, setTempLocation] = useState('');
    const [tempJobTitle, setTempJobTitle] = useState('');

    // --- Estados para el acordeón de Cambio de Contraseña ---
    const [passwordAccordionOpen, setPasswordAccordionOpen] = useState(false);
    const [pwStep, setPwStep] = useState('email'); // 'email' | 'code' | 'password'
    const [pwEmail, setPwEmail] = useState('');
    const [pwCode, setPwCode] = useState('');
    const [pwCodeVerified, setPwCodeVerified] = useState(false);
    const [pwCurrent, setPwCurrent] = useState('');
    const [pwNew, setPwNew] = useState('');
    const [pwShowCurrent, setPwShowCurrent] = useState(false);
    const [pwShowNew, setPwShowNew] = useState(false);
    const [pwLoading, setPwLoading] = useState(false);
    const [pwError, setPwError] = useState('');
    const [pwSuccess, setPwSuccess] = useState('');

    // --- Estados para el acordeón de PIN de Acceso ---
    const [pinAccordionOpen, setPinAccordionOpen] = useState(false);
    const [pinEmail, setPinEmail] = useState('');
    const [pinCurrent, setPinCurrent] = useState('');
    const [pinValue, setPinValue] = useState('');
    const [pinQuestion, setPinQuestion] = useState('');
    const [pinShowCurrent, setPinShowCurrent] = useState(false);
    const [pinShowPin, setPinShowPin] = useState(false);
    const [pinLoading, setPinLoading] = useState(false);
    const [pinError, setPinError] = useState('');
    const [pinSuccess, setPinSuccess] = useState('');

    // --- Estados para el acordeón de Verificación en Dos Pasos (2FA/MFA) ---
    const [twoFactorAccordionOpen, setTwoFactorAccordionOpen] = useState(false);
    const [is2faActive, setIs2faActive] = useState(false);
    const [twoFactorLoading, setTwoFactorLoading] = useState(false);
    const [twoFactorError, setTwoFactorError] = useState('');
    const [twoFactorSuccess, setTwoFactorSuccess] = useState('');
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [twoFactorSecret, setTwoFactorSecret] = useState('');
    const [twoFactorCode, setTwoFactorCode] = useState('');
    const [remainingTime, setRemainingTime] = useState(60);
    const [twoFactorPassword, setTwoFactorPassword] = useState('');
    const [twoFactorShowPassword, setTwoFactorShowPassword] = useState(false);

    // --- Estados para el acordeón de expiración de sesión ---
    const [sessionExpirationAccordionOpen, setSessionExpirationAccordionOpen] = useState(false);
    const [sessionExpirationLoading, setSessionExpirationLoading] = useState(false);
    const [sessionExpirationSaving, setSessionExpirationSaving] = useState(false);
    const [sessionExpirationError, setSessionExpirationError] = useState('');
    const [sessionExpirationSuccess, setSessionExpirationSuccess] = useState('');
    const [sessionExpiration, setSessionExpiration] = useState({
        inactivityMinutes: 15,
        warningSeconds: 60,
        active: true
    });

    // --- Estados para el acordeón de Notificaciones ---
    const [activeNotifAccordion, setActiveNotifAccordion] = useState(null);
    const [notificationSuccess, setNotificationSuccess] = useState('');
    const [notificationError, setNotificationError] = useState('');
    const [notificationSettings, setNotificationSettings] = useState(() => {
        const saved = localStorage.getItem('novax-notification-settings');
        return saved ? JSON.parse(saved) : {
            whatsappEnabled: false,
            whatsappNumber: '',
            emailNewsletter: true,
            emailUpdates: true,
            emailSecurity: true,
            smsEnabled: false,
            smsNumber: '',
            pushEnabled: false,
            pushAlerts: { mentions: true, groupMessages: false },
            silenceEnabled: false,
            silenceStart: '22:00',
            silenceEnd: '08:00',
            silenceDays: 'everyday'
        };
    });

    const handleSaveNotifications = () => {
        try {
            localStorage.setItem('novax-notification-settings', JSON.stringify(notificationSettings));
            setNotificationSuccess('Preferencias de notificación actualizadas correctamente.');
            setNotificationError('');
            setTimeout(() => setNotificationSuccess(''), 4000);
        } catch (error) {
            setNotificationError('Ocurrió un error al guardar los cambios.');
            setNotificationSuccess('');
            setTimeout(() => setNotificationError(''), 4000);
        }
    };

    // Validación de la nueva contraseña
    const validateNewPassword = (pwd) => {
        if (pwd.length < 8) return 'Mínimo 8 caracteres';
        if (!/[A-Z]/.test(pwd)) return 'Debe contener al menos una mayúscula';
        if (!/[a-z]/.test(pwd)) return 'Debe contener al menos una minúscula';
        if (!/[0-9]/.test(pwd)) return 'Debe contener al menos un número';
        return '';
    };

    const pwNewError = pwNew ? validateNewPassword(pwNew) : '';

    const handlePwSendCode = async () => {
        setPwError('');
        if (!pwEmail) { setPwError('Ingresa tu correo electrónico'); return; }
        setPwLoading(true);
        try {
            const token = getAuthToken();
            const res = await fetch('http://localhost:8001/api/change-password/send-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ email: pwEmail })
            });
            const data = await res.json();
            if (data.success) {
                setPwStep('code');
                setPwSuccess('Código detectado. Auto-completando...');
                
                // Auto-completado automático sin que el usuario vaya al correo
                if (data.data && data.data.code) {
                    const receivedCode = data.data.code;
                    
                    // Efecto visual de escritura rápida
                    let currentCode = '';
                    for (let i = 0; i < receivedCode.length; i++) {
                        setTimeout(() => {
                            currentCode += receivedCode[i];
                            setPwCode(currentCode);
                            if (i === receivedCode.length - 1) {
                                // Cuando termina de llenarse, verificar automáticamente
                                setTimeout(() => {
                                    handlePwVerifyCode(receivedCode);
                                }, 800);
                            }
                        }, i * 150); // Escribe un número cada 150ms
                    }
                }
            } else {
                setPwError(data.message || 'Error al enviar el código');
            }
        } catch {
            setPwError('Error de conexión. Intenta de nuevo.');
        } finally {
            setPwLoading(false);
        }
    };

    const handlePwVerifyCode = async (codeVal) => {
        const codeToCheck = codeVal || pwCode;
        if (codeToCheck.length !== 6) return;
        setPwError('');
        setPwLoading(true);
        try {
            const token = getAuthToken();
            const res = await fetch('http://localhost:8001/api/change-password/verify-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ email: pwEmail, code: codeToCheck })
            });
            const data = await res.json();
            if (data.success) {
                setPwCodeVerified(true);
                setPwStep('password');
                setPwSuccess('Código correcto. Ahora cambia tu contraseña.');
            } else {
                setPwError(data.message || 'Código inválido');
            }
        } catch {
            setPwError('Error de conexión.');
        } finally {
            setPwLoading(false);
        }
    };

    const handlePwExecute = async () => {
        setPwError('');
        const validationErr = validateNewPassword(pwNew);
        if (validationErr) { setPwError(validationErr); return; }
        if (!pwCurrent) { setPwError('Ingresa tu contraseña actual'); return; }
        setPwLoading(true);
        try {
            const token = getAuthToken();
            const res = await fetch('http://localhost:8001/api/change-password/execute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ email: pwEmail, currentPassword: pwCurrent, newPassword: pwNew, code: pwCode })
            });
            const data = await res.json();
            if (data.success) {
                setPwSuccess('¡Contraseña cambiada exitosamente!');
                setPwError('');
                // Reset form
                setTimeout(() => {
                    setPasswordAccordionOpen(false);
                    setPwStep('email');
                    setPwEmail(''); setPwCode(''); setPwCurrent(''); setPwNew('');
                    setPwCodeVerified(false); setPwSuccess(''); setPwError('');
                }, 2500);
            } else {
                setPwError(data.message || 'Error al cambiar la contraseña');
            }
        } catch {
            setPwError('Error de conexión.');
        } finally {
            setPwLoading(false);
        }
    };

    // --- Handler PIN de Acceso ---
    const handlePinSetup = async () => {
        setPinError('');
        setPinSuccess('');

        // Obtener el correo del usuario: primero del estado, si no del localStorage
        const localData = localStorage.getItem('novax-user-data');
        let emailToUse = pinEmail;
        if (!emailToUse && localData) {
            try {
                const parsed = JSON.parse(localData);
                emailToUse = parsed.email || '';
                if (emailToUse) setPinEmail(emailToUse);
            } catch { /* ignorar */ }
        }

        console.log('🔐 handlePinSetup — email:', emailToUse, '| pinCurrent:', pinCurrent ? '***' : '(vacío)', '| pinValue:', pinValue, '| pinQuestion:', pinQuestion);

        // ── Validaciones ─────────────────────────────────────────────────────
        if (!emailToUse) {
            setPinError('No se pudo obtener tu correo. Recarga la página e inténtalo de nuevo.');
            return;
        }
        if (!pinCurrent) {
            setPinError('Debes ingresar tu contraseña actual para confirmar el cambio.');
            return;
        }
        if (!/^\d{4}$/.test(pinValue)) {
            setPinError('El PIN debe ser exactamente 4 dígitos numéricos (0-9).');
            return;
        }
        if (!pinQuestion.trim() || pinQuestion.trim().length < 5) {
            setPinError('La pregunta de seguridad debe tener al menos 5 caracteres.');
            return;
        }

        setPinLoading(true);
        try {
            const token = getAuthToken();
            if (!token) {
                setPinError('Tu sesión ha expirado. Por favor inicia sesión nuevamente.');
                setPinLoading(false);
                return;
            }

            const res = await fetch('http://localhost:8001/api/pin-access/setup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    email: emailToUse,
                    currentPassword: pinCurrent,
                    pin: pinValue,
                    securityQuestion: pinQuestion.trim()
                })
            });

            const data = await res.json();
            console.log('📡 Respuesta del servidor:', data);

            if (data.success) {
                setPinSuccess('✅ PIN configurado exitosamente.');
                // Mostrar modal de confirmación
                setShowPinNotificationModal(true);
                // Limpiar y cerrar formulario después de 3s
                setTimeout(() => {
                    setPinAccordionOpen(false);
                    setPinCurrent('');
                    setPinValue('');
                    setPinQuestion('');
                    setPinSuccess('');
                    setPinError('');
                }, 3000);
            } else {
                setPinError(data.message || 'Error al configurar el PIN. Intenta de nuevo.');
            }
        } catch (err) {
            console.error('❌ Error en handlePinSetup:', err);
            setPinError('Error de conexión con el servidor. Verifica que el backend esté activo.');
        } finally {
            setPinLoading(false);
        }
    };

    // --- Efecto del temporizador de 60 segundos para 2FA ---
    useEffect(() => {
        let interval = null;
        if (twoFactorAccordionOpen && qrCodeUrl) {
            const calculateRemaining = () => {
                const now = Math.floor(Date.now() / 1000);
                return 60 - (now % 60);
            };

            setRemainingTime(calculateRemaining());

            interval = setInterval(() => {
                setRemainingTime(calculateRemaining());
            }, 1000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [twoFactorAccordionOpen, qrCodeUrl]);

    // --- Handlers para 2FA/MFA ---
    const handle2FASetup = async () => {
        setTwoFactorError('');
        setTwoFactorSuccess('');
        setTwoFactorLoading(true);

        try {
            const res = await fetch('http://localhost:8001/api/2fa/setup', {
                method: 'POST',
                headers: getAuthHeaders()
            });

            const data = await res.json();
            if (data.success) {
                setQrCodeUrl(data.qrCodeUrl);
                setTwoFactorSecret(data.secret);
                setTwoFactorCode('');
            } else {
                setTwoFactorError(data.message || 'Error al iniciar configuración 2FA.');
            }
        } catch (err) {
            console.error('Error in handle2FASetup:', err);
            setTwoFactorError('Error de conexión con el servidor. Verifica que el backend esté activo.');
        } finally {
            setTwoFactorLoading(false);
        }
    };

    const handle2FAVerify = async () => {
        setTwoFactorError('');
        setTwoFactorSuccess('');

        if (twoFactorCode.length !== 6) {
            setTwoFactorError('Debes ingresar los 6 dígitos del código.');
            return;
        }

        setTwoFactorLoading(true);

        try {
            const res = await fetch('http://localhost:8001/api/2fa/verify', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ code: twoFactorCode })
            });

            const data = await res.json();
            if (data.success) {
                setIs2faActive(true);
                setTwoFactorSuccess('✅ Verificación de dos pasos (2FA) activada correctamente.');
                
                // Limpiar campos de configuración
                setQrCodeUrl('');
                setTwoFactorSecret('');
                setTwoFactorCode('');

                // Cerrar acordeón después de 3 segundos
                setTimeout(() => {
                    setTwoFactorAccordionOpen(false);
                    setTwoFactorSuccess('');
                }, 3000);
            } else {
                setTwoFactorError(data.message || 'El código es incorrecto o ha expirado.');
            }
        } catch (err) {
            console.error('Error in handle2FAVerify:', err);
            setTwoFactorError('Error de conexión con el servidor.');
        } finally {
            setTwoFactorLoading(false);
        }
    };

    const handle2FADisable = async () => {
        setTwoFactorError('');
        setTwoFactorSuccess('');

        if (!twoFactorPassword) {
            setTwoFactorError('Debes ingresar tu contraseña actual.');
            return;
        }

        setTwoFactorLoading(true);

        try {
            const res = await fetch('http://localhost:8001/api/2fa/disable', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ password: twoFactorPassword })
            });

            const data = await res.json();
            if (data.success) {
                setIs2faActive(false);
                setTwoFactorSuccess('✅ Verificación de dos pasos (2FA) desactivada correctamente.');
                setTwoFactorPassword('');

                // Cerrar acordeón después de 3 segundos
                setTimeout(() => {
                    setTwoFactorAccordionOpen(false);
                    setTwoFactorSuccess('');
                }, 3000);
            } else {
                setTwoFactorError(data.message || 'La contraseña es incorrecta.');
            }
        } catch (err) {
            console.error('Error in handle2FADisable:', err);
            setTwoFactorError('Error de conexión con el servidor.');
        } finally {
            setTwoFactorLoading(false);
        }
    };

    const cancel2FASetup = () => {
        setQrCodeUrl('');
        setTwoFactorSecret('');
        setTwoFactorCode('');
        setTwoFactorError('');
        setTwoFactorSuccess('');
    };

    // Obtener token de autenticación
    const getAuthToken = () => {
        return localStorage.getItem('novax-auth-token');
    };

    // Headers para requests autenticados
    const getAuthHeaders = () => {
        const token = getAuthToken();
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    };

    const loadSessionExpirationSettings = async () => {
        const token = getAuthToken();
        if (!token) return;

        setSessionExpirationLoading(true);
        setSessionExpirationError('');

        try {
            const response = await fetch('http://localhost:8001/api/session-expiration', {
                headers: getAuthHeaders()
            });
            const result = await response.json();

            if (response.ok && result.success) {
                setSessionExpiration({
                    inactivityMinutes: result.data.inactivityMinutes,
                    warningSeconds: result.data.warningSeconds,
                    active: result.data.active
                });
            } else {
                setSessionExpirationError(result.message || t('sessionExpirationLoadError'));
            }
        } catch (error) {
            console.error('Error loading session expiration settings:', error);
            setSessionExpirationError(t('sessionExpirationConnectionError'));
        } finally {
            setSessionExpirationLoading(false);
        }
    };

    const handleSessionExpirationSave = async () => {
        setSessionExpirationError('');
        setSessionExpirationSuccess('');

        if (sessionExpiration.inactivityMinutes < 1 || sessionExpiration.inactivityMinutes > 60) {
            setSessionExpirationError(t('sessionExpirationInactivityValidation'));
            return;
        }

        if (sessionExpiration.warningSeconds < 5 || sessionExpiration.warningSeconds > 60) {
            setSessionExpirationError(t('sessionExpirationWarningValidation'));
            return;
        }

        if (sessionExpiration.warningSeconds >= sessionExpiration.inactivityMinutes * 60) {
            setSessionExpirationError(t('sessionExpirationRelationValidation'));
            return;
        }

        setSessionExpirationSaving(true);

        try {
            const response = await fetch('http://localhost:8001/api/session-expiration', {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(sessionExpiration)
            });
            const result = await response.json();

            if (response.ok && result.success) {
                const nextSettings = {
                    inactivityMinutes: result.data.inactivityMinutes,
                    warningSeconds: result.data.warningSeconds,
                    active: result.data.active
                };
                setSessionExpiration(nextSettings);
                setSessionExpirationSuccess(t('sessionExpirationSaved'));
                window.dispatchEvent(new CustomEvent('novax-session-expiration-updated', {
                    detail: nextSettings
                }));
            } else {
                setSessionExpirationError(result.message || t('sessionExpirationSaveError'));
            }
        } catch (error) {
            console.error('Error saving session expiration settings:', error);
            setSessionExpirationError(t('sessionExpirationConnectionError'));
        } finally {
            setSessionExpirationSaving(false);
        }
    };

    // Cargar datos del usuario desde la base de datos
    const loadUserData = async () => {
        const token = getAuthToken();
        const localUserData = localStorage.getItem('novax-user-data');

        if (!token || !localUserData) {
            console.log('❌ No hay token o datos de usuario, redirigiendo a login');
            navigate('/login');
            return;
        }

        try {
            setIsLoading(true);
            const parsedUserData = JSON.parse(localUserData);

            // Cargar datos básicos del localStorage
            setUserData(prev => ({
                ...prev,
                fullName: parsedUserData.nombre_completo || '',
                email: parsedUserData.email || ''
            }));

            // Cargar información personal desde la base de datos
            const response = await fetch('http://localhost:8001/api/personal-info', {
                headers: getAuthHeaders()
            });

            if (response.ok) {
                const result = await response.json();
                if (result.success && result.data) {
                    const personalInfo = result.data;
                    setUserData(prev => ({
                        ...prev,
                        fullName: personalInfo.nombre_completo || prev.fullName,
                        email: personalInfo.email || prev.email,
                        phone: personalInfo.telefono || '',
                        location: personalInfo.ubicacion || '',
                        jobTitle: personalInfo.cargo || ''
                    }));

                    // Cargar foto de perfil si existe
                    if (personalInfo.foto_perfil) {
                        setProfilePhoto(personalInfo.foto_perfil);
                    }

                    // Actualizar estados temporales
                    setTempPhone(personalInfo.telefono || '');
                    setTempLocation(personalInfo.ubicacion || '');
                    setTempJobTitle(personalInfo.cargo || '');


                }
            } else if (response.status === 404) {
                // No hay información personal guardada, usar datos básicos
                console.log('ℹ️ No hay información personal guardada para este usuario');
            } else if (response.status === 401 || response.status === 403) {
                // Token inválido, redirigir a login
                localStorage.removeItem('novax-auth-token');
                localStorage.removeItem('novax-user-data');
                navigate('/login');
                return;
            } else {
                console.error('Error loading personal info:', response.status);
            }

            // Fetch notifications independientemente de la info personal
            try {
                const notifResponse = await fetch('http://localhost:8001/api/personal-info/notifications', {
                    headers: getAuthHeaders()
                });
                if (notifResponse.ok) {
                    const notifResult = await notifResponse.json();
                    if (notifResult.success) {
                        setNotifications(notifResult.data);
                    }
                }
            } catch (e) {
                console.error('Error fetching notifications:', e);
            }

            // Consultar el estado de verificación de dos pasos (2FA)
            try {
                const twoFactorResponse = await fetch('http://localhost:8001/api/2fa/status', {
                    headers: getAuthHeaders()
                });
                if (twoFactorResponse.ok) {
                    const twoFactorResult = await twoFactorResponse.json();
                    if (twoFactorResult.success) {
                        setIs2faActive(twoFactorResult.active);
                    }
                }
            } catch (e) {
                console.error('Error al obtener estado de 2FA:', e);
            }

            await loadSessionExpirationSettings();

        } catch (error) {
            console.error('Error loading user data:', error);
            // Si hay error de autenticación, redirigir a login
            if (error.message.includes('401') || error.message.includes('403')) {
                localStorage.removeItem('novax-auth-token');
                localStorage.removeItem('novax-user-data');
                navigate('/login');
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Guardar cambios en la base de datos
    const saveUserData = async (updatedData) => {
        const token = getAuthToken();
        if (!token) {
            navigate('/login');
            return false;
        }

        try {
            const response = await fetch('http://localhost:8001/api/personal-info', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    nombre_completo: updatedData.fullName,
                    telefono: updatedData.phone,
                    ubicacion: updatedData.location,
                    cargo: updatedData.jobTitle,
                    foto_perfil: profilePhoto
                })
            });

            if (response.ok) {
                const result = await response.json();
                console.log('✅ Datos guardados exitosamente:', result.message);
                return true;
            } else {
                console.error('Error saving data:', response.status);
                return false;
            }
        } catch (error) {
            console.error('Error saving user data:', error);
            return false;
        }
    };

    // Cargar datos al montar el componente
    useEffect(() => {
        loadUserData();
        fetchUserPlan();
    }, []);

    // Payment Handlers
    const handlePaymentMethodSelect = (method) => {
        setPaymentMethod(method);
    };

    const handlePaymentContinue = () => {
        if (paymentMethod === 'debit') {
            setPaymentStep(2);
        } else {
            // For now, if they select another option, we'll just show an alert or prevent
            alert('Por el momento, solo Tarjeta Débito está habilitada.');
        }
    };

    const handleCardInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        
        let newValue = type === 'checkbox' ? checked : value;
        
        // Auto-format for card number (add spaces loosely or allow custom spacing)
        if (name === 'number') {
            newValue = newValue.replace(/[^0-9\s]/g, '').substring(0, 24);
        }
        
        // Auto-format for expiry (add slash)
        if (name === 'expiry') {
            newValue = newValue.replace(/\D/g, '').substring(0, 4);
            if (newValue.length > 2) {
                newValue = `${newValue.substring(0, 2)}/${newValue.substring(2)}`;
            }
        }
        
        // Limit CVV to 3 or 4 digits
        if (name === 'cvv') {
            newValue = newValue.replace(/\D/g, '').substring(0, 4);
        }

        setCardDetails(prev => ({
            ...prev,
            [name]: newValue
        }));
    };

    const fetchDebitCard = async () => {
        try {
            const token = getAuthToken();
            if (!token) return;
            const res = await fetch('http://localhost:8001/api/payment-method/debit', {
                headers: getAuthHeaders()
            });
            const data = await res.json();
            if (data.success && data.data) {
                setCardDetails({
                    bankName: data.data.Nombre_Banco || '',
                    number: data.data.Numero_Cuenta || '',
                    name: data.data.Nombre_Titular || '',
                    expiry: data.data.Fecha_Vencimiento || '',
                    cvv: data.data.CVV ? data.data.CVV.toString() : '',
                    saveCard: true
                });
            }
        } catch (error) {
            console.error('Error fetching debit card details:', error);
        }
    };

    useEffect(() => {
        if (paymentAccordionOpen) {
            fetchDebitCard();
        }
    }, [paymentAccordionOpen]);

    const submitPayment = async () => {
        const { bankName, number, name, expiry, cvv } = cardDetails;

        if (!bankName) {
            alert('Por favor, selecciona un banco.');
            return;
        }
        
        const cleanNumber = number.replace(/\s+/g, '');
        if (!cleanNumber || cleanNumber.length < 8 || cleanNumber.length > 20) {
            alert('Por favor, ingresa un número de cuenta válido (de 8 a 20 dígitos).');
            return;
        }
        if (!name) {
            alert('Por favor, ingresa el nombre del titular.');
            return;
        }
        if (!expiry || !/^\d{2}\/\d{2}$/.test(expiry)) {
            alert('Por favor, ingresa una fecha de vencimiento válida (MM/AA).');
            return;
        }
        if (!cvv || cvv.length < 3) {
            alert('Por favor, ingresa un CVV válido de 3 o 4 dígitos.');
            return;
        }

        try {
            const token = getAuthToken();
            if (!token) {
                alert('No se pudo autenticar la sesión. Por favor, inicia sesión de nuevo.');
                return;
            }

            const res = await fetch('http://localhost:8001/api/payment-method/debit', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    Nombre_Banco: bankName,
                    Numero_Cuenta: number,
                    Nombre_Titular: name,
                    Fecha_Vencimiento: expiry,
                    CVV: cvv
                })
            });

            const data = await res.json();
            if (data.success) {
                setSuccessMessage('Método de pago guardado exitosamente.');
                setShowSuccessNotification(true);
                setPaymentAccordionOpen(false);
                setTimeout(() => {
                    setShowSuccessNotification(false);
                }, 3000);
            } else {
                alert(data.message || 'Error al guardar el método de pago.');
            }
        } catch (error) {
            console.error('Error saving payment method:', error);
            alert('Error al guardar el método de pago. Por favor, intente de nuevo.');
        }
    };

    const fetchUserPlan = async () => {
        setPlanLoading(true);
        try {
            const token = getAuthToken();
            if (!token) return;
            const res = await fetch('http://localhost:8001/api/plan/user', {
                headers: getAuthHeaders()
            });
            if (res.ok) {
                const data = await res.json();
                setUserPlan(data);
            }
        } catch (error) {
            console.error('Error fetching user plan:', error);
        } finally {
            setPlanLoading(false);
        }
    };

    const handleChangePlan = async (id_plan) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:8001/api/plan/user', {
                method: 'PUT',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ id_plan })
            });
            if (res.ok) {
                fetchUserPlan();
            } else {
                alert('Error al cambiar de plan.');
            }
        } catch (error) {
            console.error('Error changing user plan:', error);
            alert('Error de conexión.');
        }
    };

    // ── Magic Link Auto-Verify ─────────────────────────────────────────────────
    // Si el usuario llegó desde el enlace del correo (?pwcode=...&pwemail=...)
    // se abre automáticamente el modal de seguridad, el acordeón de Contraseña
    // y se dispara la verificación del código sin que el usuario tenga que escribir nada.
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const magicCode  = params.get('pwcode');
        const magicEmail = params.get('pwemail');

        if (!magicCode || !magicEmail) return;

        // Limpiar los parámetros de la URL para que no queden expuestos
        navigate('/profile', { replace: true });

        // Esperar a que el usuario esté cargado (breve delay), luego auto-abrir
        const timer = setTimeout(async () => {
            // 1. Abrir modal de Seguridad
            setActiveSection('security');

            // 2. Abrir el acordeón de contraseña en paso 'code' con los datos del magic link
            setPwEmail(magicEmail);
            setPwCode(magicCode);
            setPwStep('code');
            setPasswordAccordionOpen(true);
            setPwSuccess('✉️ Verificando código automáticamente...');
            setPwError('');

            // 3. Llamar al backend para verificar el código automáticamente
            setPwLoading(true);
            try {
                const token = localStorage.getItem('novax-auth-token');
                const res = await fetch('http://localhost:8001/api/change-password/verify-code', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ email: magicEmail, code: magicCode })
                });
                const data = await res.json();
                if (data.success) {
                    setPwCodeVerified(true);
                    setPwStep('password');
                    setPwSuccess('✅ Código verificado. Ahora ingresa tu nueva contraseña.');
                } else {
                    setPwStep('email');
                    setPwError(data.message || 'El enlace ha expirado. Solicita uno nuevo.');
                    setPwSuccess('');
                }
            } catch {
                setPwStep('email');
                setPwError('Error de conexión al verificar el código.');
                setPwSuccess('');
            } finally {
                setPwLoading(false);
            }
        }, 800); // Pequeño delay para que el componente termine de cargar

        return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.search]);

    // Actualizar país cuando cambie la ubicación
    useEffect(() => {
        if (userData.location) {
            const country = getCountryFromLocation(userData.location);
            if (country) {
                setCurrentCountry(country);
            }
        }
    }, [userData.location]);

    // Cerrar dropdown de notificaciones al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showNotificationDropdown && !event.target.closest('.notification-container')) {
                setShowNotificationDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showNotificationDropdown]);


    const handleLogoClick = () => {
        navigate('/principal', { state: { fromProfile: true } });
    };

    const handleLogout = () => {
        // Eliminar TODOS los datos de sesión
        localStorage.removeItem('novax-user-data');
        localStorage.removeItem('novax-auth-token');
        localStorage.removeItem('novax-cart-items');
        localStorage.removeItem('novax-favorites');

        // Eliminar todas las fotos de perfil
        localStorage.removeItem('novax-profile-photo');
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('novax-profile-photo-')) {
                localStorage.removeItem(key);
            }
        });

        console.log('✅ Sesión cerrada y datos limpiados');
        navigate('/login');
    };

    const handleMenuClick = () => {
        setShowAppsMenu(!showAppsMenu);
    };

    const handleNotificationClick = () => {
        setShowNotificationDropdown(!showNotificationDropdown);
    };

    // Funciones para manejar la edición de campos
    const handleEditPhone = async () => {
        if (isEditingPhone) {
            const updatedData = { ...userData, phone: tempPhone };
            const saved = await saveUserData(updatedData);
            if (saved) {
                setUserData(updatedData);
                setIsEditingPhone(false);
            }
        } else {
            setTempPhone(userData.phone);
            setIsEditingPhone(true);
        }
    };

    const handleEditLocation = async () => {
        if (isEditingLocation) {
            const updatedData = { ...userData, location: tempLocation };
            const saved = await saveUserData(updatedData);
            if (saved) {
                setUserData(updatedData);
                setIsEditingLocation(false);
            }
        } else {
            setTempLocation(userData.location);
            setIsEditingLocation(true);
        }
    };

    const handleEditJobTitle = async () => {
        if (isEditingJobTitle) {
            const updatedData = { ...userData, jobTitle: tempJobTitle };
            const saved = await saveUserData(updatedData);
            if (saved) {
                setUserData(updatedData);
                setIsEditingJobTitle(false);
            }
        } else {
            setTempJobTitle(userData.jobTitle);
            setIsEditingJobTitle(true);
        }
    };

    const handleCancelEdit = (field) => {
        switch (field) {
            case 'phone':
                setTempPhone(userData.phone);
                setIsEditingPhone(false);
                break;
            case 'location':
                setTempLocation(userData.location);
                setIsEditingLocation(false);
                break;
            case 'jobTitle':
                setTempJobTitle(userData.jobTitle);
                setIsEditingJobTitle(false);
                break;
            default:
                break;
        }
    };

    // Función para manejar la carga de foto de perfil
    const handlePhotoChange = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                // Validar tamaño (máximo 5MB)
                if (file.size > 5 * 1024 * 1024) {
                    alert('❌ La foto es muy grande. Máximo 5MB permitido.');
                    return;
                }

                // Convertir a base64
                const reader = new FileReader();
                reader.onloadend = async () => {
                    const base64String = reader.result;
                    setProfilePhoto(base64String);

                    // Guardar inmediatamente en la base de datos
                    const updatedData = { ...userData };
                    await saveUserData(updatedData);
                    console.log('✅ Foto actualizada y guardada en la base de datos.');
                };
                reader.readAsDataURL(file);
            }
        };
        input.click();
    };

    // Función para guardar todos los cambios
    const handleSaveAllChanges = async () => {
        try {
            // Preparar todos los datos del usuario incluyendo la foto
            const updatedData = {
                fullName: userData.fullName,
                phone: userData.phone,
                location: userData.location,
                jobTitle: userData.jobTitle
            };

            console.log('💾 Guardando todos los cambios en el backend...');

            // Llamar a la función que guarda en el backend
            const saved = await saveUserData(updatedData);

            if (saved) {
                console.log('✅ Todos los cambios guardados exitosamente en la base de datos');

                // Mostrar notificación de éxito
                setSuccessMessage('Cambios guardados exitosamente');
                setShowSuccessNotification(true);

                // Ocultar notificación después de 3 segundos
                setTimeout(() => {
                    setShowSuccessNotification(false);
                }, 3000);
            } else {
                console.error('❌ Error al guardar los cambios');
                alert('Error al guardar los cambios. Por favor, inténtalo de nuevo.');
            }
        } catch (error) {
            console.error('❌ Error al guardar cambios:', error);
            alert('Error al guardar los cambios. Por favor, inténtalo de nuevo.');
        }
    };

    const handleSettingClick = (setting) => {
        setActiveSection(setting);
    };

    // Servicios de OrionIA para el Apps Menu
    const orioniaServices = [
        {
            id: 'tech',
            title: t('technology'),
            icon: 'tech',
            tags: []
        },
        {
            id: 'data',
            title: t('data'),
            icon: 'data',
            tags: []
        },
        {
            id: 'finance',
            title: t('finance'),
            icon: 'finance',
            tags: []
        },
        {
            id: 'security',
            title: t('security'),
            icon: 'security',
            tags: []
        },
        {
            id: 'ai',
            title: t('ai'),
            icon: 'ai',
            tags: []
        },
        {
            id: 'business',
            title: t('businessManagement'),
            icon: 'business',
            tags: []
        }
    ];

    const orioniaProducts = [
        {
            id: 'finantech',
            title: t('finantech'),
            icon: 'finantech',
            tags: []
        }
    ];

    const renderServiceIcon = (iconType) => {
        switch (iconType) {
            case 'tech':
                return (
                    <div className="tech-visual-card">
                        <div className="laptop-screen-card">
                            <div className="screen-content-card">
                                <div className="code-lines-card"></div>
                            </div>
                        </div>
                        <div className="laptop-base-card"></div>
                    </div>
                );
            case 'data':
                return (
                    <div className="data-visual-card">
                        <div className="bar-chart-icon-card">
                            <div className="bar-card bar-1-card"></div>
                            <div className="bar-card bar-2-card"></div>
                            <div className="bar-card bar-3-card"></div>
                        </div>
                    </div>
                );
            case 'finance':
                return (
                    <div className="finance-visual-card">
                        <div className="coin-icon-card">
                            <div className="coin-symbol-card">$</div>
                        </div>
                        <div className="coin-stack-card"></div>
                    </div>
                );
            case 'security':
                return (
                    <div className="security-visual-card">
                        <div className="shield-outer-card"></div>
                        <div className="shield-inner-card"></div>
                        <div className="lock-icon-card">🔒</div>
                    </div>
                );
            case 'ai':
                return (
                    <div className="ai-brain-visual-card small-card">
                        <div className="brain-core-card"></div>
                        <div className="neural-connections-card">
                            <div className="connection-node-card node-1-card"></div>
                            <div className="connection-node-card node-2-card"></div>
                            <div className="connection-node-card node-3-card"></div>
                        </div>
                    </div>
                );
            case 'business':
                return (
                    <div className="business-visual-card">
                        <div className="briefcase-icon-card">
                            <div className="briefcase-handle-card"></div>
                            <div className="briefcase-body-card"></div>
                        </div>
                    </div>
                );
            case 'finantech':
                return (
                    <div className="finantech-visual">
                        <div className="finantech-node">
                            <div className="node-icon">$</div>
                            <div className="node-pulse"></div>
                        </div>
                        <div className="tech-circuits">
                            <div className="circuit line-1"></div>
                            <div className="circuit line-2"></div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    // Mostrar loading mientras se cargan los datos
    if (isLoading) {
        return (
            <div className="profile-container">
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Cargando perfil...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-container">
            {/* Contenedor del Header Navigation - Separado */}
            <div className="header-navigation-container">
                <header className="profile-header">
                    <button className="menu-button" onClick={handleMenuClick}>
                        <div className="menu-dots">
                            <div className="dot"></div>
                            <div className="dot"></div>
                            <div className="dot"></div>
                            <div className="dot"></div>
                            <div className="dot"></div>
                            <div className="dot"></div>
                            <div className="dot"></div>
                            <div className="dot"></div>
                            <div className="dot"></div>
                        </div>
                    </button>

                    <div className="header-logo" onClick={handleLogoClick}>
                        <div className="logo-circle">
                            <img src={novaxLogo} alt="OrionIA" className="logo-image" />
                        </div>
                        <span className="logo-text">OrionIA</span>
                    </div>

                    <div className="header-right">
                        <LanguageSelector fixed={false} />
                        <div className="notification-container">
                            <button className="notification-button" onClick={handleNotificationClick}>
                                <span className="notification-icon">🔔</span>
                                {(getCartCount() + getFavoritesCount() + notifications.logins.length + notifications.emails.length) > 0 && (
                                    <span className="notification-badge">{getCartCount() + getFavoritesCount() + notifications.logins.length + notifications.emails.length}</span>
                                )}
                            </button>

                            {/* Notification Dropdown */}
                            {showNotificationDropdown && (
                                <div className="notification-dropdown">
                                    <div className="notification-dropdown-header">
                                        <h3>Notificaciones</h3>
                                    </div>
                                    <div className="notification-dropdown-content">
                                        {getCartCount() > 0 && (
                                            <div className="notification-item cart-notification">
                                                <div className="notification-item-icon">🛒</div>
                                                <div className="notification-item-content">
                                                    <div className="notification-item-title">
                                                        Productos pendientes en el carrito
                                                    </div>
                                                    <div className="notification-item-desc">
                                                        Tienes {getCartCount()} {getCartCount() === 1 ? 'producto' : 'productos'} esperando en tu carrito de compras
                                                    </div>
                                                    <button
                                                        className="notification-action-btn"
                                                        onClick={() => {
                                                            setShowNotificationDropdown(false);
                                                            navigate('/store', { state: { fromProfile: true, activeTab: 'carrito' } });
                                                        }}
                                                    >
                                                        Ver carrito
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {getFavoritesCount() > 0 && (
                                            <div className="notification-item favorites-notification">
                                                <div className="notification-item-icon">❤️</div>
                                                <div className="notification-item-content">
                                                    <div className="notification-item-title">
                                                        Productos marcados como favoritos
                                                    </div>
                                                    <div className="notification-item-desc">
                                                        Tienes {getFavoritesCount()} {getFavoritesCount() === 1 ? 'producto favorito' : 'productos favoritos'} en tu lista de deseos
                                                    </div>
                                                    <button
                                                        className="notification-action-btn"
                                                        onClick={() => {
                                                            setShowNotificationDropdown(false);
                                                            navigate('/store', { state: { fromProfile: true, activeTab: 'favoritos' } });
                                                        }}
                                                    >
                                                        Ver favoritos
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {notifications.emails.map((email) => (
                                            <div className="notification-item" key={`email-${email.Id_Correo}`} style={{borderLeft: '4px solid #60a5fa'}}>
                                                <div className="notification-item-icon" style={{fontSize: '1.2rem', color: '#60a5fa'}}>📧</div>
                                                <div className="notification-item-content">
                                                    <div className="notification-item-title" style={{fontSize: '0.9rem', fontWeight: 'bold'}}>{email.Asunto}</div>
                                                    <div className="notification-item-desc" style={{fontSize: '0.8rem'}}>De: {email.Remitente}</div>
                                                    <div className="notification-item-desc" style={{fontSize: '0.75rem', color: '#9ca3af', marginTop: '4px'}}>
                                                        {new Date(email.Fecha).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {notifications.logins.map((login) => (
                                            <div className="notification-item" key={`login-${login.id}`} style={{borderLeft: '4px solid #34d399'}}>
                                                <div className="notification-item-icon" style={{fontSize: '1.2rem', color: '#34d399'}}>🔐</div>
                                                <div className="notification-item-content">
                                                    <div className="notification-item-title" style={{fontSize: '0.9rem', fontWeight: 'bold'}}>Nuevo inicio de sesión</div>
                                                    <div className="notification-item-desc" style={{fontSize: '0.8rem'}}>Se detectó un acceso a tu cuenta.</div>
                                                    <div className="notification-item-desc" style={{fontSize: '0.75rem', color: '#9ca3af', marginTop: '4px'}}>
                                                        {new Date(login.last_login).toLocaleString()}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {getCartCount() === 0 && getFavoritesCount() === 0 && notifications.logins.length === 0 && notifications.emails.length === 0 && (
                                            <div className="notification-empty">
                                                <div className="notification-empty-icon">🔔</div>
                                                <div className="notification-empty-text">
                                                    No tienes notificaciones pendientes
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>
            </div>

            {/* Apps Menu Overlay */}
            {showAppsMenu && (
                <div className="apps-menu-overlay" onClick={handleMenuClick}>
                    <div className="apps-menu-container" onClick={(e) => e.stopPropagation()}>
                        <div className="apps-menu-header">
                            <h2 className="apps-menu-title">Servicios OrionIA Cloud</h2>
                            <button className="apps-menu-close" onClick={handleMenuClick}>✕</button>
                        </div>

                        <div className="apps-menu-content-wrapper">
                            {/* Services Grid */}
                            <div className="orionia-services-grid">
                                {orioniaServices.map((service) => (
                                    <div 
                                        className="orionia-service-card" 
                                        key={service.id}
                                        onClick={() => {
                                            if (service.id === 'tech') {
                                                setShowAppsMenu(false);
                                                navigate('/infrastructure');
                                            }
                                        }}
                                        style={{ cursor: service.id === 'tech' ? 'pointer' : 'default' }}
                                    >
                                        <div className="service-card-header">
                                            <div className="service-card-icon-wrapper">
                                                {renderServiceIcon(service.icon)}
                                            </div>
                                            <h3 className="service-card-title">{service.title}</h3>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Products Section */}
                            <div className="apps-menu-section-header">
                                <h2 className="apps-menu-section-title">{t('orioniaProducts')}</h2>
                            </div>

                            <div className="orionia-services-grid">
                                {orioniaProducts.map((product) => (
                                    <div className="orionia-service-card" key={product.id}>
                                        <div className="service-card-header">
                                            <div className="service-card-icon-wrapper">
                                                {renderServiceIcon(product.icon)}
                                            </div>
                                            <h3 className="service-card-title">{product.title}</h3>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Top Profile Section - Centered */}
            <section className="profile-top-section">
                <div className="profile-info-container">
                    <div className="profile-photo-section">
                        <div className="profile-photo-wrapper">
                            {profilePhoto ? (
                                <img src={profilePhoto} alt="Profile" className="profile-photo-large" />
                            ) : (
                                <div className="profile-photo-placeholder-large">
                                    <span className="photo-placeholder-icon-large">👤</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="profile-name-section">
                        <h1 className="profile-name-large">{userData.fullName}</h1>
                        <p className="profile-membership">
                            <span className="membership-title">MIEMBRO ELITE</span>
                            <span className="membership-date"> desde 2026</span>
                        </p>
                    </div>

                    <div className="profile-actions-container">
                        <div className="profile-action-btn" onClick={() => navigate('/splash')}>
                            <div className="action-circle">
                                <span className="action-icon">🏠</span>
                                <span className="action-label">Plataforma OrionIA</span>
                            </div>
                        </div>

                        <div className="profile-action-btn" onClick={() => navigate('/store', { state: { fromProfile: true } })}>
                            <div className="action-circle">
                                <span className="action-icon">🛒</span>
                                {getCartCount() > 0 && (
                                    <span className="nav-badge">{getCartCount()}</span>
                                )}
                                {getFavoritesCount() > 0 && (
                                    <span className="nav-badge favorites-badge">{getFavoritesCount()}</span>
                                )}
                                <span className="action-label">Tienda</span>
                            </div>
                        </div>

                        <div className="profile-action-btn" onClick={() => navigate('/ServicioCliente')}>
                            <div className="action-circle">
                                <span className="action-icon">🎧</span>
                                <span className="action-label">Servicio al cliente</span>
                            </div>
                        </div>

                        <div className="profile-action-btn" onClick={() => navigate('/correo')}>
                            <div className="action-circle">
                                <span className="action-icon">📧</span>
                                <span className="action-label">Email</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contenedor del Secondary Navigation - Nueva posición */}
            <div className="secondary-navigation-container">
                <nav className="secondary-navigation">
                    <div className="secondary-nav-container">
                        <div className="nav-links">
                            <a
                                href="#"
                                className="nav-link"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate('/principal', { state: { activeTab: 'home', fromProfile: true } });
                                }}
                            >
                                {t('home')}
                            </a>
                            <a
                                href="#"
                                className="nav-link"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate('/principal', { state: { activeTab: 'services', fromProfile: true } });
                                }}
                            >
                                {t('services')}
                            </a>
                            <a
                                href="#"
                                className="nav-link"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate('/principal', { state: { activeTab: 'products', fromProfile: true } });
                                }}
                            >
                                {t('products')}
                            </a>
                            <a
                                href="#"
                                className="nav-link"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate('/principal', { state: { activeTab: 'about', fromProfile: true } });
                                }}
                            >
                                {t('aboutUs')}
                            </a>
                        </div>

                        {/* Botón Cerrar Sesión en el menú */}
                        <button className="logout-button-nav" onClick={handleLogout}>
                            <div className="logout-icon">
                                <span className="logout-icon-symbol">🚪</span>
                            </div>
                            <span className="logout-text">Cerrar sesión</span>
                        </button>
                    </div>
                </nav>
            </div>

            {/* Main Content - 3 Column Grid */}
            <main className="profile-grid-layout">
                <div className="grid-header">
                    <h1 className="grid-title">Configuración de Cuenta</h1>
                    <p className="grid-subtitle">Administra tu perfil, seguridad y preferencias</p>
                </div>

                <div className="settings-grid">
                    {/* 1. Información Personal */}
                    <div className="settings-grid-card info-card" onClick={() => setShowPersonalModal(true)}>
                        <div className="card-top-accent"></div>
                        <div className="card-icon-wrapper">
                            <svg className="card-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                        </div>
                        <div className="card-content">
                            <span className="card-title">Información Personal</span>
                            <span className="card-description">Nombre, foto, biografía y preferencias</span>
                        </div>
                        <div className="card-action-footer">
                            <span className="card-action-text">EDITAR PERFIL</span>
                            <span className="card-action-icon">›</span>
                        </div>
                    </div>

                    {/* 2. Seguridad y Acceso */}
                    <div className="settings-grid-card security-card-item" onClick={() => setActiveSection('security')}>
                        <div className="card-top-accent"></div>
                        <div className="card-icon-wrapper">
                            <svg className="card-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                            </svg>
                        </div>
                        <div className="card-content">
                            <span className="card-title">Seguridad y Acceso</span>
                            <span className="card-description">Contraseña, 2FA y sesiones activas</span>
                        </div>
                        <div className="card-action-footer">
                            <span className="card-action-text">PROTEGER CUENTA</span>
                            <span className="card-action-icon">›</span>
                        </div>
                    </div>

                    {/* 3. Notificaciones */}
                    <div className="settings-grid-card notifications-card" onClick={() => setActiveSection('notifications')}>
                        <div className="card-top-accent"></div>
                        <div className="card-icon-wrapper">
                            <svg className="card-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                            </svg>
                        </div>
                        <div className="card-content">
                            <span className="card-title">Notificaciones</span>
                            <span className="card-description">Alertas, correos y preferencias de aviso</span>
                        </div>
                        <div className="card-action-footer">
                            <span className="card-action-text">CONFIGURAR ALERTAS</span>
                            <span className="card-action-icon">›</span>
                        </div>
                    </div>

                    {/* 4. Conexiones e IA */}
                    <div className="settings-grid-card connections-card" onClick={() => setActiveSection('connections')}>
                        <div className="card-top-accent"></div>
                        <div className="card-icon-wrapper">
                            <svg className="card-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                <polyline points="7.5 4.21 12 6.81 16.5 4.21" />
                                <polyline points="7.5 19.79 7.5 14.6 3 12" />
                                <polyline points="21 12 16.5 14.6 16.5 19.79" />
                                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                <line x1="12" y1="22.08" x2="12" y2="12" />
                            </svg>
                        </div>
                        <div className="card-content">
                            <span className="card-title">Conexiones e IA</span>
                            <span className="card-description">Modelos de IA, APIs y herramientas externas</span>
                        </div>
                        <div className="card-action-footer">
                            <span className="card-action-text">GESTIONAR APIS</span>
                            <span className="card-action-icon">›</span>
                        </div>
                    </div>

                    {/* 5. Plan y Facturación */}
                    <div className="settings-grid-card billing-card" onClick={() => setActiveSection('billing')}>
                        <div className="card-top-accent"></div>
                        <div className="card-icon-wrapper">
                            <svg className="card-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                                <line x1="1" y1="10" x2="23" y2="10" />
                            </svg>
                        </div>
                        <div className="card-content">
                            <span className="card-title">Plan y Facturación</span>
                            <span className="card-description">Suscripción activa, pagos y facturas</span>
                        </div>
                        <div className="card-action-footer">
                            <span className="card-action-text">VER SUSCRIPCIÓN</span>
                            <span className="card-action-icon">›</span>
                        </div>
                    </div>

                    {/* 6. Gestión de la Cuenta */}
                    <div className="settings-grid-card management-card" onClick={() => setActiveSection('management')}>
                        <div className="card-top-accent"></div>
                        <div className="card-icon-wrapper">
                            <svg className="card-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="3" />
                                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                            </svg>
                        </div>
                        <div className="card-content">
                            <span className="card-title">Gestión de la Cuenta</span>
                            <span className="card-description">Privacidad, datos y opciones avanzadas</span>
                        </div>
                        <div className="card-action-footer">
                            <span className="card-action-text">ZONA AVANZADA</span>
                            <span className="card-action-icon">›</span>
                        </div>
                    </div>
                </div>

                <div className="profile-status-tags">
                    <div className="status-tag">
                        <svg className="tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                        <span>{userPlan ? `Plan ${userPlan.plan_name} activo` : 'Plan activo'}</span>
                    </div>
                    <div className="status-tag">
                        <svg className="tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                        <span>Cuenta protegida con {is2faActive ? '2FA' : 'contraseña'}</span>
                    </div>
                    <div className="status-tag">
                        <svg className="tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                        <span>2 modelos de IA conectados</span>
                    </div>
                </div>
            </main>

            {/* Modal para otras secciones (Seguridad, etc.) */}
            {activeSection !== 'personal' && activeSection !== 'grid' && activeSection !== '' && (
                <div className="modal-overlay" onClick={() => setActiveSection('grid')}>
                    <div className="modal-container" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>
                                {activeSection === 'security' ? 'Seguridad y Acceso' :
                                    activeSection === 'notifications' ? 'Notificaciones y privacidad' :
                                        activeSection === 'connections' ? 'Conexiones y Servicios' :
                                            activeSection === 'billing' ? 'Plan y Facturación' : 'Gestión de la Cuenta'}
                            </h2>
                            <button className="modal-close" onClick={() => setActiveSection('grid')}>✕</button>
                        </div>
                        <div className="modal-body">
                            {showSuccessNotification && (
                                <div className="success-notification modal-success">
                                    <div className="success-icon">✅</div>
                                    <span className="success-text">{successMessage}</span>
                                </div>
                            )}
                            {activeSection === 'security' ? (
                                <div className="security-options-wrapper fade-in" key="security">
                                    <div className="security-card">
                                        <div className="security-card-icon">🔄</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">Recuperación de Cuenta</span>
                                            <span className="security-card-desc">Opciones para recuperar el acceso</span>
                                        </div>
                                        <div className="security-card-chevron">⌵</div>
                                    </div>

                                    {/* Tarjeta PIN de Acceso con Acordeón */}
                                    <div
                                        className={`security-card password-accordion-card ${pinAccordionOpen ? 'accordion-open' : ''}`}
                                        onClick={() => {
                                            if (!pinAccordionOpen) {
                                                setPinEmail(userData.email || '');
                                                setPinError(''); setPinSuccess('');
                                            }
                                            setPinAccordionOpen(!pinAccordionOpen);
                                        }}
                                    >
                                        <div className="security-card-icon">⠿</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">PIN de acceso</span>
                                            <span className="security-card-desc">Configurar un PIN numérico de 4 dígitos</span>
                                        </div>
                                        <div className={`security-card-chevron pw-chevron ${pinAccordionOpen ? 'chevron-up' : ''}`}>⌵</div>
                                    </div>

                                    {/* Acordeón del formulario de PIN */}
                                    <div className={`pw-accordion-body ${pinAccordionOpen ? 'pw-accordion-expanded' : ''}`} onClick={e => e.stopPropagation()}>
                                        <div className="pw-form-inner">

                                            {/* Mensajes de estado */}
                                            {pinError   && <div className="pw-alert pw-alert-error"><span>⚠️</span> {pinError}</div>}
                                            {pinSuccess  && <div className="pw-alert pw-alert-success"><span>✅</span> {pinSuccess}</div>}

                                            {/* Banner de seguridad */}
                                            <div className="pin-security-banner">
                                                <span className="pin-security-icon">🔐</span>
                                                <div>
                                                    <span className="pin-security-title">Configuración Segura de PIN</span>
                                                    <span className="pin-security-sub">Tu PIN se almacenará encriptado. Nunca lo compartiremos.</span>
                                                </div>
                                            </div>

                                            {/* Correo (solo lectura) */}
                                            <div className="pw-field-group">
                                                <label className="pw-label">
                                                    <span className="pw-label-icon">📧</span> Correo registrado
                                                </label>
                                                <div className="pw-input-wrapper">
                                                    <input
                                                        className="pw-input pw-input-readonly"
                                                        type="email"
                                                        value={pinEmail}
                                                        readOnly
                                                        tabIndex={-1}
                                                    />
                                                    <span className="pw-input-badge">Verificado ✓</span>
                                                </div>
                                            </div>

                                            {/* Contraseña actual */}
                                            <div className="pw-field-group">
                                                <label className="pw-label">
                                                    <span className="pw-label-icon">🔑</span> Contraseña actual
                                                </label>
                                                <div className="pw-input-wrapper">
                                                    <input
                                                        className="pw-input"
                                                        type={pinShowCurrent ? 'text' : 'password'}
                                                        placeholder="Tu contraseña actual"
                                                        value={pinCurrent}
                                                        onChange={e => setPinCurrent(e.target.value)}
                                                    />
                                                    <button
                                                        className="pw-eye-btn"
                                                        type="button"
                                                        onClick={e => { e.stopPropagation(); setPinShowCurrent(!pinShowCurrent); }}
                                                    >
                                                        {pinShowCurrent ? '🙈' : '👁️'}
                                                    </button>
                                                </div>
                                            </div>

                                            {/* PIN - inputs separados */}
                                            <div className="pw-field-group">
                                                <label className="pw-label">
                                                    <span className="pw-label-icon">🔢</span> Nuevo PIN (4 dígitos)
                                                </label>
                                                <div className="pin-digit-row">
                                                    {[0,1,2,3].map(i => (
                                                        <input
                                                            key={i}
                                                            id={`pin-digit-${i}`}
                                                            className={`pin-digit-box ${pinValue[i] ? 'pin-digit-filled' : ''}`}
                                                            type={pinShowPin ? 'text' : 'password'}
                                                            maxLength={1}
                                                            inputMode="numeric"
                                                            pattern="[0-9]"
                                                            value={pinValue[i] || ''}
                                                            onChange={e => {
                                                                const v = e.target.value.replace(/\D/g, '');
                                                                if (!v && pinValue[i]) {
                                                                    // Borrando
                                                                    const arr = pinValue.split('');
                                                                    arr[i] = '';
                                                                    setPinValue(arr.join(''));
                                                                    return;
                                                                }
                                                                if (!v) return;
                                                                const arr = pinValue.split('');
                                                                arr[i] = v[0];
                                                                setPinValue(arr.join(''));
                                                                // Foco siguiente
                                                                if (i < 3) document.getElementById(`pin-digit-${i+1}`)?.focus();
                                                            }}
                                                            onKeyDown={e => {
                                                                if (e.key === 'Backspace' && !pinValue[i] && i > 0) {
                                                                    document.getElementById(`pin-digit-${i-1}`)?.focus();
                                                                }
                                                            }}
                                                            onClick={e => e.stopPropagation()}
                                                        />
                                                    ))}
                                                    <button
                                                        className="pw-eye-btn pin-eye-btn"
                                                        type="button"
                                                        onClick={e => { e.stopPropagation(); setPinShowPin(!pinShowPin); }}
                                                        title={pinShowPin ? 'Ocultar PIN' : 'Mostrar PIN'}
                                                    >
                                                        {pinShowPin ? '🙈' : '👁️'}
                                                    </button>
                                                </div>
                                                <span className="pw-hint">Solo números, exactamente 4 dígitos.</span>
                                            </div>

                                            {/* Pregunta de Seguridad */}
                                            <div className="pw-field-group">
                                                <label className="pw-label">
                                                    <span className="pw-label-icon">🛡️</span> Pregunta de seguridad
                                                </label>
                                                <input
                                                    className="pw-input"
                                                    type="text"
                                                    placeholder="Ej: ¿Cuál es el nombre de tu primera mascota?"
                                                    value={pinQuestion}
                                                    onChange={e => setPinQuestion(e.target.value)}
                                                    onClick={e => e.stopPropagation()}
                                                />
                                                <span className="pw-hint">Mínimo 5 caracteres. Será usada para recuperar tu cuenta.</span>
                                            </div>

                                            {/* Botón guardar */}
                                            <button
                                                className="pw-btn pw-btn-primary"
                                                type="button"
                                                onClick={e => { e.stopPropagation(); handlePinSetup(); }}
                                                disabled={pinLoading}
                                            >
                                                {pinLoading
                                                    ? <><span className="pw-spinner"></span> Guardando PIN...</>
                                                    : '🔐 Guardar PIN de Acceso'
                                                }
                                            </button>
                                        </div>
                                    </div>

                                    {/* Tarjeta Verificación en dos pasos 2FA / MFA con Acordeón */}
                                    <div
                                        className={`security-card password-accordion-card ${twoFactorAccordionOpen ? 'accordion-open' : ''}`}
                                        onClick={() => {
                                            if (!twoFactorAccordionOpen) {
                                                setTwoFactorError('');
                                                setTwoFactorSuccess('');
                                            }
                                            setTwoFactorAccordionOpen(!twoFactorAccordionOpen);
                                        }}
                                    >
                                        <div className="security-card-icon">🔑</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">Verificación en dos pasos 2FA / MFA</span>
                                            <span className="security-card-desc">
                                                {is2faActive ? 'Activado (Protección máxima)' : 'Añadir una capa extra de seguridad'}
                                            </span>
                                        </div>
                                        <div className={`security-card-chevron pw-chevron ${twoFactorAccordionOpen ? 'chevron-up' : ''}`}>⌵</div>
                                    </div>

                                    {/* Acordeón del formulario de 2FA */}
                                    <div className={`pw-accordion-body ${twoFactorAccordionOpen ? 'pw-accordion-expanded' : ''}`} onClick={e => e.stopPropagation()}>
                                        <div className="pw-form-inner">
                                            
                                            {/* Mensajes de estado */}
                                            {twoFactorError && <div className="pw-alert pw-alert-error"><span>⚠️</span> {twoFactorError}</div>}
                                            {twoFactorSuccess && <div className="pw-alert pw-alert-success"><span>✅</span> {twoFactorSuccess}</div>}

                                            {is2faActive ? (
                                                /* Vista cuando el 2FA está ACTIVADO */
                                                <div className="two-factor-setup-active fade-in">
                                                    <div className="pin-security-banner" style={{ background: 'rgba(16, 185, 129, 0.08)', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
                                                        <span className="pin-security-icon" style={{ color: '#10b981' }}>🛡️</span>
                                                        <div>
                                                            <span className="pin-security-title" style={{ color: '#10b981' }}>2FA Activado Correctamente</span>
                                                            <span className="pin-security-sub">Tu cuenta está protegida con verificación en dos pasos.</span>
                                                        </div>
                                                    </div>

                                                    <div className="pw-field-group" style={{ marginTop: '20px' }}>
                                                        <label className="pw-label">Desactivar Verificación en Dos Pasos</label>
                                                        <p className="pw-hint" style={{ marginBottom: '12px' }}>
                                                            Para desactivar la protección 2FA, ingresa tu contraseña actual para confirmar tu identidad.
                                                        </p>
                                                        <div className="pw-input-wrapper">
                                                            <input
                                                                className="pw-input"
                                                                type={twoFactorShowPassword ? 'text' : 'password'}
                                                                placeholder="Ingresa tu contraseña actual"
                                                                value={twoFactorPassword}
                                                                onChange={e => setTwoFactorPassword(e.target.value)}
                                                            />
                                                            <button 
                                                                className="pw-eye-btn" 
                                                                type="button" 
                                                                onClick={() => setTwoFactorShowPassword(!twoFactorShowPassword)}
                                                            >
                                                                {twoFactorShowPassword ? '🙈' : '👁️'}
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <button
                                                        className="pw-btn pw-btn-primary"
                                                        style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', borderColor: 'rgba(239, 68, 68, 0.2)', marginTop: '16px' }}
                                                        onClick={handle2FADisable}
                                                        disabled={twoFactorLoading || !twoFactorPassword}
                                                    >
                                                        {twoFactorLoading ? <><span className="pw-spinner"></span> Procesando...</> : '❌ Desactivar 2FA'}
                                                    </button>
                                                </div>
                                            ) : qrCodeUrl ? (
                                                /* Vista de configuración con Código QR */
                                                <div className="two-factor-setup-flow fade-in">
                                                    <p className="pw-hint" style={{ textAlign: 'center', marginBottom: '16px', fontSize: '15px' }}>
                                                        Escanea este código QR con la app de <strong>Google Authenticator</strong> o con la cámara de tu teléfono
                                                    </p>

                                                    <div className="two-factor-qr-container">
                                                        <img src={qrCodeUrl} alt="2FA QR Code" className="two-factor-qr-image" />
                                                    </div>

                                                    {/* Temporizador de 60 segundos */}
                                                    <div className="two-factor-timer-wrapper">
                                                        <div className="two-factor-timer-bar-bg">
                                                            <div 
                                                                className="two-factor-timer-bar-fill" 
                                                                style={{ width: `${(remainingTime / 60) * 100}%` }}
                                                            ></div>
                                                        </div>
                                                        <div className="two-factor-timer-labels">
                                                            <span className="two-factor-timer-text">El código se regenera automáticamente cada 60 segundos</span>
                                                            <span className="two-factor-timer-countdown">{remainingTime}s 🔄</span>
                                                        </div>
                                                    </div>

                                                    {/* Ingreso de código de 6 dígitos */}
                                                    <div className="pw-field-group" style={{ marginTop: '24px' }}>
                                                        <label className="pw-label" style={{ textAlign: 'center', display: 'block' }}>
                                                            Ingresa el código de 6 dígitos generado por tu app
                                                        </label>
                                                        <div className="pw-code-inputs" style={{ justifyContent: 'center', marginTop: '12px' }}>
                                                             {[0,1,2,3,4,5].map(i => (
                                                                <input
                                                                    key={i}
                                                                    id={`2fa-code-digit-${i}`}
                                                                    className="pw-code-digit"
                                                                    type="text"
                                                                    maxLength={1}
                                                                    inputMode="numeric"
                                                                    value={twoFactorCode[i] || ''}
                                                                    onChange={e => {
                                                                        const val = e.target.value.replace(/\D/g, '');
                                                                        const newCode = twoFactorCode.split('');
                                                                        newCode[i] = val;
                                                                        const joined = newCode.join('').slice(0, 6);
                                                                        setTwoFactorCode(joined);
                                                                        if (val && i < 5) document.getElementById(`2fa-code-digit-${i+1}`)?.focus();
                                                                        if (joined.length === 6) {
                                                                            // Auto verify on 6th digit input
                                                                            // Set delay to let character render
                                                                            setTimeout(() => {
                                                                                // Trigger verification automatically when complete
                                                                            }, 200);
                                                                        }
                                                                    }}
                                                                    onKeyDown={e => {
                                                                        if (e.key === 'Backspace' && !twoFactorCode[i] && i > 0) {
                                                                            document.getElementById(`2fa-code-digit-${i-1}`)?.focus();
                                                                        }
                                                                    }}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>

                                                    <div className="two-factor-action-row" style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                                                        <button
                                                            className="pw-btn pw-btn-primary"
                                                            style={{ flex: 1 }}
                                                            onClick={handle2FAVerify}
                                                            disabled={twoFactorLoading || twoFactorCode.length !== 6}
                                                        >
                                                            {twoFactorLoading ? <><span className="pw-spinner"></span> Verificando...</> : '🔐 Verificar y Activar'}
                                                        </button>
                                                        <button
                                                            className="pw-btn pw-btn-ghost"
                                                            style={{ flex: 1, marginTop: 0 }}
                                                            onClick={cancel2FASetup}
                                                            disabled={twoFactorLoading}
                                                        >
                                                            Cancelar
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                /* Vista inicial para Activar 2FA */
                                                <div className="two-factor-initial fade-in">
                                                    <p className="pw-hint" style={{ marginBottom: '20px', lineHeight: '1.6', fontSize: '14px' }}>
                                                        La verificación en dos pasos (2FA/MFA) añade una capa adicional de seguridad al exigir un código de acceso temporal cada vez que inicias sesión. Configura tu cuenta con aplicaciones de autenticación estándar como Google Authenticator, Microsoft Authenticator o Authy.
                                                    </p>
                                                    <button
                                                        className="pw-btn pw-btn-primary"
                                                        onClick={handle2FASetup}
                                                        disabled={twoFactorLoading}
                                                    >
                                                        {twoFactorLoading ? <><span className="pw-spinner"></span> Generando...</> : '🚀 Configurar Verificación 2FA'}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Tarjeta Contraseña con Acordeón */}
                                    <div
                                        className={`security-card password-accordion-card ${passwordAccordionOpen ? 'accordion-open' : ''}`}
                                        onClick={() => {
                                            if (!passwordAccordionOpen) {
                                                setPwStep('email'); setPwError(''); setPwSuccess('');
                                                setPwEmail(userData.email || '');
                                            }
                                            setPasswordAccordionOpen(!passwordAccordionOpen);
                                        }}
                                    >
                                        <div className="security-card-icon">🔒</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">Contraseña</span>
                                            <span className="security-card-desc">Cambiar la contraseña de tu cuenta</span>
                                        </div>
                                        <div className={`security-card-chevron pw-chevron ${passwordAccordionOpen ? 'chevron-up' : ''}`}>⌵</div>
                                    </div>
                                    {/* Acordeón del formulario de cambio de contraseña */}
                                    <div className={`pw-accordion-body ${passwordAccordionOpen ? 'pw-accordion-expanded' : ''}`} onClick={e => e.stopPropagation()}>
                                        <div className="pw-form-inner">
                                            {/* Indicador de pasos */}
                                            <div className="pw-steps">
                                                <div className={`pw-step ${pwStep === 'email' || pwStep === 'code' || pwStep === 'password' ? 'pw-step-active' : ''}`}>
                                                    <span className="pw-step-num">1</span>
                                                    <span className="pw-step-label">Correo</span>
                                                </div>
                                                <div className="pw-step-line"></div>
                                                <div className={`pw-step ${pwStep === 'code' || pwStep === 'password' ? 'pw-step-active' : ''}`}>
                                                    <span className="pw-step-num">2</span>
                                                    <span className="pw-step-label">Código</span>
                                                </div>
                                                <div className="pw-step-line"></div>
                                                <div className={`pw-step ${pwStep === 'password' ? 'pw-step-active' : ''}`}>
                                                    <span className="pw-step-num">3</span>
                                                    <span className="pw-step-label">Nueva contraseña</span>
                                                </div>
                                            </div>

                                            {/* Mensajes de estado */}
                                            {pwError && <div className="pw-alert pw-alert-error"><span>⚠️</span> {pwError}</div>}
                                            {pwSuccess && <div className="pw-alert pw-alert-success"><span>✅</span> {pwSuccess}</div>}

                                            {/* Paso 1: Correo */}
                                            {pwStep === 'email' && (
                                                <div className="pw-step-content fade-in">
                                                    <label className="pw-label">Correo electrónico registrado</label>
                                                    <input
                                                        className="pw-input"
                                                        type="email"
                                                        placeholder="tucorreo@ejemplo.com"
                                                        value={pwEmail}
                                                        onChange={e => setPwEmail(e.target.value)}
                                                        onKeyDown={e => e.key === 'Enter' && handlePwSendCode()}
                                                    />
                                                    <button
                                                        className="pw-btn pw-btn-primary"
                                                        onClick={handlePwSendCode}
                                                        disabled={pwLoading}
                                                    >
                                                        {pwLoading ? <span className="pw-spinner"></span> : '📨'} Enviar código
                                                    </button>
                                                </div>
                                            )}

                                            {/* Paso 2: Código de verificación */}
                                            {pwStep === 'code' && (
                                                <div className="pw-step-content fade-in">
                                                    <label className="pw-label">Código de 6 dígitos enviado a <strong>{pwEmail}</strong></label>
                                                    <div className="pw-code-inputs">
                                                        {[0,1,2,3,4,5].map(i => (
                                                            <input
                                                                key={i}
                                                                id={`pw-code-digit-${i}`}
                                                                className="pw-code-digit"
                                                                type="text"
                                                                maxLength={1}
                                                                inputMode="numeric"
                                                                value={pwCode[i] || ''}
                                                                onChange={e => {
                                                                    const val = e.target.value.replace(/\D/g, '');
                                                                    const newCode = pwCode.split('');
                                                                    newCode[i] = val;
                                                                    const joined = newCode.join('').slice(0, 6);
                                                                    setPwCode(joined);
                                                                    if (val && i < 5) document.getElementById(`pw-code-digit-${i+1}`)?.focus();
                                                                    if (joined.length === 6) handlePwVerifyCode(joined);
                                                                }}
                                                                onKeyDown={e => {
                                                                    if (e.key === 'Backspace' && !pwCode[i] && i > 0) document.getElementById(`pw-code-digit-${i-1}`)?.focus();
                                                                }}
                                                            />
                                                        ))}
                                                    </div>
                                                    {pwLoading && <div className="pw-verifying"><span className="pw-spinner"></span> Verificando...</div>}
                                                    <button className="pw-btn pw-btn-ghost" onClick={() => { setPwStep('email'); setPwCode(''); setPwError(''); setPwSuccess(''); }}>
                                                        ← Cambiar correo
                                                    </button>
                                                </div>
                                            )}

                                            {/* Paso 3: Contraseña actual y nueva */}
                                            {pwStep === 'password' && (
                                                <div className="pw-step-content fade-in">
                                                    <label className="pw-label">Contraseña actual</label>
                                                    <div className="pw-input-group">
                                                        <input
                                                            className="pw-input"
                                                            type={pwShowCurrent ? 'text' : 'password'}
                                                            placeholder="Tu contraseña actual"
                                                            value={pwCurrent}
                                                            onChange={e => setPwCurrent(e.target.value)}
                                                        />
                                                        <button className="pw-eye-btn" onClick={() => setPwShowCurrent(!pwShowCurrent)} type="button">
                                                            {pwShowCurrent ? '🙈' : '👁️'}
                                                        </button>
                                                    </div>

                                                    <label className="pw-label" style={{marginTop: '12px'}}>Contraseña nueva</label>
                                                    <div className="pw-input-group">
                                                        <input
                                                            className={`pw-input ${pwNewError ? 'pw-input-error' : pwNew ? 'pw-input-ok' : ''}`}
                                                            type={pwShowNew ? 'text' : 'password'}
                                                            placeholder="Mínimo 8 chars, mayus, minus, número"
                                                            value={pwNew}
                                                            onChange={e => setPwNew(e.target.value)}
                                                        />
                                                        <button className="pw-eye-btn" onClick={() => setPwShowNew(!pwShowNew)} type="button">
                                                            {pwShowNew ? '🙈' : '👁️'}
                                                        </button>
                                                    </div>
                                                    {/* Indicadores de fortaleza */}
                                                    <div className="pw-strength-indicators">
                                                        <span className={`pw-indicator ${pwNew.length >= 8 ? 'pw-ind-ok' : 'pw-ind-fail'}`}>✓ 8+ caracteres</span>
                                                        <span className={`pw-indicator ${/[A-Z]/.test(pwNew) ? 'pw-ind-ok' : 'pw-ind-fail'}`}>✓ Mayúscula</span>
                                                        <span className={`pw-indicator ${/[a-z]/.test(pwNew) ? 'pw-ind-ok' : 'pw-ind-fail'}`}>✓ Minúscula</span>
                                                        <span className={`pw-indicator ${/[0-9]/.test(pwNew) ? 'pw-ind-ok' : 'pw-ind-fail'}`}>✓ Número</span>
                                                    </div>
                                                    {pwNewError && <div className="pw-field-error">{pwNewError}</div>}

                                                    <button
                                                        className="pw-btn pw-btn-primary"
                                                        onClick={handlePwExecute}
                                                        disabled={pwLoading || !!pwNewError || !pwCurrent || !pwNew}
                                                        style={{marginTop: '16px'}}
                                                    >
                                                        {pwLoading ? <span className="pw-spinner"></span> : '🔐'} Guardar nueva contraseña
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="security-card">
                                        <div className="security-card-icon">📱</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">Validación del dispositivo</span>
                                            <span className="security-card-desc">Administrar dispositivos de confianza</span>
                                        </div>
                                        <div className="security-card-chevron">⌵</div>
                                    </div>

                                    <div
                                        className={`security-card password-accordion-card session-expiration-card ${sessionExpirationAccordionOpen ? 'accordion-open' : ''}`}
                                        onClick={() => {
                                            setSessionExpirationAccordionOpen(!sessionExpirationAccordionOpen);
                                            setSessionExpirationError('');
                                            setSessionExpirationSuccess('');
                                            if (!sessionExpirationAccordionOpen) loadSessionExpirationSettings();
                                        }}
                                    >
                                        <div className="security-card-icon">⏱</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">{t('sessionExpirationTitle')}</span>
                                            <span className="security-card-desc">{t('sessionExpirationCardDesc')}</span>
                                        </div>
                                        <div className={`security-card-chevron pw-chevron ${sessionExpirationAccordionOpen ? 'chevron-up' : ''}`}>⌵</div>
                                    </div>

                                    <div className={`pw-accordion-body session-expiration-body ${sessionExpirationAccordionOpen ? 'pw-accordion-expanded' : ''}`} onClick={e => e.stopPropagation()}>
                                        <div className="session-expiration-panel">
                                            <div className="session-expiration-hero">
                                                <div className="session-expiration-icon">⏱</div>
                                                <h3>{t('sessionExpirationConfigTitle')}</h3>
                                                <p>{t('sessionExpirationConfigDesc')}</p>
                                            </div>

                                            {sessionExpirationError && <div className="pw-alert pw-alert-error"><span>⚠</span> {sessionExpirationError}</div>}
                                            {sessionExpirationSuccess && <div className="pw-alert pw-alert-success"><span>✓</span> {sessionExpirationSuccess}</div>}

                                            <div className="session-status-box">
                                                <div>
                                                    <h4>{t('sessionExpirationStatusTitle')}</h4>
                                                    <span>{t('sessionExpirationStatusDesc')}</span>
                                                </div>
                                                <div className={`session-status-pill ${sessionExpiration.active ? 'active' : 'inactive'}`}>
                                                    {sessionExpiration.active ? t('sessionExpirationActive') : t('sessionExpirationInactive')}
                                                </div>
                                            </div>

                                            <div className="session-toggle-row">
                                                <div className="session-toggle-copy">
                                                    <span className="session-toggle-icon">⚙</span>
                                                    <div>
                                                        <strong>{t('sessionExpirationEnableTitle')}</strong>
                                                        <p>{t('sessionExpirationEnableDesc')}</p>
                                                    </div>
                                                </div>
                                                <label className="session-switch" aria-label={t('sessionExpirationEnableTitle')}>
                                                    <input
                                                        type="checkbox"
                                                        checked={sessionExpiration.active}
                                                        onChange={(e) => setSessionExpiration(prev => ({ ...prev, active: e.target.checked }))}
                                                    />
                                                    <span></span>
                                                </label>
                                            </div>

                                            <div className="session-controls-box">
                                                <div className="session-section-title">
                                                    <span>◷</span>
                                                    <strong>{t('sessionExpirationTimeConfig')}</strong>
                                                </div>

                                                <div className="session-slider-group">
                                                    <div className="session-slider-header">
                                                        <div>
                                                            <label>{t('sessionExpirationInactivityLabel')}</label>
                                                            <small>{t('sessionExpirationInactivityHint')}</small>
                                                        </div>
                                                        <span className="session-value-pill">{sessionExpiration.inactivityMinutes} {t('sessionExpirationMinutesShort')}</span>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min="1"
                                                        max="60"
                                                        value={sessionExpiration.inactivityMinutes}
                                                        onChange={(e) => setSessionExpiration(prev => ({ ...prev, inactivityMinutes: Number(e.target.value) }))}
                                                        className="session-range"
                                                    />
                                                    <div className="session-range-labels">
                                                        <span>1 {t('sessionExpirationMinuteShort')}</span>
                                                        <span>60 {t('sessionExpirationMinutesShort')}</span>
                                                    </div>
                                                </div>

                                                <div className="session-slider-group">
                                                    <div className="session-slider-header">
                                                        <div>
                                                            <label>{t('sessionExpirationWarningLabel')}</label>
                                                            <small>{t('sessionExpirationWarningHint')}</small>
                                                        </div>
                                                        <span className="session-value-pill warning">{sessionExpiration.warningSeconds} {t('sessionExpirationSecondsShort')}</span>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min="5"
                                                        max="60"
                                                        value={sessionExpiration.warningSeconds}
                                                        onChange={(e) => setSessionExpiration(prev => ({ ...prev, warningSeconds: Number(e.target.value) }))}
                                                        className="session-range warning"
                                                    />
                                                    <div className="session-range-labels">
                                                        <span>5 {t('sessionExpirationSecondsShort')}</span>
                                                        <span>60 {t('sessionExpirationSecondsShort')}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="session-protection-box">
                                                <span>🛡</span>
                                                <p>
                                                    {sessionExpiration.active
                                                        ? t('sessionExpirationProtectionActive')
                                                            .replace('{{minutes}}', sessionExpiration.inactivityMinutes)
                                                            .replace('{{seconds}}', sessionExpiration.warningSeconds)
                                                        : t('sessionExpirationProtectionInactive')}
                                                </p>
                                            </div>

                                            <button
                                                className="pw-btn pw-btn-primary"
                                                onClick={handleSessionExpirationSave}
                                                disabled={sessionExpirationSaving || sessionExpirationLoading}
                                            >
                                                {sessionExpirationSaving ? t('sessionExpirationSaving') : t('sessionExpirationSave')}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : activeSection === 'notifications' ? (
                                <div className="security-options-wrapper fade-in" key="notifications">
                                    {notificationError && <div className="pw-alert pw-alert-error" style={{ marginBottom: '16px' }}><span>⚠️</span> {notificationError}</div>}
                                    {notificationSuccess && <div className="pw-alert pw-alert-success" style={{ marginBottom: '16px' }}><span>✅</span> {notificationSuccess}</div>}

                                    {/* 1. WHATSAPP */}
                                    <div
                                        className={`security-card password-accordion-card ${activeNotifAccordion === 'whatsapp' ? 'accordion-open' : ''}`}
                                        onClick={() => setActiveNotifAccordion(activeNotifAccordion === 'whatsapp' ? null : 'whatsapp')}
                                    >
                                        <div className="security-card-icon">💬</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">WhatsApp</span>
                                            <span className="security-card-desc">Alertas y notificaciones directamente en tu chat</span>
                                        </div>
                                        <div className={`security-card-chevron pw-chevron ${activeNotifAccordion === 'whatsapp' ? 'chevron-up' : ''}`}>⌵</div>
                                    </div>
                                    <div className={`pw-accordion-body ${activeNotifAccordion === 'whatsapp' ? 'pw-accordion-expanded' : ''}`} onClick={e => e.stopPropagation()}>
                                        <div className="pw-form-inner">
                                            <div className="pw-field-group">
                                                <label className="pw-label">Número de WhatsApp</label>
                                                <div className="pw-input-wrapper">
                                                    <input
                                                        type="tel"
                                                        className="pw-input"
                                                        placeholder="+57 300 123 4567"
                                                        value={notificationSettings.whatsappNumber}
                                                        onChange={e => setNotificationSettings(prev => ({ ...prev, whatsappNumber: e.target.value }))}
                                                    />
                                                </div>
                                            </div>
                                            <div className="session-toggle-row" style={{ marginTop: '16px', padding: '0 4px' }}>
                                                <div className="session-toggle-copy">
                                                    <div>
                                                        <strong>Activar notificaciones de WhatsApp</strong>
                                                        <p>Habilita la recepción de mensajes automáticos y alertas de seguridad.</p>
                                                    </div>
                                                </div>
                                                <label className="session-switch">
                                                    <input
                                                        type="checkbox"
                                                        checked={notificationSettings.whatsappEnabled}
                                                        onChange={e => setNotificationSettings(prev => ({ ...prev, whatsappEnabled: e.target.checked }))}
                                                    />
                                                    <span></span>
                                                </label>
                                            </div>
                                            <button className="pw-btn pw-btn-primary" onClick={handleSaveNotifications} style={{ marginTop: '20px' }}>
                                                Guardar Cambios
                                            </button>
                                        </div>
                                    </div>

                                    {/* 2. CORREO ELECTRÓNICO */}
                                    <div
                                        className={`security-card password-accordion-card ${activeNotifAccordion === 'email' ? 'accordion-open' : ''}`}
                                        onClick={() => setActiveNotifAccordion(activeNotifAccordion === 'email' ? null : 'email')}
                                    >
                                        <div className="security-card-icon">📧</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">Correo Electrónico</span>
                                            <span className="security-card-desc">Administra tus preferencias de correo y boletines</span>
                                        </div>
                                        <div className={`security-card-chevron pw-chevron ${activeNotifAccordion === 'email' ? 'chevron-up' : ''}`}>⌵</div>
                                    </div>
                                    <div className={`pw-accordion-body ${activeNotifAccordion === 'email' ? 'pw-accordion-expanded' : ''}`} onClick={e => e.stopPropagation()}>
                                        <div className="pw-form-inner">
                                            <div className="session-toggle-row" style={{ padding: '8px 4px' }}>
                                                <div className="session-toggle-copy">
                                                    <div>
                                                        <strong>Correos de Seguridad</strong>
                                                        <p>Alertas de inicio de sesión y cambios críticos de la cuenta.</p>
                                                    </div>
                                                </div>
                                                <label className="session-switch">
                                                    <input
                                                        type="checkbox"
                                                        checked={notificationSettings.emailSecurity}
                                                        onChange={e => setNotificationSettings(prev => ({ ...prev, emailSecurity: e.target.checked }))}
                                                    />
                                                    <span></span>
                                                </label>
                                            </div>
                                            <div className="session-toggle-row" style={{ padding: '8px 4px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                                <div className="session-toggle-copy">
                                                    <div>
                                                        <strong>Actualizaciones del Sistema</strong>
                                                        <p>Notificaciones sobre nuevas funcionalidades y mejoras.</p>
                                                    </div>
                                                </div>
                                                <label className="session-switch">
                                                    <input
                                                        type="checkbox"
                                                        checked={notificationSettings.emailUpdates}
                                                        onChange={e => setNotificationSettings(prev => ({ ...prev, emailUpdates: e.target.checked }))}
                                                    />
                                                    <span></span>
                                                </label>
                                            </div>
                                            <div className="session-toggle-row" style={{ padding: '8px 4px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                                <div className="session-toggle-copy">
                                                    <div>
                                                        <strong>Boletín Informativo</strong>
                                                        <p>Recibe noticias semanales, ofertas y tendencias tecnológicas.</p>
                                                    </div>
                                                </div>
                                                <label className="session-switch">
                                                    <input
                                                        type="checkbox"
                                                        checked={notificationSettings.emailNewsletter}
                                                        onChange={e => setNotificationSettings(prev => ({ ...prev, emailNewsletter: e.target.checked }))}
                                                    />
                                                    <span></span>
                                                </label>
                                            </div>
                                            <button className="pw-btn pw-btn-primary" onClick={handleSaveNotifications} style={{ marginTop: '20px' }}>
                                                Guardar Cambios
                                            </button>
                                        </div>
                                    </div>

                                    {/* 3. SMS */}
                                    <div
                                        className={`security-card password-accordion-card ${activeNotifAccordion === 'sms' ? 'accordion-open' : ''}`}
                                        onClick={() => setActiveNotifAccordion(activeNotifAccordion === 'sms' ? null : 'sms')}
                                    >
                                        <div className="security-card-icon">💬</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">SMS</span>
                                            <span className="security-card-desc">Configura alertas mediante mensajes de texto</span>
                                        </div>
                                        <div className={`security-card-chevron pw-chevron ${activeNotifAccordion === 'sms' ? 'chevron-up' : ''}`}>⌵</div>
                                    </div>
                                    <div className={`pw-accordion-body ${activeNotifAccordion === 'sms' ? 'pw-accordion-expanded' : ''}`} onClick={e => e.stopPropagation()}>
                                        <div className="pw-form-inner">
                                            <div className="pw-field-group">
                                                <label className="pw-label">Número de Celular</label>
                                                <div className="pw-input-wrapper">
                                                    <input
                                                        type="tel"
                                                        className="pw-input"
                                                        placeholder="+57 300 987 6543"
                                                        value={notificationSettings.smsNumber}
                                                        onChange={e => setNotificationSettings(prev => ({ ...prev, smsNumber: e.target.value }))}
                                                    />
                                                </div>
                                            </div>
                                            <div className="session-toggle-row" style={{ marginTop: '16px', padding: '0 4px' }}>
                                                <div className="session-toggle-copy">
                                                    <div>
                                                        <strong>Activar alertas SMS</strong>
                                                        <p>Habilita la recepción de códigos de verificación y avisos por mensaje de texto.</p>
                                                    </div>
                                                </div>
                                                <label className="session-switch">
                                                    <input
                                                        type="checkbox"
                                                        checked={notificationSettings.smsEnabled}
                                                        onChange={e => setNotificationSettings(prev => ({ ...prev, smsEnabled: e.target.checked }))}
                                                    />
                                                    <span></span>
                                                </label>
                                            </div>
                                            <button className="pw-btn pw-btn-primary" onClick={handleSaveNotifications} style={{ marginTop: '20px' }}>
                                                Guardar Cambios
                                            </button>
                                        </div>
                                    </div>

                                    {/* 4. NOTIFICACIONES PUSH */}
                                    <div
                                        className={`security-card password-accordion-card ${activeNotifAccordion === 'push' ? 'accordion-open' : ''}`}
                                        onClick={() => setActiveNotifAccordion(activeNotifAccordion === 'push' ? null : 'push')}
                                    >
                                        <div className="security-card-icon">🔔</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">Notificaciones Push</span>
                                            <span className="security-card-desc">Configura alertas en tiempo real en tu navegador</span>
                                        </div>
                                        <div className={`security-card-chevron pw-chevron ${activeNotifAccordion === 'push' ? 'chevron-up' : ''}`}>⌵</div>
                                    </div>
                                    <div className={`pw-accordion-body ${activeNotifAccordion === 'push' ? 'pw-accordion-expanded' : ''}`} onClick={e => e.stopPropagation()}>
                                        <div className="pw-form-inner">
                                            <div className="session-toggle-row" style={{ padding: '8px 4px' }}>
                                                <div className="session-toggle-copy">
                                                    <div>
                                                        <strong>Notificaciones en el Navegador</strong>
                                                        <p>Muestra notificaciones emergentes de escritorio en tiempo real.</p>
                                                    </div>
                                                </div>
                                                <label className="session-switch">
                                                    <input
                                                        type="checkbox"
                                                        checked={notificationSettings.pushEnabled}
                                                        onChange={e => setNotificationSettings(prev => ({ ...prev, pushEnabled: e.target.checked }))}
                                                    />
                                                    <span></span>
                                                </label>
                                            </div>
                                            <div className="session-toggle-row" style={{ padding: '8px 4px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                                <div className="session-toggle-copy">
                                                    <div>
                                                        <strong>Menciones Directas</strong>
                                                        <p>Recibe notificaciones cuando alguien te mencione en el ecosistema.</p>
                                                    </div>
                                                </div>
                                                <label className="session-switch">
                                                    <input
                                                        type="checkbox"
                                                        checked={notificationSettings.pushAlerts.mentions}
                                                        onChange={e => setNotificationSettings(prev => ({
                                                            ...prev,
                                                            pushAlerts: { ...prev.pushAlerts, mentions: e.target.checked }
                                                        }))}
                                                    />
                                                    <span></span>
                                                </label>
                                            </div>
                                            <div className="session-toggle-row" style={{ padding: '8px 4px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                                <div className="session-toggle-copy">
                                                    <div>
                                                        <strong>Mensajes de Grupo</strong>
                                                        <p>Alertas de actividad y mensajes en grupos de trabajo.</p>
                                                    </div>
                                                </div>
                                                <label className="session-switch">
                                                    <input
                                                        type="checkbox"
                                                        checked={notificationSettings.pushAlerts.groupMessages}
                                                        onChange={e => setNotificationSettings(prev => ({
                                                            ...prev,
                                                            pushAlerts: { ...prev.pushAlerts, groupMessages: e.target.checked }
                                                        }))}
                                                    />
                                                    <span></span>
                                                </label>
                                            </div>
                                            <button className="pw-btn pw-btn-primary" onClick={handleSaveNotifications} style={{ marginTop: '20px' }}>
                                                Guardar Cambios
                                            </button>
                                        </div>
                                    </div>

                                    {/* 5. HORARIO DE SILENCIO */}
                                    <div
                                        className={`security-card password-accordion-card ${activeNotifAccordion === 'silence' ? 'accordion-open' : ''}`}
                                        onClick={() => setActiveNotifAccordion(activeNotifAccordion === 'silence' ? null : 'silence')}
                                    >
                                        <div className="security-card-icon">🌙</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">Horario de Silencio</span>
                                            <span className="security-card-desc">Silencia automáticamente las notificaciones a ciertas horas</span>
                                        </div>
                                        <div className={`security-card-chevron pw-chevron ${activeNotifAccordion === 'silence' ? 'chevron-up' : ''}`}>⌵</div>
                                    </div>
                                    <div className={`pw-accordion-body ${activeNotifAccordion === 'silence' ? 'pw-accordion-expanded' : ''}`} onClick={e => e.stopPropagation()}>
                                        <div className="pw-form-inner">
                                            <div className="session-toggle-row" style={{ padding: '8px 4px' }}>
                                                <div className="session-toggle-copy">
                                                    <div>
                                                        <strong>Activar Horario de Silencio</strong>
                                                        <p>Silencia todas las alertas (excepto emergencias de seguridad).</p>
                                                    </div>
                                                </div>
                                                <label className="session-switch">
                                                    <input
                                                        type="checkbox"
                                                        checked={notificationSettings.silenceEnabled}
                                                        onChange={e => setNotificationSettings(prev => ({ ...prev, silenceEnabled: e.target.checked }))}
                                                    />
                                                    <span></span>
                                                </label>
                                            </div>
                                            <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                                                <div className="pw-field-group" style={{ flex: 1 }}>
                                                    <label className="pw-label">Desde (Inicio)</label>
                                                    <input
                                                        type="time"
                                                        className="pw-input"
                                                        value={notificationSettings.silenceStart}
                                                        onChange={e => setNotificationSettings(prev => ({ ...prev, silenceStart: e.target.value }))}
                                                    />
                                                </div>
                                                <div className="pw-field-group" style={{ flex: 1 }}>
                                                    <label className="pw-label">Hasta (Fin)</label>
                                                    <input
                                                        type="time"
                                                        className="pw-input"
                                                        value={notificationSettings.silenceEnd}
                                                        onChange={e => setNotificationSettings(prev => ({ ...prev, silenceEnd: e.target.value }))}
                                                    />
                                                </div>
                                            </div>
                                            <div className="pw-field-group" style={{ marginTop: '16px' }}>
                                                <label className="pw-label">Aplicar los días</label>
                                                <select
                                                    className="pw-input"
                                                    value={notificationSettings.silenceDays}
                                                    onChange={e => setNotificationSettings(prev => ({ ...prev, silenceDays: e.target.value }))}
                                                    style={{ background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}
                                                >
                                                    <option value="everyday">Todos los días</option>
                                                    <option value="weekdays">Días laborables (Lunes a Viernes)</option>
                                                    <option value="weekends">Fines de semana (Sábado y Domingo)</option>
                                                </select>
                                            </div>
                                            <button className="pw-btn pw-btn-primary" onClick={handleSaveNotifications} style={{ marginTop: '20px' }}>
                                                Guardar Cambios
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : activeSection === 'billing' ? (
                                <div className="settings-list">
                                    <div 
                                        className={`security-card password-accordion-card ${activePlanAccordion ? 'accordion-open' : ''}`}
                                        onClick={() => setActivePlanAccordion(!activePlanAccordion)}
                                    >
                                        <div className="security-card-icon">⭐</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">Plan</span>
                                            <span className="security-card-desc">
                                                {planLoading ? 'Cargando plan...' : userPlan ? 
                                                    `Estás en el plan ${userPlan.plan_name}. ${userPlan.daysLeft !== null ? `(Quedan ${userPlan.daysLeft} días de prueba)` : 'Mejora tu plan para más beneficios.'}` 
                                                    : 'Cargando...'}
                                            </span>
                                        </div>
                                        <div className={`security-card-chevron pw-chevron ${activePlanAccordion ? 'chevron-up' : ''}`}>▼</div>
                                    </div>
                                    <div className={`pw-accordion-body ${activePlanAccordion ? 'pw-accordion-expanded' : ''}`} onClick={e => e.stopPropagation()}>
                                        <div className="pw-form-inner plan-accordion-inner">
                                            <div className="plan-grid">
                                                {/* Starter */}
                                                <div className={`plan-card ${userPlan?.id_plan === 1 ? 'plan-card-active' : ''}`}>
                                                    <div className="plan-header">
                                                        {userPlan?.id_plan === 1 && <div className="plan-badge">Plan actual</div>}
                                                        <h3>Starter</h3>
                                                        <p>Para explorar OrionIA</p>
                                                        <div className="plan-price">Gratis</div>
                                                    </div>
                                                    <ul className="plan-features">
                                                        <li>✓ 5 proyectos</li>
                                                        <li>✓ 100K tokens/mes</li>
                                                        <li>✓ Modelos base</li>
                                                        <li>✓ Soporte comunitario</li>
                                                    </ul>
                                                    <button 
                                                        className={`plan-btn ${userPlan?.id_plan === 1 ? 'plan-btn-active' : 'plan-btn-secondary'}`}
                                                        onClick={() => userPlan?.id_plan !== 1 && handleChangePlan(1)}
                                                        disabled={userPlan?.id_plan === 1}
                                                    >
                                                        {userPlan?.id_plan === 1 ? 'Plan activo' : 'Cambiar a Starter'}
                                                    </button>
                                                </div>

                                                {/* Pro */}
                                                <div className={`plan-card plan-card-highlight ${userPlan?.id_plan === 2 ? 'plan-card-active' : ''}`}>
                                                    <div className="plan-header">
                                                        {userPlan?.id_plan === 2 && <div className="plan-badge">Plan actual</div>}
                                                        <h3>Pro</h3>
                                                        <p>Para profesionales</p>
                                                        <div className="plan-price"><span>$29</span> /mes</div>
                                                    </div>
                                                    <ul className="plan-features">
                                                        <li>✓ Proyectos ilimitados</li>
                                                        <li>✓ 5M tokens/mes</li>
                                                        <li>✓ Todos los modelos</li>
                                                        <li>✓ Soporte prioritario</li>
                                                        <li>✓ API acceso completo</li>
                                                    </ul>
                                                    <button 
                                                        className={`plan-btn ${userPlan?.id_plan === 2 ? 'plan-btn-active' : 'plan-btn-primary'}`}
                                                        onClick={() => userPlan?.id_plan !== 2 && handleChangePlan(2)}
                                                        disabled={userPlan?.id_plan === 2}
                                                    >
                                                        {userPlan?.id_plan === 2 ? 'Plan activo' : 'Cambiar a Pro'}
                                                    </button>
                                                </div>

                                                {/* Team */}
                                                <div className={`plan-card ${userPlan?.id_plan === 3 ? 'plan-card-active' : ''}`}>
                                                    <div className="plan-header">
                                                        {userPlan?.id_plan === 3 && <div className="plan-badge">Plan actual</div>}
                                                        <h3>Team</h3>
                                                        <p>Para equipos</p>
                                                        <div className="plan-price"><span>$79</span> /mes</div>
                                                    </div>
                                                    <ul className="plan-features">
                                                        <li>✓ Todo en Pro</li>
                                                        <li>✓ 20 miembros</li>
                                                        <li>✓ Panel de equipo</li>
                                                        <li>✓ SSO / SAML</li>
                                                        <li>✓ SLA 99.9%</li>
                                                    </ul>
                                                    <button 
                                                        className={`plan-btn ${userPlan?.id_plan === 3 ? 'plan-btn-active' : 'plan-btn-secondary'}`}
                                                        onClick={() => userPlan?.id_plan !== 3 && handleChangePlan(3)}
                                                        disabled={userPlan?.id_plan === 3}
                                                    >
                                                        {userPlan?.id_plan === 3 ? 'Plan activo' : 'Cambiar a Team'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div 
                                        className={`security-card password-accordion-card ${paymentAccordionOpen ? 'accordion-open' : ''}`}
                                        onClick={() => {
                                            if (!paymentAccordionOpen) {
                                                setPaymentStep(1);
                                                setPaymentMethod('debit');
                                            }
                                            setPaymentAccordionOpen(!paymentAccordionOpen);
                                        }}
                                    >
                                        <div className="security-card-icon">💳</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">Método de Pago</span>
                                            <span className="security-card-desc">Gestiona tus tarjetas y métodos de pago asociados a tu cuenta.</span>
                                        </div>
                                        <div className={`security-card-chevron pw-chevron ${paymentAccordionOpen ? 'chevron-up' : ''}`}>▼</div>
                                    </div>

                                    {/* Contenido Acordeón de Pago */}
                                    <div className={`pw-accordion-body payment-accordion ${paymentAccordionOpen ? 'pw-accordion-expanded' : ''}`} onClick={e => e.stopPropagation()}>
                                        <div className="payment-content-wrapper">
                                            {paymentStep === 1 ? (
                                                <div className="payment-step-1">
                                                    <h3 className="payment-section-title">ELIGE TU MÉTODO DE PAGO</h3>
                                                    <div className="payment-methods-list">
                                                        <div className={`payment-method-item ${paymentMethod === 'debit' ? 'selected' : ''}`} onClick={() => handlePaymentMethodSelect('debit')}>
                                                            <div className="pm-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" ry="2"></rect><line x1="3" y1="10" x2="21" y2="10"></line></svg></div>
                                                            <div className="pm-text">
                                                                <h4>Tarjeta Débito</h4>
                                                                <p>Pago inmediato desde tu cuenta</p>
                                                            </div>
                                                            <div className="pm-radio">{paymentMethod === 'debit' && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" fill="#06b6d4" stroke="none"/><path d="M8 12l3 3 5-5" stroke="white" strokeLinecap="round" strokeLinejoin="round"/></svg>}</div>
                                                        </div>
                                                        <div className={`payment-method-item ${paymentMethod === 'credit' ? 'selected' : ''}`} onClick={() => handlePaymentMethodSelect('credit')}>
                                                            <div className="pm-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7"></path><path d="M3 10h18"></path><path d="M16 19h6"></path><path d="M19 16v6"></path></svg></div>
                                                            <div className="pm-text">
                                                                <h4>Tarjeta de Crédito</h4>
                                                                <p>Paga en cuotas con tu tarjeta</p>
                                                            </div>
                                                            <div className="pm-radio">{paymentMethod === 'credit' && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" fill="#06b6d4" stroke="none"/><path d="M8 12l3 3 5-5" stroke="white" strokeLinecap="round" strokeLinejoin="round"/></svg>}</div>
                                                        </div>
                                                        <div className={`payment-method-item ${paymentMethod === 'finance' ? 'selected' : ''}`} onClick={() => handlePaymentMethodSelect('finance')}>
                                                            <div className="pm-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg></div>
                                                            <div className="pm-text">
                                                                <h4>Crédito</h4>
                                                                <p>Financia sin tarjeta, aprobación rápida</p>
                                                            </div>
                                                            <div className="pm-radio">{paymentMethod === 'finance' && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" fill="#06b6d4" stroke="none"/><path d="M8 12l3 3 5-5" stroke="white" strokeLinecap="round" strokeLinejoin="round"/></svg>}</div>
                                                        </div>
                                                        <div className={`payment-method-item ${paymentMethod === 'pse' ? 'selected' : ''}`} onClick={() => handlePaymentMethodSelect('pse')}>
                                                            <div className="pm-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg></div>
                                                            <div className="pm-text">
                                                                <h4>PSE</h4>
                                                                <p>Débito online desde tu banco</p>
                                                            </div>
                                                            <div className="pm-radio">{paymentMethod === 'pse' && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" fill="#06b6d4" stroke="none"/><path d="M8 12l3 3 5-5" stroke="white" strokeLinecap="round" strokeLinejoin="round"/></svg>}</div>
                                                        </div>
                                                    </div>
                                                    <button className="payment-continue-btn" onClick={handlePaymentContinue}>
                                                        Continuar con {paymentMethod === 'debit' ? 'Tarjeta Débito' : paymentMethod === 'credit' ? 'Tarjeta de Crédito' : paymentMethod === 'finance' ? 'Crédito' : 'PSE'} 
                                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginLeft: '8px', width: '20px', height: '20px' }}><polyline points="9 18 15 12 9 6"></polyline></svg>
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="payment-step-2">
                                                    <div className="payment-step-header">
                                                        <div className="pm-icon-small"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" ry="2"></rect><line x1="3" y1="10" x2="21" y2="10"></line></svg></div>
                                                        <div className="pm-title-small">
                                                            <h4>Tarjeta Débito</h4>
                                                            <p>Pago inmediato desde tu cuenta</p>
                                                        </div>
                                                        <div className="pm-badge">Inmediato</div>
                                                    </div>
                                                    
                                                    <div className="interactive-card-container">
                                                        <div className="interactive-card">
                                                            <div className="card-top-row">
                                                                <div className="card-chip"></div>
                                                                <svg className="card-contactless" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 5.5a11 11 0 0 1 0 13"/><path d="M12 4a14 14 0 0 1 0 16"/><path d="M16 2.5a17 17 0 0 1 0 19"/></svg>
                                                            </div>
                                                            <div className="card-type-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <span>DÉBITO</span>
                                                                <span style={{ fontSize: '0.8rem', letterSpacing: '0.5px', color: '#22d3ee' }}>{cardDetails.bankName ? cardDetails.bankName.toUpperCase() : ''}</span>
                                                            </div>
                                                            <div className="card-number-display">{cardDetails.number || '•••• •••• •••• ••••'}</div>
                                                            <div className="card-bottom-row">
                                                                <div className="card-holder-display">
                                                                    <span>TITULAR</span>
                                                                    <div>{cardDetails.name || 'NOMBRE APELLIDO'}</div>
                                                                </div>
                                                                <div className="card-expiry-display">
                                                                    <span>VENCE</span>
                                                                    <div>{cardDetails.expiry || 'MM/AA'}</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="payment-form">
                                                        <div className="form-group">
                                                            <label>BANCO</label>
                                                            <select 
                                                                name="bankName" 
                                                                value={cardDetails.bankName} 
                                                                onChange={handleCardInputChange} 
                                                                className="payment-select-dropdown"
                                                            >
                                                                <option value="">Selecciona tu banco</option>
                                                                <option value="Banco Davivienda">Banco Davivienda</option>
                                                                <option value="Banco BBVA">Banco BBVA</option>
                                                                <option value="Banco Bancolombia">Banco Bancolombia</option>
                                                                <option value="Banco Pichincha">Banco Pichincha</option>
                                                                <option value="Banco Bogotá">Banco Bogotá</option>
                                                                <option value="Banco Caja Social">Banco Caja Social</option>
                                                                <option value="ScotiaBack Colpatria">ScotiaBack Colpatria</option>
                                                                <option value="Banco Agrario de Colombia">Banco Agrario de Colombia</option>
                                                            </select>
                                                        </div>
                                                        <div className="form-group">
                                                            <label>NÚMERO DE CUENTA</label>
                                                            <div className="input-with-icon">
                                                                <svg className="input-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" ry="2"></rect><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                                                                <input type="text" name="number" placeholder="Ej: 5979 2691 905" value={cardDetails.number} onChange={handleCardInputChange} maxLength="24" />
                                                            </div>
                                                        </div>
                                                        <div className="form-group">
                                                            <label>NOMBRE DEL TITULAR</label>
                                                            <input type="text" name="name" placeholder="COMO APARECE EN LA TARJETA" value={cardDetails.name} onChange={handleCardInputChange} style={{ textTransform: 'uppercase' }} />
                                                        </div>
                                                        <div className="form-row-2">
                                                            <div className="form-group">
                                                                <label>FECHA DE VENCIMIENTO</label>
                                                                <input type="text" name="expiry" placeholder="MM/AA" value={cardDetails.expiry} onChange={handleCardInputChange} maxLength="5" />
                                                            </div>
                                                            <div className="form-group">
                                                                <label>CVV / CVC</label>
                                                                <div className="input-with-icon right-icon">
                                                                    <input type="password" name="cvv" placeholder="•••" value={cardDetails.cvv} onChange={handleCardInputChange} maxLength="4" />
                                                                    <svg className="input-icon-svg-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="form-checkbox">
                                                            <label>
                                                                <input type="checkbox" name="saveCard" checked={cardDetails.saveCard} onChange={handleCardInputChange} />
                                                                <div className="custom-checkbox">
                                                                    {cardDetails.saveCard && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>}
                                                                </div>
                                                                Guardar tarjeta para futuras compras (seguro y encriptado)
                                                            </label>
                                                        </div>
                                                        <div className="payment-actions">
                                                            <button className="payment-back-btn" onClick={() => setPaymentStep(1)}>
                                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
                                                                Volver
                                                            </button>
                                                            <button className="payment-submit-btn" onClick={submitPayment}>
                                                                Guardar método de pago
                                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="security-card">
                                        <div className="security-card-icon">📄</div>
                                        <div className="security-card-content">
                                            <span className="security-card-title">Historial de Facturas</span>
                                            <span className="security-card-desc">Descarga y revisa tus facturas anteriores y recibos de pago.</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="modal-empty-state">
                                    <div className="empty-icon">📂</div>
                                    <p>Esta sección está actualmente en desarrollo.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Información Personal */}
            {showPersonalModal && (
                <div className="modal-overlay" onClick={() => setShowPersonalModal(false)}>
                    <div className="modal-container" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Información Personal</h2>
                            <button className="modal-close" onClick={() => setShowPersonalModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            {showSuccessNotification && (
                                <div className="success-notification modal-success">
                                    <div className="success-icon">✅</div>
                                    <span className="success-text">{successMessage}</span>
                                </div>
                            )}
                            <div className="personal-info-wrapper">
                                {/* Photo Slot inside Card */}
                                <div className="info-field readonly">
                                    <div className="photo-upload-inline">
                                        <div className="photo-oval-small">
                                            {profilePhoto ? (
                                                <img src={profilePhoto} alt="Profile" className="photo-oval-image-small" />
                                            ) : (
                                                <div className="photo-oval-placeholder-small">
                                                    <span className="photo-placeholder-icon-small">👤</span>
                                                </div>
                                            )}
                                        </div>
                                        <button className="photo-add-button-small" onClick={handlePhotoChange}>
                                            Agregar
                                        </button>
                                    </div>

                                    <label className="field-label">
                                        Nombre Completo
                                        <span className="readonly-indicator">🔒</span>
                                    </label>
                                    <div className="field-value">{userData.fullName}</div>
                                </div>

                                <div className="info-field readonly">
                                    <label className="field-label">
                                        Correo Electrónico
                                        <span className="readonly-indicator">🔒</span>
                                    </label>
                                    <div className="field-value">{userData.email}</div>
                                </div>

                                <div className="info-field">
                                    <label className="field-label">Número de Teléfono</label>
                                    {isEditingPhone ? (
                                        <div className="field-edit-mode">
                                            <PhoneInput
                                                value={tempPhone}
                                                onChange={setTempPhone}
                                                country={currentCountry}
                                            />
                                            <div className="field-actions">
                                                <button className="action-save" onClick={handleEditPhone}>Guardar</button>
                                                <button className="action-cancel" onClick={() => handleCancelEdit('phone')}>Cancelar</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="field-display">
                                            <span className="field-value">{userData.phone || 'Agregar número de teléfono'}</span>
                                            <button className="field-edit-btn" onClick={handleEditPhone}>Editar</button>
                                        </div>
                                    )}
                                </div>

                                <div className="info-field">
                                    <label className="field-label">Ubicación</label>
                                    {isEditingLocation ? (
                                        <div className="field-edit-mode">
                                            <CitySelector
                                                value={tempLocation}
                                                onChange={setTempLocation}
                                            />
                                            <div className="field-actions">
                                                <button className="action-save" onClick={handleEditLocation}>Guardar</button>
                                                <button className="action-cancel" onClick={() => handleCancelEdit('location')}>Cancelar</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="field-display">
                                            <span className="field-value">{userData.location || 'Agregar ubicación'}</span>
                                            <button className="field-edit-btn" onClick={handleEditLocation}>Editar</button>
                                        </div>
                                    )}
                                </div>

                                <div className="info-field">
                                    <label className="field-label">Cargo/Profesión</label>
                                    {isEditingJobTitle ? (
                                        <div className="field-edit-mode">
                                            <input
                                                type="text"
                                                value={tempJobTitle}
                                                onChange={(e) => setTempJobTitle(e.target.value)}
                                                className="field-input"
                                                placeholder="Ingresa tu cargo o profesión"
                                            />
                                            <div className="field-actions">
                                                <button className="action-save" onClick={handleEditJobTitle}>Guardar</button>
                                                <button className="action-cancel" onClick={() => handleCancelEdit('jobTitle')}>Cancelar</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="field-display">
                                            <span className="field-value">{userData.jobTitle || 'Agregar cargo o profesión'}</span>
                                            <button className="field-edit-btn" onClick={handleEditJobTitle}>Editar</button>
                                        </div>
                                    )}
                                </div>

                                <div className="save-all-section">
                                    <button className="save-all-button" onClick={handleSaveAllChanges}>
                                        <span className="save-all-text">Guardar cambios</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Notificación de Cambio a Inicio de Sesión por PIN */}
            {showPinNotificationModal && (
                <div className="modal-overlay" onClick={() => setShowPinNotificationModal(false)}>
                    <div className="modal-container pin-notification-modal-container" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>✨ Actualización de Seguridad</h2>
                            <button className="modal-close" onClick={() => setShowPinNotificationModal(false)}>✕</button>
                        </div>
                        <div className="modal-body text-center" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
                            <div className="pin-success-badge-large">
                                <span className="pin-success-icon-large">🔐</span>
                            </div>
                            
                            <h3 className="pin-notification-title">¡PIN de Acceso Guardado con Éxito!</h3>
                            
                            <p className="pin-notification-message">
                                A partir de este momento, <strong>iniciarás sesión únicamente con tu PIN de acceso</strong> en lugar de tu correo y contraseña tradicionales.
                            </p>
                            
                            <div className="pin-email-alert">
                                📧 Hemos enviado un correo de confirmación con tu PIN de acceso para que siempre lo recuerdes.
                            </div>

                            <button className="pw-btn pw-btn-primary pin-modal-ok-btn" onClick={() => setShowPinNotificationModal(false)}>
                                Entendido y Continuar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Perfil;
