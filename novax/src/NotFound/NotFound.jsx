import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';
import './NotFound.css';

const NotFound = () => {
    const { t } = useLanguage();

    return (
        <div className="notfound-container">
            <LanguageSelector />
            <div className="notfound-content">
                <div className="error-code">404</div>
                <h1 className="error-title">{t('pageNotFound')}</h1>
                <p className="error-description">
                    {t('pageNotFoundDesc')}
                </p>

                <div className="error-actions">
                    <Link to="/home" className="btn btn-primary">
                        {t('goToNovax')}
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default NotFound;