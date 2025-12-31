// src/pages/Login.jsx
import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { assets } from "../assets/frontend_assets/assets";
import { toast } from "react-toastify";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";

const Login = () => {
  const navigate = useNavigate();
  const { setToken, backendUrl } = useContext(ShopContext);
  const [isLogin, setIsLogin] = useState(true); // Toggle login/signup
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Simple validation
    if (!formData.email || !formData.password || (!isLogin && !formData.name)) {
      toast.error("Please fill all fields!", { position: "top-center", autoClose: 1500 });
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
          toast.success("Logged in successfully!", { position: "top-center", autoClose: 1200 });
          navigate("/"); // Redirect to home
        } else {
          toast.error(response.data.message || "Login failed!", { position: "top-center", autoClose: 1500 });
        }
      } else {
        // Register API call
        const response = await axios.post(backendUrl + '/api/user/register', {
          name: formData.name,
          email: formData.email,
          password: formData.password
        });

        if (response.data.success) {
          setToken(response.data.token);
          toast.success("Account created successfully!", { position: "top-center", autoClose: 1200 });
          navigate("/"); // Redirect to home
        } else {
          toast.error(response.data.message || "Registration failed!", { position: "top-center", autoClose: 1500 });
        }
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error(error.response?.data?.message || "Something went wrong!", { position: "top-center", autoClose: 1500 });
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
          {isLogin ? "Welcome Back!" : "Create Account"}
        </h2>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Name only for signup */}
          {!isLogin && (
            <div>
              <label className="block text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your name"
                className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600 transition"
              />
            </div>
          )}

          <div>
            <label className="block text-gray-700 mb-1">Email</label>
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
            <label className="block text-gray-700 mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-600 transition"
            />
          </div>

          {isLogin && (
            <p
              className="text-sm text-rose-600 cursor-pointer text-right hover:underline"
              onClick={() => toast.info("Forgot password functionality coming soon!", { autoClose: 1200 })}
            >
              Forgot password?
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-rose-600 text-white rounded-xl font-medium hover:bg-rose-700 transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Please wait..." : (isLogin ? "Login" : "Sign Up")}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-4">
          {isLogin ? "Don't have an account?" : "Already a user?"}{" "}
          <span
            onClick={() => setIsLogin(!isLogin)}
            className="text-rose-600 font-semibold cursor-pointer hover:underline"
          >
            {isLogin ? "Create Account" : "Login"}
          </span>
        </p>

        {/* Optional decorative image */}
       
      </div>
    </div>
  );
};

export default Login;
