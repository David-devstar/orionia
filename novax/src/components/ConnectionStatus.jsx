import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import './ConnectionStatus.css';

const ConnectionStatus = ({ isConnected, isLoading, error, backendStatus, onRetry }) => {
    const { t } = useLanguage();

    if (isLoading) {
        return (
            <div className="connection-status loading">
                <div className="status-indicator">
                    <div className="spinner"></div>
                </div>
                <span>{t('backendConnecting')}</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="connection-status error">
                <div className="status-indicator error-indicator">⚠</div>
                <div className="status-content">
                    <span>{t('backendError')}</span>
                    <button className="retry-btn" onClick={onRetry}>
                        {t('retryConnection')}
                    </button>
                </div>
            </div>
        );
    }

    if (isConnected) {
        return (
            <div className="connection-status connected">
                <div className="status-indicator success-indicator">✓</div>
                <div className="status-content">
                    <span>{t('backendConnected')}</span>
                    {backendStatus && (
                        <small>
                            {backendStatus.message || 'OrionIA API is working perfectly!'}
                        </small>
                    )}
                </div>
            </div>
        );
    }

    return null;
};

export default ConnectionStatus;