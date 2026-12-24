import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import './HelpBanner.css';

const HelpBanner = () => {
    const { t } = useLanguage();

    return (
        <div className="help-banner">
            <div className="help-banner-content">
                <h3>{t('needHelpTitle')}</h3>
                <p>{t('needHelpDesc')}</p>
            </div>
            <button className="help-banner-button">{t('contactSupport')}</button>
        </div>
    );
};

export default HelpBanner;
