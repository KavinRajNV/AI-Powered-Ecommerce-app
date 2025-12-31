import React, { useState, useContext } from 'react';
import { assets } from '../assets/frontend_assets/assets';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import { toast } from 'react-toastify';

const Navbar = () => {
  const [visible, setVisible] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const { setShowSearch, getCartCount, token, logout } = useContext(ShopContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setShowProfileMenu(false);
    toast.success("Logged out successfully!", { position: "top-center", autoClose: 1200 });
    navigate("/");
  };

  return (
    <div className="flex items-center justify-between py-5 px-4 sm:px-8 lg:px-16 font-medium bg-white shadow-sm">

      {/* Logo */}
      <Link to="/">
        <img src={assets.logo} className="w-32 sm:w-36" alt="Logo" />
      </Link>

      {/* Desktop Nav */}
      <ul className="hidden sm:flex gap-8 text-sm text-gray-700">
        <NavLink to="/">HOME</NavLink>
        <NavLink to="/collection">COLLECTION</NavLink>
        <NavLink to="/about">ABOUT</NavLink>
        <NavLink to="/contact">CONTACT</NavLink>
      </ul>

      {/* Icons */}
      <div className="flex items-center gap-6">

        {/* Search Icon */}
        <img
          onClick={() => navigate("/collection", { state: { openSearch: true } })}
          src={assets.search_icon}
          className="w-5 cursor-pointer hover:opacity-70 transition-opacity"
          alt="Search"
        />

        {/* Profile */}
        {token ? (
          <div
            className="relative"
            onMouseEnter={() => setShowProfileMenu(true)}
            onMouseLeave={() => setShowProfileMenu(false)}
          >
            <img src={assets.profile_icon} className="w-5 cursor-pointer" alt="Profile" />
            {showProfileMenu && (
              <div className="absolute right-0 pt-4 z-50">
                <div className="flex flex-col gap-2 w-36 py-3 px-5 bg-white text-gray-700 rounded shadow-lg border">
                  <p className="cursor-pointer hover:text-rose-600">My Profile</p>
                  <Link to="/orders" className="block hover:text-rose-600">Orders</Link>
                  <p 
                    onClick={handleLogout}
                    className="cursor-pointer hover:text-rose-600"
                  >
                    Logout
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login">
            <img src={assets.profile_icon} className="w-5 cursor-pointer" alt="Profile" />
          </Link>
        )}

        {/* Cart */}
        <Link to="/cart" className="relative">
          <img src={assets.cart_icon} className="w-5 cursor-pointer" alt="Cart" />
          <span className="absolute -right-2 -bottom-2 w-5 h-5 flex items-center justify-center bg-rose-600 text-white text-xs rounded-full">
            {getCartCount()}
          </span>
        </Link>

        {/* Mobile Menu */}
        <img
          onClick={() => setVisible(true)}
          src={assets.menu_icon}
          className="w-5 cursor-pointer sm:hidden"
        />
      </div>

      {/* Mobile Sidebar */}
      <div
        className={`absolute top-0 right-0 bottom-0 bg-white transition-all ${
          visible ? "w-full" : "w-0"
        } z-50`}
      >
        <div className="flex flex-col text-gray-700">

          <div onClick={() => setVisible(false)} className="flex gap-4 p-4 cursor-pointer">
            <img className="h-4 rotate-180" src={assets.dropdown_icon} />
            <p>Back</p>
          </div>

          <NavLink onClick={() => setVisible(false)} to="/">HOME</NavLink>
          <NavLink onClick={() => setVisible(false)} to="/collection">COLLECTION</NavLink>
          <NavLink onClick={() => setVisible(false)} to="/about">ABOUT</NavLink>
          <NavLink onClick={() => setVisible(false)} to="/contact">CONTACT</NavLink>

        </div>
      </div>
    </div>
  );
};

export default Navbar;
