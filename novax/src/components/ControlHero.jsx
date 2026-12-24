import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import './ControlHero.css';

const ControlHero = () => {
  const { t } = useLanguage();

  return (
    <div className="control-hero-container">
      <div className="control-hero-content">
        <p className="control-hero-subtitle">{t('aiForLeaders')}</p>
        <h1 className="control-hero-title">{t('realValueAI')}</h1>
        <p className="control-hero-description">{t('realValueAIDesc')}</p>
        <button className="control-hero-button">{t('getAIStrategy')}</button>
      </div>
    </div>
  );
};

export default ControlHero;
