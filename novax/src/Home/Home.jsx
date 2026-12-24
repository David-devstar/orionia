import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useBackendConnection } from '../hooks/useBackendConnection';
import { useLanguage } from '../contexts/LanguageContext';
import ConnectionStatus from '../components/ConnectionStatus';
import LanguageSelector from '../components/LanguageSelector';
import apiService from '../services/api';
import novaxLogo from '../assets/OrionIA.jpeg';
import './Home.css';

const Home = () => {
    const { isConnected, isLoading, error, backendStatus, testConnection } = useBackendConnection();
    const { t, currentLanguage } = useLanguage();
    const navigate = useNavigate();

    const handleStartBrowsing = async () => {
        // Redirect directly to principal page
        navigate('/principal');

        // Optional: Check backend health in background
        if (isConnected) {
            try {
                const health = await apiService.getHealthStatus();
                console.log('Backend health:', health);
            } catch (err) {
                console.log('Backend connection issue, but continuing to principal page');
            }
        }
    };

    const handleSignUp = () => {
        navigate('/register');
    };

    const handleLogin = () => {
        navigate('/login');
    };

    return (
        <div className="home-container">
            <LanguageSelector />

            <ConnectionStatus
                isConnected={isConnected}
                isLoading={isLoading}
                error={error}
                backendStatus={backendStatus}
                onRetry={testConnection}
            />

            <div className="background-overlay">
                <div className="wave-pattern wave-1"></div>
                <div className="wave-pattern wave-2"></div>
                <div className="dots-pattern"></div>
            </div>

            <div className="content-wrapper" key={currentLanguage}>
                <div className="brand-section">
                    <div className="logo-container">
                        <div className="logo-icon">
                            <img
                                src={novaxLogo}
                                alt="OrionIA Logo"
                                className="logo-image"
                            />
                        </div>
                    </div>
                    <h1 className="brand-title">{t('brandTitle')}</h1>
                </div>

                <div className="hero-section">
                    <h2 className="hero-title">{t('heroTitle')}</h2>
                    <p className="hero-description">
                        {t('heroDescription').split('\n').map((line, index) => (
                            <React.Fragment key={index}>
                                {line}
                                {index < t('heroDescription').split('\n').length - 1 && <br />}
                            </React.Fragment>
                        ))}
                    </p>
                </div>

                <div className="action-section">
                    <button
                        className={`btn btn-secondary ${!isConnected ? 'disabled' : ''}`}
                        onClick={handleStartBrowsing}
                        disabled={!isConnected}
                    >
                        {isConnected ? t('startBrowsing') : t('connecting')}
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={handleSignUp}
                    >
                        {t('signUp')}
                    </button>

                    <button
                        className="btn btn-text"
                        onClick={handleLogin}
                    >
                        {t('logIn')}
                    </button>
                </div>

                <div className="footer-text">
                    <p>
                        {t('footerText')}{' '}
                        <a href="#" className="footer-link">{t('termsOfService')}</a>
                        {' '}&{' '}
                        <a href="#" className="footer-link">{t('privacyPolicy')}</a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Home;