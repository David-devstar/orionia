import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';
import novaxLogo from '../assets/OrionIA.jpeg';
import './Register.css';

const Register = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Limpiar errores cuando el usuario empiece a escribir
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        // Validar nombre completo
        if (!formData.fullName.trim()) {
            newErrors.fullName = 'El nombre completo es obligatorio';
        } else if (formData.fullName.trim().length < 2) {
            newErrors.fullName = 'El nombre debe tener al menos 2 caracteres';
        }

        // Validar email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email.trim()) {
            newErrors.email = 'El email es obligatorio';
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = 'El formato del email no es válido';
        }

        // Validar contraseña
        if (!formData.password) {
            newErrors.password = 'La contraseña es obligatoria';
        } else if (formData.password.length < 6) {
            newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
        }

        // Validar confirmación de contraseña
        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Debes confirmar la contraseña';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Las contraseñas no coinciden';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        setErrors({});
        setSuccessMessage('');

        try {
            const response = await fetch('http://localhost:8001/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    nombre_completo: formData.fullName,
                    email: formData.email,
                    contraseña: formData.password,
                    repetir_contraseña: formData.confirmPassword
                })
            });

            const data = await response.json();

            if (data.success) {
                setSuccessMessage('¡Registro exitoso! Redirigiendo...');

                // Guardar datos del usuario en localStorage para el perfil
                const userDataForProfile = {
                    fullName: formData.fullName,
                    email: formData.email,
                    created_at: new Date().toISOString()
                };
                localStorage.setItem('novax-user-data', JSON.stringify(userDataForProfile));

                // Guardar token seguro
                if (data.token) {
                    localStorage.setItem('novax-auth-token', data.token);
                }

                // Limpiar formulario
                setFormData({
                    fullName: '',
                    email: '',
                    password: '',
                    confirmPassword: ''
                });

                // Redirigir después de 2 segundos
                setTimeout(() => {
                    navigate('/profile');
                }, 2000);

            } else {
                // Manejar errores del servidor
                if (response.status === 409) {
                    setErrors({ email: 'Este email ya está registrado' });
                } else {
                    setErrors({ general: data.message || 'Error en el registro' });
                }
            }

        } catch (error) {
            console.error('Error en registro:', error);
            setErrors({
                general: 'Error de conexión. Por favor, verifica que el servidor esté funcionando.'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleBackClick = () => {
        window.history.back();
    };

    const handleLoginRedirect = () => {
        navigate('/login');
    };

    return (
        <div className="register-container">
            {/* Header */}
            <header className="register-header">
                <button className="back-button" onClick={handleBackClick}>
                    <span className="back-arrow">←</span>
                </button>
                <div className="register-logo">
                    <span className="logo-text">OrionIA</span>
                </div>
                <div className="header-right">
                    <LanguageSelector />
                </div>
            </header>

            {/* Main Content */}
            <main className="register-main">
                <div className="register-card">
                    {/* Logo Section */}
                    <div className="register-logo-section">
                        <div className="logo-container">
                            <img src={novaxLogo} alt="OrionIA" className="register-logo-image" />
                        </div>
                        <h1 className="register-title">{t('novaxRegister')}</h1>
                        <p className="register-subtitle">
                            {t('enterTheFuture')}<br />
                            {t('joinExclusiveMarketplace')}
                        </p>
                    </div>

                    {/* Registration Form */}
                    <form className="register-form" onSubmit={handleSubmit}>
                        {/* Error general */}
                        {errors.general && (
                            <div className="error-message general-error">
                                {errors.general}
                            </div>
                        )}

                        {/* Mensaje de éxito */}
                        {successMessage && (
                            <div className="success-message">
                                {successMessage}
                            </div>
                        )}

                        {/* Full Name Field */}
                        <div className="form-group">
                            <label className="form-label">{t('fullName')}</label>
                            <div className="input-container">
                                <span className="input-icon">👤</span>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleInputChange}
                                    placeholder={t('enterFullName')}
                                    className={`form-input ${errors.fullName ? 'error' : ''}`}
                                    required
                                />
                            </div>
                            {errors.fullName && <span className="error-text">{errors.fullName}</span>}
                        </div>

                        {/* Email Field */}
                        <div className="form-group">
                            <label className="form-label">{t('emailAddress')}</label>
                            <div className="input-container">
                                <span className="input-icon">@</span>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder={t('emailPlaceholder')}
                                    className={`form-input ${errors.email ? 'error' : ''}`}
                                    required
                                />
                            </div>
                            {errors.email && <span className="error-text">{errors.email}</span>}
                        </div>

                        {/* Password Field */}
                        <div className="form-group">
                            <label className="form-label">{t('password')}</label>
                            <div className="input-container">
                                <span className="input-icon">🔒</span>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder={t('passwordPlaceholder')}
                                    className={`form-input ${errors.password ? 'error' : ''}`}
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? '🙈' : '👁️'}
                                </button>
                            </div>
                            {errors.password && <span className="error-text">{errors.password}</span>}
                        </div>

                        {/* Confirm Password Field */}
                        <div className="form-group">
                            <label className="form-label">{t('confirmPassword')}</label>
                            <div className="input-container">
                                <span className="input-icon">🔒</span>
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleInputChange}
                                    placeholder={t('passwordPlaceholder')}
                                    className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    {showConfirmPassword ? '🙈' : '👁️'}
                                </button>
                            </div>
                            {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            className={`register-submit-btn ${isLoading ? 'loading' : ''}`}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Registrando...' : `${t('createAccount')} →`}
                        </button>

                        {/* Terms and Privacy */}
                        <p className="register-terms">
                            {t('byCreatingAccount')} <br />
                            <a href="#" className="terms-link">{t('termsConditions')}</a> {t('and')} <a href="#" className="terms-link">{t('privacyPolicy')}</a>
                        </p>

                        {/* Login Link */}
                        <p className="login-link">
                            {t('alreadyHaveAccount')} <button type="button" className="link-button" onClick={handleLoginRedirect}>{t('logIn')} →</button>
                        </p>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default Register;