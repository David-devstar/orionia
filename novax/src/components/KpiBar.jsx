import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import './KpiBar.css';

const KpiBar = () => {
  const { t } = useLanguage();

  const stats = [
    { value: '150+', label: t('projectsCompleted') },
    { value: '95%', label: t('clientSatisfaction') },
    { value: '10M+', label: t('usersImpacted') },
    { value: '5+', label: t('yearsOfExperience') }
  ];

  return (
    <div className="kpi-bar-container">
      {stats.map((stat, index) => (
        <div key={index} className="kpi-stat">
          <span className="kpi-value">{stat.value}</span>
          <span className="kpi-label">{stat.label}</span>
        </div>
      ))}
    </div>
  );
};

export default KpiBar;
