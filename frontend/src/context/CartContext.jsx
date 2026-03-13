import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { ShopContext } from './ShopContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const { token, backendUrl, products } = useContext(ShopContext);

    const [cartItems, setCartItems] = useState(() => {
        const saved = localStorage.getItem('cartItems');
        return saved ? JSON.parse(saved) : {};
    });

    const [cartCount, setCartCount] = useState(0);

    // Helper: look up product from ShopContext products list
    const findProductById = (id) => {
        return products.find(p => p._id === id);
    };

    // Fetch cart from backend and enrich with product details
    useEffect(() => {
        const fetchCart = async () => {
            if (token) {
                try {
                    const response = await axios.post(`${backendUrl}/api/cart/get`, {}, { headers: { token } });
                    if (response.data.success) {
                        const backendCart = response.data.cartData || {};
                        // Backend structure: { itemId: { size: qty } }
                        // We need: { "id_size": { id, size, quantity, name, price, image } }
                        const formattedCart = {};
                        Object.keys(backendCart).forEach(itemId => {
                            const product = products.find(p => p._id === itemId);
                            Object.keys(backendCart[itemId]).forEach(size => {
                                formattedCart[`${itemId}_${size}`] = {
                                    id: itemId,
                                    size: size,
                                    quantity: backendCart[itemId][size],
                                    name: product?.name || "Product",
                                    price: product?.price || 0,
                                    image: (product?.images && product.images.length > 0) ? product.images[0] : "/placeholder.png"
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
    }, [token, backendUrl, products]);

    // When products load, enrich any cart items that are missing metadata
    useEffect(() => {
        if (products.length === 0) return;
        setCartItems(prev => {
            let updated = false;
            const newCart = { ...prev };
            Object.keys(newCart).forEach(key => {
                const item = newCart[key];
                // If item is missing name or has placeholder name, try to enrich
                if (!item.name || item.name === "Product" || item.name === "Unnamed Product") {
                    const product = products.find(p => p._id === item.id);
                    if (product) {
                        newCart[key] = {
                            ...item,
                            name: product.name,
                            price: product.price,
                            image: (product.images && product.images.length > 0) ? product.images[0] : item.image
                        };
                        updated = true;
                    }
                }
            });
            return updated ? newCart : prev;
        });
    }, [products]);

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
    const normalizeProduct = (productOrId) => {
        // If a string ID is passed, look up from products array
        if (typeof productOrId === 'string') {
            const found = findProductById(productOrId);
            if (found) {
                return {
                    _id: found._id,
                    name: found.name || "Unnamed Product",
                    price: found.price || 0,
                    images: (found.images && found.images.length > 0) ? found.images : ["/placeholder.png"],
                    sizes: (found.sizes && found.sizes.length > 0) ? found.sizes : ["M"]
                };
            }
            // ID not found in products - return minimal data
            return {
                _id: productOrId,
                name: "Product",
                price: 0,
                images: ["/placeholder.png"],
                sizes: ["M"]
            };
        }
        // Full product object passed
        return {
            _id: productOrId._id || productOrId.id,
            name: productOrId.name || "Unnamed Product",
            price: productOrId.price || 0,
            images: (productOrId.images && productOrId.images.length > 0) ? productOrId.images : ["/placeholder.png"],
            sizes: (productOrId.sizes && productOrId.sizes.length > 0) ? productOrId.sizes : ["M"]
        };
    };

    // ADD TO CART — accepts either a full product object OR a string product ID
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
    }, [token, backendUrl, products]); // Re-bind if auth or products change

    return (
        <CartContext.Provider value={{ cartItems, cartCount, addToCart, updateQuantity, setCartItems }}>
            {children}
        </CartContext.Provider>
    );
};
