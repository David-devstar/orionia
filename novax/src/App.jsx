import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { LanguageProvider } from './contexts/LanguageContext'
import { CartProvider } from './contexts/CartContext'
import Home from './Home/Home'
import Principal from './Principal/PrincipalPage'
import Login from './Login/Login'
import Register from './Register/Register'
import Perfil from './perfil/Perfil'
import Carrito from './Carrito/Carrito'
import PanelControl from './PanelControl/PanelControl'
import NotFound from './NotFound/NotFound'
import SplashScreenWrapper from './perfil/SplashScreenWrapper';
import Pago from './Pago/pago.jsx';
import Infraestructure from './Infraestructure/Infraestructure.jsx';
import Correo from './Correo/correo.jsx';
import ConfigCorreo from './ConfigCorreo/ConfigCorreo.jsx';
import ServicioCliente from './ServicioCliente/ServicioCliente.jsx';
import InactivityLogout from './components/InactivityLogout.jsx';
import DescripcionProducto from './descripcionproductos/descripcion.jsx';
import './App.css'

function App() {
  // One-time cleanup: Remove profile photos if no active session
  useEffect(() => {
    const cleanupOldData = () => {
      const userData = localStorage.getItem('novax-user-data');

      if (!userData) {
        // No hay sesión activa, limpiar TODAS las fotos
        localStorage.removeItem('novax-profile-photo');

        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.includes('photo') || key.includes('Photo'))) {
            keysToRemove.push(key);
          }
        }

        keysToRemove.forEach(key => {
          localStorage.removeItem(key);
        });
        console.log('✅ Limpieza completada. Total fotos eliminadas:', keysToRemove.length);
      }
    };

    cleanupOldData();
    const timeoutId = setTimeout(cleanupOldData, 100);
    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <LanguageProvider>
      <CartProvider>
        <Router>
          <InactivityLogout />
          <div className="App">
            <Routes>
              <Route path="/" element={<Navigate to="/home" replace />} />
              <Route path="/home" element={<Home />} />
              <Route path="/principal" element={<Principal />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile" element={<Perfil />} />
              <Route path="/store" element={<Carrito />} />
              <Route path="/splash" element={<SplashScreenWrapper />} />
              <Route path="/control" element={<PanelControl />} />
              <Route path="/pago" element={<Pago />} />
              <Route path="/Pago" element={<Pago />} />
              <Route path="/infrastructure" element={<Infraestructure />} />
              <Route path="/correo" element={<Correo />} />
              <Route path="/ConfiguracionCorreo" element={<ConfigCorreo />} />
              <Route path="/ServicioCliente" element={<ServicioCliente />} />
              <Route path="/descripcionproducto/:id" element={<DescripcionProducto />} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
          </div>
        </Router>
      </CartProvider>
    </LanguageProvider>
  )
}

export default App
