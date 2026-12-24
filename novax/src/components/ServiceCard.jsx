import React from 'react';
import './ServiceCard.css';

const ServiceCard = ({ icon, title, description, price, features, buttonText, onButtonClick }) => {
  return (
    <div className="service-card">
      <div className="service-card-icon">{icon}</div>
      <h3 className="service-card-title">{title}</h3>
      <p className="service-card-description">{description}</p>
      <div className="service-card-price">{price}</div>
      <ul className="service-card-features">
        {features.map((feature, index) => (
          <li key={index}>{feature}</li>
        ))}
      </ul>
      <button className="service-card-button" onClick={onButtonClick}>
        {buttonText}
      </button>
    </div>
  );
};

export default ServiceCard;
