import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import './ServicesHeader.css';

const ServicesHeader = () => {
  const { t } = useLanguage();

  return (
    <div className="services-header-container">
      <div className="services-header-content">
        <h1 className="services-header-title">{t('servicesPanel')}</h1>
        <p className="services-header-subtitle">{t('servicesPanelDesc')}</p>
      </div>
      <div className="services-search-bar">
        <input type="text" placeholder={t('searchServices')} />
      </div>
    </div>
  );
};

export default ServicesHeader;
