import React from "react";
import { assets } from "../assets/frontend_assets/assets";
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();

  return (
    <div className="mt-20 bg-gray-50 pt-12 pb-6 border-t border-gray-200">
      <div className="px-4 sm:px-8 lg:px-16">

        {/* Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">

          {/* LOGO + ABOUT */}
          <div>
            <img
              src={assets.logo}
              alt="Forever Logo"
              className="w-28 mb-4"
            />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              Forever
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              {t('about_desc')}
            </p>
          </div>

          {/* COMPANY LINKS */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-3 relative inline-block">
              {t('company')}
              <span className="absolute left-0 -bottom-1 w-10 h-[2px] bg-rose-600 rounded"></span>
            </h3>

            <ul className="text-gray-600 text-sm space-y-2 mt-4">
              <li><NavLink to="/" className="hover:text-rose-600 transition cursor-pointer">{t('home')}</NavLink></li>
              <li><NavLink to="/about" className="hover:text-rose-600 transition cursor-pointer">{t('about_us')}</NavLink></li>
              <li><NavLink to="/delivery" className="hover:text-rose-600 transition cursor-pointer">{t('delivery')}</NavLink></li>
              <li><NavLink to="/policy" className="hover:text-rose-600 transition cursor-pointer">{t('privacy_policy')}</NavLink></li>
            </ul>
          </div>

          {/* GET IN TOUCH */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-3 relative inline-block">
              {t('get_in_touch')}
              <span className="absolute left-0 -bottom-1 w-12 h-[2px] bg-rose-600 rounded"></span>
            </h3>

            <div className="mt-4 space-y-3 text-gray-600 text-sm">

              {/* PHONE */}
              <div className="flex items-center gap-3">
                <img
                  src={assets.phone_img}
                  alt="phone"
                  className="w-4 opacity-80"   // Reduced size
                />
                <span className="text-gray-700 font-medium">044 6790 6790</span>
              </div>

              {/* EMAIL */}
              <div className="flex items-center gap-3">
                <img
                  src={assets.mail_img}
                  alt="email"
                  className="w-5 opacity-90"  // Slightly increased size
                />
                <span className="text-gray-700 font-medium">contact@forever.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-[1px] bg-gray-200 my-8"></div>

        {/* COPYRIGHT */}
        <p className="text-center text-gray-600 text-sm">
          © 2026 <span className="text-rose-600 font-medium">Forever.com</span> — All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default Footer;
