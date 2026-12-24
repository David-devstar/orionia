import React, { useState, useEffect } from 'react';
import './ForgotPasswordModal.css';

const COUNTRY_CODES = [
    { code: '+57', flag: '🇨🇴', name: 'Colombia' },
    { code: '+1', flag: '🇺🇸', name: 'USA' },
    { code: '+34', flag: '🇪🇸', name: 'España' },
    { code: '+52', flag: '🇲🇽', name: 'México' },
    { code: '+54', flag: '🇦🇷', name: 'Argentina' },
    { code: '+56', flag: '🇨🇱', name: 'Chile' },
    { code: '+51', flag: '🇵🇪', name: 'Perú' },
    { code: '+593', flag: '🇪🇨', name: 'Ecuador' },
    { code: '+58', flag: '🇻🇪', name: 'Venezuela' },
];

const ForgotPasswordModal = ({ isOpen, onClose }) => {
    const [step, setStep] = useState(1); // 1: Select Type, 2: Input, 3: Verify Code, 4: New Password, 5: Success
    const [recoveryType, setRecoveryType] = useState('email'); // 'email' or 'phone'
    const [inputValue, setInputValue] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [recoveryData, setRecoveryData] = useState(null);
    const [registrationStatus, setRegistrationStatus] = useState('idle'); // 'idle', 'checking', 'found', 'not_found'
    const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]);

    // Debounced registration check
    useEffect(() => {
        if (!inputValue || step !== 2) {
            setRegistrationStatus('idle');
            return;
        }

        const timer = setTimeout(async () => {
            setRegistrationStatus('checking');
            try {
                const finalValue = recoveryType === 'phone'
                    ? `${selectedCountry.code} ${inputValue}`
                    : inputValue;

                const response = await fetch('http://localhost:8001/api/forgot-password/check-registration', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type: recoveryType, value: finalValue })
                });
                const data = await response.json();
                if (data.success && data.isRegistered) {
                    setRegistrationStatus('found');
                    setError('');
                } else {
                    setRegistrationStatus('not_found');
                    setError(data.message || 'Cuenta no registrada');
                }
            } catch (err) {
                console.error('Check failed:', err);
                setRegistrationStatus('idle');
            }
        }, 800);

        return () => clearTimeout(timer);
    }, [inputValue, recoveryType, step]);

    if (!isOpen) return null;

    const handleSendCode = async () => {
        setIsLoading(true);
        setError('');
        try {
            const finalValue = recoveryType === 'phone'
                ? `${selectedCountry.code} ${inputValue}`
                : inputValue;

            const response = await fetch('http://localhost:8001/api/forgot-password/send-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: recoveryType, value: finalValue })
            });
            const data = await response.json();
            if (data.success) {
                if (data.code) {
                    setCode(data.code);
                }
                setStep(3);
            } else {
                setError(data.message || 'Error al enviar el código');
                if (data.debugError) {
                    console.error('Backend Debug Error:', data.debugError);
                    setError(`${data.message || 'Error'}: ${data.debugError}`);
                }
            }
        } catch (err) {
            setError('Error de conexión con el servidor');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyCode = async () => {
        setIsLoading(true);
        setError('');
        try {
            const finalValue = recoveryType === 'phone'
                ? `${selectedCountry.code} ${inputValue}`
                : inputValue;

            const response = await fetch('http://localhost:8001/api/forgot-password/verify-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ value: finalValue, code })
            });
            const data = await response.json();
            if (data.success) {
                setRecoveryData(data.data);
                setStep(4);
            } else {
                setError(data.message || 'Código incorrecto o expirado');
            }
        } catch (err) {
            setError('Error de conexión');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async () => {
        if (newPassword !== confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }
        if (newPassword.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
            return;
        }

        setIsLoading(true);
        setError('');
        try {
            const response = await fetch('http://localhost:8001/api/forgot-password/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    recoveryId: recoveryData.recoveryId,
                    userId: recoveryData.userId,
                    newPassword
                })
            });
            const data = await response.json();
            if (data.success) {
                setStep(5);
            } else {
                setError(data.message || 'Error al restablecer contraseña');
            }
        } catch (err) {
            setError('Error de conexión');
        } finally {
            setIsLoading(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div className="modal-step fade-in">
                        <h3>¿Cómo quieres recuperar tu contraseña?</h3>
                        <p className="step-desc">Selecciona un método para recibir tu código de seguridad.</p>
                        <div className="selection-grid">
                            <div
                                className={`selection-card ${recoveryType === 'email' ? 'active' : ''}`}
                                onClick={() => setRecoveryType('email')}
                            >
                                <div className="selection-icon">📧</div>
                                <span>Correo Electrónico</span>
                            </div>
                            <div
                                className={`selection-card ${recoveryType === 'phone' ? 'active' : ''}`}
                                onClick={() => setRecoveryType('phone')}
                            >
                                <div className="selection-icon">📱</div>
                                <span>Número de Celular</span>
                            </div>
                        </div>
                        <button className="primary-btn" onClick={() => setStep(2)}>Siguiente</button>
                    </div>
                );
            case 2:
                return (
                    <div className="modal-step fade-in">
                        <h3>Introduce tu {recoveryType === 'email' ? 'Correo' : 'Celular'}</h3>
                        <p className="step-desc">
                            {recoveryType === 'email'
                                ? 'Enviaremos un código de 10 dígitos a tu dirección de email registrada.'
                                : 'Recibirás un SMS con tu código de validación de 10 dígitos.'}
                        </p>
                        <div className="input-group-modal">
                            {recoveryType === 'phone' ? (
                                <div className="phone-input-container">
                                    <select
                                        className="country-select"
                                        value={selectedCountry.code}
                                        onChange={(e) => {
                                            const country = COUNTRY_CODES.find(c => c.code === e.target.value);
                                            setSelectedCountry(country);
                                        }}
                                    >
                                        {COUNTRY_CODES.map(c => (
                                            <option key={c.code} value={c.code}>
                                                {c.flag} {c.code}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="text"
                                        placeholder="320 000 0000"
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value.replace(/\D/g, ''))}
                                        className={`modal-input ${registrationStatus === 'found' ? 'input-success' : ''} ${registrationStatus === 'not_found' ? 'input-error' : ''}`}
                                        autoFocus
                                    />
                                </div>
                            ) : (
                                <input
                                    type="email"
                                    placeholder="ejemplo@orionia.io"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    className={`modal-input ${registrationStatus === 'found' ? 'input-success' : ''} ${registrationStatus === 'not_found' ? 'input-error' : ''}`}
                                    autoFocus
                                />
                            )}
                            {registrationStatus === 'checking' && <div className="input-status-loader"></div>}
                            {registrationStatus === 'found' && <div className="input-status-icon success">✓</div>}
                            {registrationStatus === 'not_found' && <div className="input-status-icon error">✕</div>}
                        </div>
                        {error && <p className="error-text-modal">{error}</p>}
                        <div className="modal-actions-btns">
                            <button className="secondary-btn" onClick={() => {
                                setStep(1);
                                setRegistrationStatus('idle');
                                setError('');
                            }}>Atrás</button>
                            <button className="primary-btn" disabled={!inputValue || isLoading || registrationStatus !== 'found'} onClick={handleSendCode}>
                                {isLoading ? 'Enviando...' : 'Enviar Código'}
                            </button>
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="modal-step fade-in">
                        <h3>Validar Código</h3>
                        <p className="step-desc">Introduce el código de 10 dígitos que enviamos a <strong>{inputValue}</strong>.</p>
                        <div className="input-group-modal">
                            <input
                                type="text"
                                placeholder="0000000000"
                                maxLength="10"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                className="modal-input code-input"
                                autoFocus
                            />
                        </div>
                        {error && <p className="error-text-modal">{error}</p>}
                        <div className="modal-actions-btns">
                            <button className="secondary-btn" onClick={() => setStep(2)}>Reenviar</button>
                            <button className="primary-btn" disabled={code.length < 10 || isLoading} onClick={handleVerifyCode}>
                                {isLoading ? 'Validando...' : 'Validar'}
                            </button>
                        </div>
                    </div>
                );
            case 4:
                return (
                    <div className="modal-step fade-in">
                        <h3>Nueva Contraseña</h3>
                        <p className="step-desc">Tu identidad ha sido validada. Define tu nueva contraseña de acceso.</p>
                        <div className="input-group-modal">
                            <input
                                type="password"
                                placeholder="Nueva contraseña"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="modal-input"
                                autoFocus
                            />
                            <input
                                type="password"
                                placeholder="Confirmar contraseña"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="modal-input"
                                style={{ marginTop: '1rem' }}
                            />
                        </div>
                        {error && <p className="error-text-modal">{error}</p>}
                        <button className="primary-btn" disabled={!newPassword || isLoading} onClick={handleResetPassword}>
                            {isLoading ? 'Guardando...' : 'Guardar Cambios'}
                        </button>
                    </div>
                );
            case 5:
                return (
                    <div className="modal-step fade-in success-step">
                        <div className="success-check-icon">✅</div>
                        <h3>¡Contraseña Actualizada!</h3>
                        <p className="step-desc">Tu contraseña ha sido restablecida exitosamente. Ya puedes iniciar sesión con tus nuevas credenciales.</p>
                        <button className="primary-btn" onClick={onClose}>Ir al Login</button>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="forgot-modal-overlay" onClick={onClose}>
            <div className="forgot-modal-container" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={onClose}>✕</button>
                <div className="modal-header-brand">
                    <span className="brand-dot"></span>
                    <span className="brand-name">OrionIA Security</span>
                </div>
                <div className="modal-body-content">
                    {renderStep()}
                </div>
                <div className="modal-footer-info">
                    Protección de datos OrionIA &copy; 2026
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordModal;
