import React from 'react';
import { assets } from '../assets/frontend_assets/assets';
import { useTranslation } from 'react-i18next';

const Hero = () => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col sm:flex-row border border-gray-300 bg-gradient-to-br from-rose-50 via-white to-pink-50">
      {/* Hero Left Side */}
      <div className="w-full sm:w-1/2 flex items-center justify-center py-10 sm:py-0">
        <div className="text-gray-700 px-8 sm:px-16">
          {/* Best Sellers Badge */}
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-[2px] bg-gray-800"></div>
            <p className="font-medium text-sm uppercase tracking-wider text-gray-600">
              {t('best_sellers')}
            </p>
          </div>

          {/* Latest Arrivals Heading */}
          <h1 className="prata-regular text-4xl sm:text-5xl lg:text-6xl leading-tight text-gray-900 mb-4">
            {t('latest_arrivals')}
          </h1>

          {/* Shop Now CTA */}
          <div className="flex items-center gap-2 mt-6 group cursor-pointer">
            <p className="font-semibold text-sm uppercase tracking-wide text-gray-800 group-hover:text-rose-600 transition-colors duration-300">
              {t('shop_now')}
            </p>
            <div className="w-10 h-[2px] bg-gray-800 group-hover:w-14 group-hover:bg-rose-600 transition-all duration-300"></div>
          </div>
        </div>
      </div>

      {/* Hero Right Side */}
      <div className="w-full sm:w-1/2 relative overflow-hidden">
        <img
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 ease-in-out"
          src={assets.hero_img}
          alt={t('latest_fashion_collection')}
        />

        {/* Decorative Elements */}
        <div className="absolute top-8 right-8 w-20 h-20 bg-rose-500 rounded-full opacity-20 blur-3xl animate-pulse"></div>
        <div className="absolute bottom-12 left-8 w-32 h-32 bg-pink-400 rounded-full opacity-15 blur-3xl animate-pulse delay-1000"></div>
      </div>
    </div>
  );
};

export default Hero;