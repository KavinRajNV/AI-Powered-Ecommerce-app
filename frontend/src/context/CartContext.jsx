import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { ShopContext } from './ShopContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const { token, backendUrl } = useContext(ShopContext);

    const [cartItems, setCartItems] = useState(() => {
        const saved = localStorage.getItem('cartItems');
        return saved ? JSON.parse(saved) : {};
    });

    const [cartCount, setCartCount] = useState(0);

    // Fetch cart from backend
    useEffect(() => {
        const fetchCart = async () => {
            if (token) {
                try {
                    const response = await axios.post(`${backendUrl}/api/cart/get`, {}, { headers: { token } });
                    if (response.data.success) {
                        const backendCart = response.data.cartData || {};
                        // Convert backend format if necessary or merge
                        // For now assuming backend returns what we need
                        // Actually backend structure is { itemId: { size: qty } }
                        // We need { "id_size": { id, size, quantity } }
                        const formattedCart = {};
                        Object.keys(backendCart).forEach(itemId => {
                            Object.keys(backendCart[itemId]).forEach(size => {
                                formattedCart[`${itemId}_${size}`] = {
                                    id: itemId,
                                    size: size,
                                    quantity: backendCart[itemId][size]
                                };
                            });
                        });
                        setCartItems(formattedCart);
                    }
                } catch (err) {
                    console.error("Fetch Cart Error:", err);
                }
            } else {
                setCartItems({}); // Clear cart on logout
            }
        };
        fetchCart();
    }, [token, backendUrl]);

    // Sync localStorage and Calculate count
    useEffect(() => {
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        let count = 0;
        Object.values(cartItems).forEach(item => {
            count += item.quantity || 0;
        });
        setCartCount(count);
    }, [cartItems]);

    // Normalize product structure for safe cart usage
    const normalizeProduct = (product) => {
        return {
            _id: product._id || product.id,
            name: product.name || "Unnamed Product",
            price: product.price || 0,
            images: (product.images && product.images.length > 0) ? product.images : ["/placeholder.png"],
            sizes: (product.sizes && product.sizes.length > 0) ? product.sizes : ["M"]
        };
    };

    // REAL ADD TO CART FUNCTION
    const addToCart = async (productData, size) => {
        if (!productData) {
            console.warn("addToCart: missing product data");
            return;
        }

        const product = normalizeProduct(productData);
        const id = product._id;
        const safeSize = size || (product.sizes && product.sizes[0]) || "M";
        const key = `${id}_${safeSize}`;

        setCartItems(prev => {
            const newCart = { ...prev };
            if (newCart[key]) {
                newCart[key] = { ...newCart[key], quantity: newCart[key].quantity + 1 };
            } else {
                newCart[key] = { id, size: safeSize, quantity: 1, name: product.name, price: product.price, image: product.images[0] };
            }
            return newCart;
        });

        // Sync to backend if token exists
        if (token) {
            try {
                await axios.post(`${backendUrl}/api/cart/add`, { itemId: id, size: safeSize }, { headers: { token } });
            } catch (err) {
                console.error("Cart Sync Error:", err);
            }
        }
    };

    // Update quantity (preserved as-is using id/size)
    const updateQuantity = async (id, size, quantity) => {
        const key = `${id}_${size}`;
        setCartItems(prev => {
            const newCart = { ...prev };
            if (quantity <= 0) {
                delete newCart[key];
            } else {
                newCart[key] = { ...newCart[key], quantity };
            }
            return newCart;
        });

        if (token) {
            try {
                await axios.post(`${backendUrl}/api/cart/update`, { itemId: id, size, quantity }, { headers: { token } });
            } catch (err) {
                console.error("Cart Update Error:", err);
            }
        }
    };

    // Listen for custom events (e.g. from Chatbot)
    useEffect(() => {
        const handleAddToCartEvent = (e) => {
            const { product, size } = e.detail;
            if (product) {
                addToCart(product, size);
            }
        };

        window.addEventListener('add-to-cart', handleAddToCartEvent);
        return () => window.removeEventListener('add-to-cart', handleAddToCartEvent);
    }, [token, backendUrl]); // Re-bind if auth changes

    return (
        <CartContext.Provider value={{ cartItems, cartCount, addToCart, updateQuantity, setCartItems }}>
            {children}
        </CartContext.Provider>
    );
};
