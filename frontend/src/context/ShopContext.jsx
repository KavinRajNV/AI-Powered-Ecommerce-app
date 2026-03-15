import { createContext, useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from 'react-toastify';

export const ShopContext = createContext();

const ShopContextProvider = (props) => {
  const currency = "₹";
  const delivery_fee = 60;
  const backendUrl = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, ''); // Remove trailing slash
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [products, setProducts] = useState([]);

  // AI Search States
  const [searchResultIds, setSearchResultIds] = useState(null);
  const [isSearchLoading, setIsSearchLoading] = useState(false);

  // AI Assistant States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', type: 'text', message: "Hi! I am your AI fashion assistant. Looking for something specific?" }
  ]);

  // ---------------- TOKEN STATE (persisted in localStorage) ----------------
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('authToken') || '';
    } catch (e) {
      console.error("Token Load Error:", e);
      return '';
    }
  });

  // Sync token to localStorage
  useEffect(() => {
    if (token) {
      localStorage.setItem('authToken', token);
    } else {
      localStorage.removeItem('authToken');
    }
  }, [token]);

  // ---------------- CART STATE (REMOVED - MOVED TO CARTCONTEXT) ----------------
  const [isCartLoading, setIsCartLoading] = useState(false);

  // Fetch cart from backend (Now used by CartContext or kept as helper if needed)
  const fetchCartFromBackend = useCallback(async () => {
    if (!token) return;
    try {
      setIsCartLoading(true);
      const response = await axios.post(backendUrl + '/api/cart/get', {}, { headers: { token } });
      if (response.data.success) {
        return response.data.cartData || {};
      }
    } catch (error) {
      console.log("Error fetching cart:", error);
    } finally {
      setIsCartLoading(false);
    }
  }, [token, backendUrl]);

  const getProductsData = async () => {
    try {
      // Increase limit to ensures all products are loaded for lookups in Cart/Orders
      const response = await axios.get(backendUrl + '/api/product/list?limit=1000');
      if (response.data.success) {
        setProducts(response.data.products);
        console.log("Products fetched:", response.data.products.length);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log("Error fetching products:", error);
      toast.error("Failed to fetch products");
    }
  }

  const getFilteredProducts = async (params = {}) => {
    try {
      const response = await axios.get(backendUrl + '/api/product/list', { params });
      return response.data;
    } catch (error) {
      console.error("Filter Fetch Error:", error);
      return { success: false, products: [] };
    }
  };

  const getTrendingProducts = async () => {
    try {
      const response = await axios.get(backendUrl + '/api/product/trending');
      return response.data;
    } catch (error) {
      console.error("Trending Fetch Error:", error);
      return { success: false, products: [] };
    }
  };

  const getRecommendedProducts = async (params = {}) => {
    try {
      const response = await axios.get(backendUrl + '/api/product/recommended', { params });
      return response.data;
    } catch (error) {
      console.error("Recommendation Fetch Error:", error);
      return { success: false, products: [] };
    }
  };

  const getStyleBasedProducts = async (params = {}) => {
    try {
      const response = await axios.get(backendUrl + '/api/product/style-based', { params });
      return response.data;
    } catch (error) {
      console.error("Style-Based Fetch Error:", error);
      return { success: false, products: [] };
    }
  };

  useEffect(() => {
    getProductsData();
  }, []);
  // ---------------- CONTEXT VALUE ----------------
  const value = {
    products,
    currency,
    delivery_fee,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    searchResultIds,
    setSearchResultIds,
    isSearchLoading,
    setIsSearchLoading,

    isCartLoading,
    fetchCartFromBackend,
    backendUrl,
    token,
    setToken,
    // AI Assistant
    isChatOpen,
    setIsChatOpen,
    chatMessages,
    setChatMessages,
    openChatbot: (initialMessage, context = null) => {
      if (initialMessage) {
        setChatMessages(prev => [
          ...prev,
          { sender: 'assistant', type: 'text', message: initialMessage, text: initialMessage, isExplanation: true, context, timestamp: Date.now() }
        ]);
      }
      setIsChatOpen(true);
    },
    triggerProductQuery: (product) => {
      const query = `Tell me more about ${product.name}. Its price is ${currency}${product.price} and it comes in sizes: ${product.sizes.join(', ')}. Description: ${product.description.slice(0, 50)}...`;
      setIsChatOpen(true);
      // We will dispatch a custom event that AIAssistant listens to
      window.dispatchEvent(new CustomEvent("ai-product-query", { detail: { query, product } }));
    },
    // Logout function
    logout: () => {
      setToken('');
      localStorage.removeItem('authToken');
      localStorage.removeItem('cartItems');
      localStorage.removeItem('guestPersonalizationId');
    },
    // Discovery
    getFilteredProducts,
    getTrendingProducts,
    getRecommendedProducts,
    getStyleBasedProducts
  };

  return (
    <ShopContext.Provider value={value}>
      {props.children}
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;
