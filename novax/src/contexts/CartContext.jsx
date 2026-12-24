import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    // Obtener token de autenticación
    const getAuthToken = () => {
        return localStorage.getItem('novax-auth-token');
    };

    // Verificar si el usuario está autenticado
    const isAuthenticated = () => {
        const token = getAuthToken();
        const userData = localStorage.getItem('novax-user-data');
        return token && userData;
    };

    // Headers para requests autenticados
    const getAuthHeaders = () => {
        const token = getAuthToken();
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    };

    // Cargar carrito desde el servidor
    const loadCartFromServer = async () => {
        if (!isAuthenticated()) {
            setCartItems([]);
            setFavorites([]);
            return;
        }

        try {
            setIsLoading(true);

            // Cargar carrito
            const cartResponse = await fetch('http://localhost:8001/api/cart', {
                headers: getAuthHeaders()
            });

            if (cartResponse.ok) {
                const cartData = await cartResponse.json();
                if (cartData.success) {
                    // Convertir formato de BD a formato del frontend
                    const formattedCartItems = cartData.data.map(item => ({
                        id: item.producto_id,
                        name: item.producto_nombre,
                        price: item.producto_precio,
                        description: item.producto_descripcion,
                        category: item.producto_categoria,
                        visual: item.producto_visual,
                        quantity: item.cantidad
                    }));
                    setCartItems(formattedCartItems);
                }
            }

            // Cargar favoritos
            const favoritesResponse = await fetch('http://localhost:8001/api/cart/favorites', {
                headers: getAuthHeaders()
            });

            if (favoritesResponse.ok) {
                const favoritesData = await favoritesResponse.json();
                if (favoritesData.success) {
                    // Convertir formato de BD a formato del frontend
                    const formattedFavorites = favoritesData.data.map(item => ({
                        id: item.producto_id,
                        name: item.producto_nombre,
                        price: item.producto_precio,
                        description: item.producto_descripcion,
                        category: item.producto_categoria,
                        visual: item.producto_visual
                    }));
                    setFavorites(formattedFavorites);
                }
            }

        } catch (error) {
            console.error('Error loading cart from server:', error);
            // En caso de error, cargar desde localStorage como fallback
            loadFromLocalStorage();
        } finally {
            setIsLoading(false);
        }
    };

    // Cargar desde localStorage (fallback para usuarios no autenticados)
    const loadFromLocalStorage = () => {
        try {
            const savedCartItems = localStorage.getItem('novax-cart-items');
            const savedFavorites = localStorage.getItem('novax-favorites');

            if (savedCartItems) {
                const parsedCartItems = JSON.parse(savedCartItems);
                setCartItems(parsedCartItems);
            }

            if (savedFavorites) {
                const parsedFavorites = JSON.parse(savedFavorites);
                setFavorites(parsedFavorites);
            }
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            localStorage.removeItem('novax-cart-items');
            localStorage.removeItem('novax-favorites');
        }
    };

    // Cargar datos al inicializar
    useEffect(() => {
        if (isAuthenticated()) {
            loadCartFromServer();
        } else {
            loadFromLocalStorage();
        }
    }, []);

    // Escuchar cambios en la autenticación
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === 'novax-auth-token' || e.key === 'novax-user-data') {
                if (isAuthenticated()) {
                    loadCartFromServer();
                } else {
                    // Usuario cerró sesión, limpiar datos
                    setCartItems([]);
                    setFavorites([]);
                    localStorage.removeItem('novax-cart-items');
                    localStorage.removeItem('novax-favorites');
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    // Funciones del carrito
    const addToCart = async (product) => {
        if (!isAuthenticated()) {
            // Fallback a localStorage para usuarios no autenticados
            setCartItems(prev => {
                const existing = prev.find(item => String(item.id) === String(product.id));
                if (existing) {
                    const updated = prev.map(item =>
                        String(item.id) === String(product.id)
                            ? { ...item, quantity: item.quantity + 1 }
                            : item
                    );
                    localStorage.setItem('novax-cart-items', JSON.stringify(updated));
                    return updated;
                }
                const newItems = [...prev, { ...product, quantity: 1 }];
                localStorage.setItem('novax-cart-items', JSON.stringify(newItems));
                return newItems;
            });
            return;
        }

        try {
            const response = await fetch('http://localhost:8001/api/cart/add', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    producto_id: product.id,
                    producto_nombre: product.name,
                    producto_precio: product.price,
                    producto_descripcion: product.description,
                    producto_categoria: product.category,
                    producto_visual: product.visual,
                    cantidad: 1
                })
            });

            if (response.ok) {
                // Recargar carrito desde servidor
                await loadCartFromServer();
            } else {
                console.error('Error adding to cart:', await response.text());
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
        }
    };

    const removeFromCart = async (productId) => {
        if (!isAuthenticated()) {
            // Fallback a localStorage
            setCartItems(prev => {
                const updated = prev.filter(item => String(item.id) !== String(productId));
                localStorage.setItem('novax-cart-items', JSON.stringify(updated));
                return updated;
            });
            return;
        }

        try {
            const response = await fetch(`http://localhost:8001/api/cart/remove/${productId}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });

            if (response.ok) {
                await loadCartFromServer();
            }
        } catch (error) {
            console.error('Error removing from cart:', error);
        }
    };

    const updateQuantity = async (productId, delta) => {
        const currentItem = cartItems.find(item => String(item.id) === String(productId));
        if (!currentItem) return;

        const newQuantity = Math.max(1, currentItem.quantity + delta);

        if (!isAuthenticated()) {
            // Fallback a localStorage
            setCartItems(prev => {
                const updated = prev.map(item => {
                    if (String(item.id) === String(productId)) {
                        return { ...item, quantity: newQuantity };
                    }
                    return item;
                });
                localStorage.setItem('novax-cart-items', JSON.stringify(updated));
                return updated;
            });
            return;
        }

        try {
            const response = await fetch('http://localhost:8001/api/cart/update', {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    producto_id: productId,
                    cantidad: newQuantity
                })
            });

            if (response.ok) {
                await loadCartFromServer();
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
        }
    };

    const clearCart = async () => {
        if (!isAuthenticated()) {
            setCartItems([]);
            localStorage.removeItem('novax-cart-items');
            return;
        }

        try {
            const response = await fetch('http://localhost:8001/api/cart/clear', {
                method: 'DELETE',
                headers: getAuthHeaders()
            });

            if (response.ok) {
                setCartItems([]);
            }
        } catch (error) {
            console.error('Error clearing cart:', error);
        }
    };

    // Funciones de favoritos
    const toggleFavorite = async (product) => {
        if (!isAuthenticated()) {
            // Fallback a localStorage
            setFavorites(prev => {
                const exists = prev.find(item => String(item.id) === String(product.id));
                let updated;
                if (exists) {
                    updated = prev.filter(item => String(item.id) !== String(product.id));
                } else {
                    updated = [...prev, product];
                }
                localStorage.setItem('novax-favorites', JSON.stringify(updated));
                return updated;
            });
            return;
        }

        try {
            const response = await fetch('http://localhost:8001/api/cart/favorites/toggle', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    producto_id: product.id,
                    producto_nombre: product.name,
                    producto_precio: product.price,
                    producto_descripcion: product.description,
                    producto_categoria: product.category,
                    producto_visual: product.visual
                })
            });

            if (response.ok) {
                await loadCartFromServer();
            }
        } catch (error) {
            console.error('Error toggling favorite:', error);
        }
    };

    // Calcular totales
    const getFavoritesCount = () => {
        return favorites.length;
    };

    const getCartCount = () => {
        return cartItems.reduce((acc, item) => acc + item.quantity, 0);
    };

    const getCartTotal = () => {
        return cartItems.reduce((acc, item) => {
            let price = 0;
            if (typeof item.price === 'string') {
                price = parseFloat(item.price.replace(/[^0-9.]/g, ''));
            } else if (typeof item.price === 'number') {
                price = item.price;
            }
            return acc + (price * item.quantity);
        }, 0);
    };

    const value = {
        cartItems,
        favorites,
        isLoading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleFavorite,
        getCartCount,
        getFavoritesCount,
        getCartTotal,
        loadCartFromServer
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};