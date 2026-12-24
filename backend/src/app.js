const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config(); // Forced restart trigger: 2026-03-24

// Importamos la conexión a PostgreSQL
const { connectDB, pool } = require('./config/db');
const verifyToken = require('./middleware/auth.middleware');
const testRoutes = require('./routes/test.routes');
const registerRoutes = require('./routes/register.routes');
const databaseRoutes = require('./routes/database.routes');
const loginRoutes = require('./routes/login.routes');
const personalInfoRoutes = require('./routes/personalInfo.routes');
const productRoutes = require('./routes/product.routes');
const cartRoutes = require('./routes/cart.routes');
const forgotPasswordRoutes = require('./routes/forgotPassword.routes');
const categoryRoutes = require('./routes/category.routes');
const userSettingsRoutes = require('./routes/userSettings.routes');
const correoRoutes = require('./routes/correo.routes');
const servicioClienteRoutes = require('./routes/servicioCliente.routes');
const changePasswordRoutes = require('./routes/changePassword.routes');
const pinAccessRoutes = require('./routes/pinAccess.routes');
const twoFactorRoutes = require('./routes/twoFactor.routes');
const sessionExpirationRoutes = require('./routes/sessionExpiration.routes');
const planRoutes = require('./routes/plan.routes');
const paymentMethodRoutes = require('./routes/paymentMethod.routes');

const app = express();

// Endpoint para perfil rápido (nombre de usuario)
app.get('/api/user/profile', verifyToken, async (req, res) => {
    try {
        const userId = req.user.user_id;
        // Buscar en la tabla Usuario el campo NombreUsuario usando Id_Usuario
        const result = await pool.query('SELECT "NombreUsuario" FROM "Usuario" WHERE "Id_Usuario" = $1', [userId]);
        if (result.rows.length > 0 && result.rows[0].NombreUsuario) {
            return res.json({ fullName: result.rows[0].NombreUsuario });
        }
        res.json({ fullName: 'Usuario' });
    } catch (e) {
        res.status(500).json({ fullName: 'Usuario', error: e.message });
    }
});

// Conectamos a la base de datos
connectDB();
console.log('🚀 Starting OrionIA API server...');
console.log('📊 Database connection: ENABLED');

// Middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(morgan('combined'));

// Middleware de depuración temporal
app.use((req, res, next) => {
    const fs = require('fs');
    const log = `${new Date().toISOString()} - ${req.method} ${req.url}\n`;
    fs.appendFileSync('request_logs.txt', log);
    next();
});

// Routes
app.use('/api', testRoutes);
app.use('/api/register', registerRoutes);
app.use('/api/database', databaseRoutes);
app.use('/api/login', loginRoutes);
app.use('/api/personal-info', personalInfoRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/forgot-password', forgotPasswordRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/user-panel-settings', userSettingsRoutes);
app.use('/api/correo', correoRoutes);
app.use('/api/servicio-cliente', servicioClienteRoutes);
app.use('/api/change-password', changePasswordRoutes);
app.use('/api/pin-access', pinAccessRoutes);
app.use('/api/2fa', twoFactorRoutes);
app.use('/api/session-expiration', sessionExpirationRoutes);
app.use('/api/plan', planRoutes);
app.use('/api/payment-method', paymentMethodRoutes);
app.use('/uploads', express.static('uploads'));

app.get('/api/products-test', (req, res) => {
    res.json({ success: true, message: 'Products heartbeat is alive' });
});

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to the OrionIA API',
        version: '1.0.0',
        status: 'running',
        database: 'enabled - novax_db',
        endpoints: {
            test: '/api/test',
            health: '/api/health',
            register: '/api/register',
            database: '/api/database',
            login: '/api/login',
            personalInfo: '/api/personal-info'
        }
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

module.exports = app;
