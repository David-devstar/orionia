import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './SplashScreen.css';
import logo from '../assets/OrionIA.jpeg';
import loader from '../assets/Cargar-removebg-preview.png';

const SplashScreen = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('Usuario');
  const [profilePhoto, setProfilePhoto] = useState(null);

  useEffect(() => {
    const fetchPersonalInfo = async () => {
      try {
        const token = localStorage.getItem('novax-auth-token');
        if (!token) return;
        const res = await fetch('http://localhost:8001/api/personal-info', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (data.data) {
            setUserName(data.data.nombre_completo || 'Usuario');
            setProfilePhoto(data.data.foto_perfil || null);
          }
        }
      } catch (e) { }
    };
    fetchPersonalInfo();
    const timer = setTimeout(() => {
      navigate('/control');
    }, 15000); // 15 segundos
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="splash-screen">
      <div className="splash-content">
        <img src={logo} alt="OrionIA Logo" className="splash-logo" />
        <h1 className="splash-brand">OrionIA</h1>
        <h2 className="splash-welcome">Bienvenido a OrionIA</h2>
        {/* Tarjeta de usuario eliminada por solicitud */}
        <img src={loader} alt="Cargando..." className="splash-loader splash-rotate" />
      </div>
    </div>
  );
};

export default SplashScreen;
