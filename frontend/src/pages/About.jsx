// src/pages/About.jsx
import React from "react";
import { assets } from "../assets/frontend_assets/assets";
import Title from "../components/Title";
import NewsletterBox from "../components/NewsletterBox";
import { useTranslation } from 'react-i18next';

const About = () => {
  const { t } = useTranslation();

  return (
    <div className="px-4 sm:px-8 lg:px-16 py-16 space-y-20">

      {/* ------------------ ABOUT IMAGE + CONTENT ------------------ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* LEFT IMAGE */}
        <div>
          <img
            src={assets.about_img}
            alt={t('about_us')}
            className="rounded-2xl shadow-lg object-cover w-full h-full"
          />
        </div>

        {/* RIGHT CONTENT */}
        <div className="space-y-6">
          <Title text1={t('about')} text2={t('us')} />
          <p className="text-gray-700 leading-relaxed">
            {t('welcome_to')} <span className="font-semibold text-rose-600">Forever</span>! {t('about_desc')}
          </p>

          <div className="text-left">
            <Title text1={t('our')} text2={t('mission')} />
          </div>
          <p className="text-gray-700 leading-relaxed">
            {t('mission_desc')}
          </p>
        </div>
      </div>

      {/* ------------------ WHY CHOOSE US ------------------ */}
      <div className="space-y-10">
        <Title text1={t('why')} text2={t('choose_us')} />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* BOX 1 */}
          <div className="p-6 border rounded-xl shadow-md hover:shadow-[0_8px_20px_rgba(236,72,153,0.3)] transition bg-white text-center space-y-3">
            <img src={assets.quality_icon} alt={t('quality_assurance')} className="w-16 mx-auto" />
            <h4 className="font-semibold text-gray-800">{t('quality_assurance')}</h4>
            <p className="text-gray-600 text-sm">
              {t('quality_assurance_desc')}
            </p>
          </div>

          {/* BOX 2 */}
          <div className="p-6 border rounded-xl shadow-md hover:shadow-[0_8px_20px_rgba(236,72,153,0.3)] transition bg-white text-center space-y-3">
            <img src={assets.support_img} alt={t('excellent_support')} className="w-16 mx-auto" />
            <h4 className="font-semibold text-gray-800">{t('excellent_support')}</h4>
            <p className="text-gray-600 text-sm">
              {t('excellent_support_desc')}
            </p>
          </div>

          {/* BOX 3 */}
          <div className="p-6 border rounded-xl shadow-md hover:shadow-[0_8px_20px_rgba(236,72,153,0.3)] transition bg-white text-center space-y-3">
            <img src={assets.delivery_img} alt={t('fast_delivery')} className="w-20 mx-auto" />
            <h4 className="font-semibold text-gray-800">{t('fast_delivery')}</h4>
            <p className="text-gray-600 text-sm">
              {t('fast_delivery_desc')}
            </p>
          </div>
        </div>

      </div>

      {/* ------------------ NEWSLETTER BOX ------------------ */}
      <div>
        <NewsletterBox />
      </div>

    </div>
  );
};

export default About;
