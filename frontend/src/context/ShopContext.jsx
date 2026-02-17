import { createContext, useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from 'react-toastify';

export const ShopContext = createContext();

const ShopContextProvider = (props) => {
  const currency = "₹";
  const delivery_fee = 60;
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [products, setProducts] = useState([]);

  // AI Search States
  const [searchResultIds, setSearchResultIds] = useState(null);
  const [isSearchLoading, setIsSearchLoading] = useState(false);

  // ---------------- TOKEN STATE (persisted in localStorage) ----------------
  const [token, setToken] = useState(() => {
    return localStorage.getItem('authToken') || '';
  });

  // ---------------- CART STATE (persisted in localStorage) ----------------
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('cartItems');
    return savedCart ? JSON.parse(savedCart) : {};
  });
  const [isCartLoading, setIsCartLoading] = useState(false);

  // Helper: Convert backend cart format to frontend format
  // Backend: { itemId: { size: quantity } }
  // Frontend: { "itemId_size": { id, size, quantity } }
  const convertBackendToFrontendCart = (backendCart) => {
    const frontendCart = {};
    Object.keys(backendCart).forEach((itemId) => {
      Object.keys(backendCart[itemId]).forEach((size) => {
        const key = `${itemId}_${size}`;
        frontendCart[key] = {
          id: itemId,
          size: size,
          quantity: backendCart[itemId][size]
        };
      });
    });
    return frontendCart;
  };

  // Helper: Convert frontend cart format to backend format
  const convertFrontendToBackendCart = (frontendCart) => {
    const backendCart = {};
    Object.values(frontendCart).forEach((item) => {
      if (!backendCart[item.id]) {
        backendCart[item.id] = {};
      }
      backendCart[item.id][item.size] = item.quantity;
    });
    return backendCart;
  };

  // Fetch cart from backend
  const fetchCartFromBackend = useCallback(async () => {
    if (!token) return;

    try {
      setIsCartLoading(true);
      const response = await axios.post(
        backendUrl + '/api/cart/get',
        {},
        {
          headers: { token: token }
        }
      );

      if (response.data.success) {
        const backendCart = response.data.cartData || {};
        const frontendCart = convertBackendToFrontendCart(backendCart);
        setCartItems(frontendCart);
        localStorage.setItem('cartItems', JSON.stringify(frontendCart));
      }
    } catch (error) {
      console.log("Error fetching cart:", error);
      // Don't show error toast for cart fetch failures
    } finally {
      setIsCartLoading(false);
    }
  }, [token, backendUrl]);

  // Sync cart to backend
  const syncCartToBackend = async (newCartItems) => {
    if (!token) return;

    try {
      const backendCart = convertFrontendToBackendCart(newCartItems);

      // Sync each item to backend
      for (const [itemId, sizes] of Object.entries(backendCart)) {
        for (const [size, quantity] of Object.entries(sizes)) {
          if (quantity > 0) {
            await axios.post(
              backendUrl + '/api/cart/update',
              { itemId, size, quantity },
              {
                headers: { token: token }
              }
            );
          }
        }
      }
    } catch (error) {
      console.log("Error syncing cart to backend:", error);
      // Don't show error toast - cart is still saved locally
    }
  };

  // Persist token to localStorage whenever it changes
  useEffect(() => {
    if (token) {
      localStorage.setItem('authToken', token);
      // Fetch cart from backend when user logs in
      fetchCartFromBackend();
    } else {
      localStorage.removeItem('authToken');
      // Clear cart when user logs out
      setCartItems({});
      localStorage.removeItem('cartItems');
    }
  }, [token, fetchCartFromBackend]);

  // Load cart from backend on mount if user is logged in
  useEffect(() => {
    if (token) {
      fetchCartFromBackend();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist cartItems to localStorage and sync to backend whenever they change
  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    // Sync to backend if user is logged in (debounce to avoid too many requests)
    if (token && Object.keys(cartItems).length > 0) {
      const timeoutId = setTimeout(() => {
        syncCartToBackend(cartItems);
      }, 500); // Debounce for 500ms
      return () => clearTimeout(timeoutId);
    }
  }, [cartItems, token]);

  // Update cart item quantity (syncs with backend if logged in)
  const updateCartItem = async (itemId, size, quantity) => {
    if (!token) return;

    try {
      await axios.post(
        backendUrl + '/api/cart/update',
        { itemId, size, quantity },
        {
          headers: { token: token }
        }
      );
    } catch (error) {
      console.log("Error updating cart in backend:", error);
      // Cart is still updated locally
    }
  };

  // Add to Cart Function (syncs with backend if logged in)
  const addToCart = async (id, size) => {
    const key = `${id}_${size}`;

    // Update local state immediately
    setCartItems((prev) => {
      const newCart = {
        ...prev,
        [key]: prev[key]
          ? { ...prev[key], quantity: prev[key].quantity + 1 }
          : { id, size, quantity: 1 },
      };
      return newCart;
    });

    // Sync to backend if logged in
    if (token) {
      try {
        await axios.post(
          backendUrl + '/api/cart/add',
          { itemId: id, size },
          {
            headers: { token: token }
          }
        );
      } catch (error) {
        console.log("Error adding to cart in backend:", error);
        // Cart is still updated locally
      }
    }
  };

  // Total Cart Count
  const getCartCount = () => {
    let total = 0;
    Object.values(cartItems).forEach((item) => {
      total += item.quantity;
    });
    return total;
  };

  const getProductsData = async () => {
    try {
      const response = await axios.get(backendUrl + '/api/product/list');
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

    // Cart
    cartItems,
    setCartItems,   // ✅ THIS LINE MUST BE PRESENT
    addToCart,
    updateCartItem,
    getCartCount,
    isCartLoading,
    fetchCartFromBackend,
    backendUrl,
    token,
    setToken,
    // Logout function
    logout: () => {
      setToken('');
      setCartItems({});
      localStorage.removeItem('authToken');
      localStorage.removeItem('cartItems');
    }
  };

  return (
    <ShopContext.Provider value={value}>
      {props.children}
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;
