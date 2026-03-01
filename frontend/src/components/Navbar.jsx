import React, { useState, useContext, useEffect } from 'react';
import { assets } from '../assets/frontend_assets/assets';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import { CartContext } from '../context/CartContext';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';

const Navbar = () => {
  const [visible, setVisible] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLoginHint, setShowLoginHint] = useState(false);
  const { setShowSearch, token, logout } = useContext(ShopContext);
  const { cartCount } = useContext(CartContext);
  const { language, changeLanguage } = useLanguage();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const handleLanguageChange = (e) => {
    changeLanguage(e.target.value);
  };

  // ... (Login Hint Logic remains similar) ...

  const dropdownRef = React.useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setShowProfileMenu(false);
    toast.success("Logged out successfully!", { position: "top-center", autoClose: 1200 });
    navigate("/");
  }

  const toggleProfileMenu = (e) => {
    e.stopPropagation();
    if (token) {
      setShowProfileMenu(!showProfileMenu);
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="flex items-center justify-between py-5 px-4 sm:px-8 lg:px-16 font-medium bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-[100] transition-all">
      {/* Logo */}
      <Link to="/" className='hover:opacity-80 transition-opacity'>
        <img src={assets.logo} className="w-32 sm:w-36" alt="Logo" />
      </Link>

      {/* Desktop Nav */}
      <ul className="hidden md:flex gap-8 text-sm text-gray-700 font-semibold">
        <NavLink to="/" className="flex flex-col items-center gap-1 group">
          <p className='group-hover:text-rose-600 transition-colors'>{t('home')}</p>
          <hr className="w-2/4 border-none h-[2px] bg-rose-600 hidden" />
        </NavLink>
        <NavLink to="/collection" className="flex flex-col items-center gap-1 group">
          <p className='group-hover:text-rose-600 transition-colors'>{t('collection')}</p>
          <hr className="w-2/4 border-none h-[2px] bg-rose-600 hidden" />
        </NavLink>
        <NavLink to="/about" className="flex flex-col items-center gap-1 group">
          <p className='group-hover:text-rose-600 transition-colors'>{t('about')}</p>
          <hr className="w-2/4 border-none h-[2px] bg-rose-600 hidden" />
        </NavLink>
        <NavLink to="/contact" className="flex flex-col items-center gap-1 group">
          <p className='group-hover:text-rose-600 transition-colors'>{t('contact')}</p>
          <hr className="w-2/4 border-none h-[2px] bg-rose-600 hidden" />
        </NavLink>
      </ul>

      {/* Icons */}
      <div className="flex items-center gap-3 sm:gap-6">

        {/* AI Styling Button */}
        <Link
          to="/personalization"
          className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-rose-500 to-indigo-600 text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.15em] hover:scale-105 active:scale-95 transition-all shadow-lg shadow-rose-200"
        >
          <span className="animate-pulse">✨</span> {t('match_my_style') || 'Match My Style'}
        </Link>

        {/* Language Switcher */}
        <div className='relative'>
          <select
            onChange={handleLanguageChange}
            value={language}
            className="text-[10px] font-black border-none ring-1 ring-gray-100 rounded-full bg-gray-50/50 outline-none cursor-pointer px-3 py-1.5 hover:ring-rose-200 transition-all appearance-none pr-8"
          >
            <option value="en">EN</option>
            <option value="ta">TA</option>
            <option value="hi">HI</option>
            <option value="de">DE</option>
            <option value="ja">JA</option>
          </select>
          <div className='absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[8px] opacity-40'>▼</div>
        </div>

        {/* Search Icon */}
        <div className='p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer' onClick={() => { setShowSearch(true); navigate('/collection'); }}>
          <img src={assets.search_icon} className="w-4" alt="Search" />
        </div>

        {/* Profile */}
        <div className='relative' ref={dropdownRef}>
          <div
            onClick={toggleProfileMenu}
            className={`p-2 rounded-full transition-all cursor-pointer ${showProfileMenu ? 'bg-black text-white' : 'hover:bg-gray-100'}`}
          >
            <img src={assets.profile_icon} className={`w-4 ${showProfileMenu ? 'invert' : ''}`} alt="Profile" />
          </div>

          {token ? (
            <>
              {showProfileMenu && (
                <div className="absolute right-0 pt-4 z-50 animate-fadeInUp">
                  <div className="flex flex-col gap-2 w-48 p-4 glass rounded-3xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.15)] border border-white/50">
                    <div className='pb-2 px-1 border-b border-gray-100 mb-1'>
                      <p className='text-[10px] font-black uppercase tracking-widest text-gray-400'>Account</p>
                    </div>
                    <p onClick={() => { setShowProfileMenu(false); navigate('/profile') }} className="cursor-pointer hover:bg-rose-50 hover:text-rose-600 px-3 py-2 rounded-xl transition-all text-sm font-medium">{t('my_profile') || 'My Profile'}</p>
                    <p onClick={() => { setShowProfileMenu(false); navigate('/orders') }} className="cursor-pointer hover:bg-rose-50 hover:text-rose-600 px-3 py-2 rounded-xl transition-all text-sm font-medium">{t('orders')}</p>
                    <hr className="border-gray-100 my-1" />
                    <button onClick={handleLogout} className="text-left w-full hover:bg-rose-600 hover:text-white px-3 py-2 rounded-xl transition-all text-sm font-bold flex items-center gap-2 group">
                      <span>{t('logout')}</span>
                      <span className='group-hover:translate-x-1 transition-transform'>→</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="relative">
              <div
                className={`absolute top-10 right-0 w-max bg-rose-600 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-xl
                             transition-all duration-500 transform origin-top-right z-50
                             ${showLoginHint ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}
              >
                {t('login_hint')}
                <div className="absolute -top-1 right-4 w-2 h-2 bg-rose-600 rotate-45"></div>
              </div>
            </div>
          )}
        </div>

        {/* Cart */}
        <Link to="/cart" className="relative">
          <img src={assets.cart_icon} className="w-5 min-w-5" alt="Cart" />
          <p className="absolute right-[-5px] bottom-[-5px] w-4 text-center leading-4 bg-black text-white aspect-square rounded-full text-[8px]">
            {cartCount}
          </p>
        </Link>

        {/* Mobile Menu Icon */}
        <img
          onClick={() => setVisible(true)}
          src={assets.menu_icon}
          className="w-5 cursor-pointer md:hidden"
          alt="Menu"
        />
      </div>

      {/* Mobile Sidebar */}
      <div className={`absolute top-0 right-0 bottom-0 overflow-hidden bg-white transition-all ${visible ? 'w-full' : 'w-0'} z-50 h-screen`}>
        <div className="flex flex-col text-gray-600 h-full">
          <div onClick={() => setVisible(false)} className="flex items-center gap-4 p-3 cursor-pointer border-b">
            <img className="h-4 rotate-180" src={assets.dropdown_icon} alt="Back" />
            <p>{t('back')}</p>
          </div>
          <NavLink onClick={() => setVisible(false)} className="py-2 pl-6 border-b hover:bg-gray-50" to="/">{t('home')}</NavLink>
          <NavLink onClick={() => setVisible(false)} className="py-2 pl-6 border-b hover:bg-gray-50" to="/collection">{t('collection')}</NavLink>
          <NavLink onClick={() => setVisible(false)} className="py-2 pl-6 border-b hover:bg-gray-50" to="/about">{t('about')}</NavLink>
          <NavLink onClick={() => setVisible(false)} className="py-2 pl-6 border-b hover:bg-gray-50" to="/contact">{t('contact')}</NavLink>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
