const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth.middleware');
const {
    getUserCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getUserFavorites,
    toggleFavorite
} = require('../controllers/cart.controller');

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Rutas del carrito
router.get('/', getUserCart);
router.post('/add', addToCart);
router.put('/update', updateCartItem);
router.delete('/remove/:producto_id', removeFromCart);
router.delete('/clear', clearCart);

// Rutas de favoritos
router.get('/favorites', getUserFavorites);
router.post('/favorites/toggle', toggleFavorite);

module.exports = router;