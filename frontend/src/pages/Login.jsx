// src/pages/Login.jsx
import React, { useState, useContext, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { assets } from "../assets/frontend_assets/assets";
import { toast } from "react-toastify";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { useTranslation } from "react-i18next";

const Login = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { setToken, backendUrl } = useContext(ShopContext);
  const [isLogin, setIsLogin] = useState(true); // Toggle login/signup
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  // Save the page user came from (for redirect after login)
  useEffect(() => {
    const from = location.state?.from?.pathname || localStorage.getItem('redirectAfterLogin');
    if (from && from !== '/login') {
      localStorage.setItem('redirectAfterLogin', from);
    }
  }, [location]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Simple validation
    if (!formData.email || !formData.password || (!isLogin && !formData.name)) {
      toast.error(t('fill_all_fields'), { position: "top-center", autoClose: 1500 });
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        // Login API call
        const response = await axios.post(backendUrl + '/api/user/login', {
          email: formData.email,
          password: formData.password
        });

        if (response.data.success) {
          setToken(response.data.token);

          // Merge Guest Cart if exists
          const localCart = JSON.parse(localStorage.getItem('cartItems') || '{}');
          if (Object.keys(localCart).length > 0) {
            const backendCart = {};
            // Convert local format to backend format
            Object.values(localCart).forEach(item => {
              if (!backendCart[item.id]) backendCart[item.id] = {};
              backendCart[item.id][item.size] = item.quantity;
            });

            try {
              await axios.post(
                backendUrl + '/api/cart/merge',
                { guestCart: backendCart },
                { headers: { token: response.data.token } }
              );
              // Clear local cart after merge
              localStorage.removeItem('cartItems');
            } catch (err) {
              console.error("Cart merge error", err);
            }
          }

          toast.success(t('logged_in_success'), { position: "top-center", autoClose: 1200 });
          
          // Redirect to saved URL or home
          const redirectUrl = localStorage.getItem('redirectAfterLogin');
          localStorage.removeItem('redirectAfterLogin');
          navigate(redirectUrl || "/");
        } else {
          toast.error(response.data.message || t('login_failed'), { position: "top-center", autoClose: 1500 });
        }
      } else {
        // Register API call
        const response = await axios.post(backendUrl + '/api/user/register', {
          name: formData.name,
          email: formData.email,
          password: formData.password
        });

        if (response.data.success) {
          // Store token first
          const newToken = response.data.token;
          setToken(newToken);

          // Merge Guest Cart Logic (Duplicate for Register as well)
          const localCart = JSON.parse(localStorage.getItem('cartItems') || '{}');
          if (Object.keys(localCart).length > 0) {
            const backendCart = {};
            Object.values(localCart).forEach(item => {
              if (!backendCart[item.id]) backendCart[item.id] = {};
              backendCart[item.id][item.size] = item.quantity;
            });

            try {
              await axios.post(
                backendUrl + '/api/cart/merge',
                { guestCart: backendCart },
                { headers: { token: newToken } }
              );
              localStorage.removeItem('cartItems');
            } catch (err) {
              console.error("Cart merge error", err);
            }
          }

          // Clear personalization guest data
          localStorage.removeItem('guestPersonalizationId');

          toast.success(t('account_created_success'), { position: "top-center", autoClose: 1200 });
          
          // Redirect to saved URL or home with a small delay to ensure state updates
          setTimeout(() => {
            const redirectUrl = localStorage.getItem('redirectAfterLogin');
            localStorage.removeItem('redirectAfterLogin');
            navigate(redirectUrl || "/");
          }, 100);
        } else {
          toast.error(response.data.message || t('registration_failed'), { position: "top-center", autoClose: 1500 });
        }
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error(error.response?.data?.message || t('something_wrong'), { position: "top-center", autoClose: 1500 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-rose-50 to-rose-100 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 relative overflow-hidden transition-all duration-700 ease-in-out">

        {/* Top Decorative */}
        <div className="absolute top-0 -left-20 w-40 h-40 bg-rose-200 rounded-full opacity-50 blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 -right-20 w-40 h-40 bg-rose-300 rounded-full opacity-50 blur-3xl animate-pulse"></div>

        <h2 className="text-3xl font-bold text-gray-800 text-center mb-6">
          {isLogin ? (t('welcome_to') + " " + t('back')) : t('create_account')}
        </h2>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Name only for signup */}
          {!isLogin && (
            <div>
              <label className="block text-gray-700 mb-1">{t('name_placeholder')}</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder={t('name_placeholder')}
                className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600 transition"
              />
            </div>
          )}

          <div>
            <label className="block text-gray-700 mb-1">{t('email_label')}</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600 transition"
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-1">{t('password_placeholder')}</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={t('password_placeholder')}
              className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600 transition"
            />
          </div>

          {isLogin && (
            <p
              className="text-sm text-rose-600 cursor-pointer text-right hover:underline"
              onClick={() => toast.info(t('forgot_password_msg'), { autoClose: 1200 })}
            >
              {t('forgot_password')}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-rose-600 text-white rounded-xl font-medium hover:bg-rose-700 transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t('please_wait') : (isLogin ? t('login_title') : t('sign_up'))}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-4">
          {isLogin ? t('dont_have_account') : t('already_user')}{" "}
          <span
            onClick={() => setIsLogin(!isLogin)}
            className="text-rose-600 font-semibold cursor-pointer hover:underline"
          >
            {isLogin ? t('create_account') : t('login_title')}
          </span>
        </p>

        {/* Optional decorative image */}

      </div>
    </div>
  );
};

export default Login;
