import React from 'react';
import { assets } from '../assets/frontend_assets/assets';
import { useTranslation } from 'react-i18next';

const OurPolicy = () => {
  const { t } = useTranslation();

  return (
    <div className="my-14 px-4 sm:px-8 lg:px-16">

      {/* Grid Container */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

        {/* Policy Card 1 */}
        <div className="
          flex flex-col items-center text-center p-6 rounded-2xl 
          shadow-sm hover:shadow-md transition-all bg-gray-50 
          hover:border-rose-300 border border-transparent
          hover:bg-rose-50/30
        ">
          <img
            src={assets.exchange_icon}
            alt={t('easy_exchange')}
            className="w-14 mb-4"
          />
          <h3 className="text-lg font-semibold text-gray-700">{t('easy_exchange')}</h3>
          <p className="text-gray-600 text-sm mt-2">
            {t('easy_exchange_desc')}
          </p>

          {/* Pink underline */}
          <div className="w-0 h-[2px] mt-4 bg-rose-600 transition-all duration-300 group-hover:w-full"></div>
        </div>

        {/* Policy Card 2 */}
        <div className="
          flex flex-col items-center text-center p-6 rounded-2xl 
          shadow-sm hover:shadow-md transition-all bg-gray-50 
          hover:border-rose-300 border border-transparent
          hover:bg-rose-50/30
        ">
          <img
            src={assets.quality_icon}
            alt={t('premium_quality')}
            className="w-14 mb-4"
          />
          <h3 className="text-lg font-semibold text-gray-700">{t('return_policy')}</h3>
          <p className="text-gray-600 text-sm mt-2">
            {t('return_desc')}
          </p>

          {/* Pink underline */}
          <div className="w-0 h-[2px] mt-4 bg-rose-600 transition-all duration-300 group-hover:w-full"></div>
        </div>

        {/* Policy Card 3 */}
        <div className="
          flex flex-col items-center text-center p-6 rounded-2xl 
          shadow-sm hover:shadow-md transition-all bg-gray-50 
          hover:border-rose-300 border border-transparent
          hover:bg-rose-50/30
        ">
          <img
            src={assets.support_img}
            alt={t('support')}
            className="w-14 mb-4"
          />
          <h3 className="text-lg font-semibold text-gray-700">{t('support')}</h3>
          <p className="text-gray-600 text-sm mt-2">
            {t('support_desc')}
          </p>

          {/* Pink underline */}
          <div className="w-0 h-[2px] mt-4 bg-rose-600 transition-all duration-300 group-hover:w-full"></div>
        </div>

      </div>

    </div>
  );
};

export default OurPolicy;
