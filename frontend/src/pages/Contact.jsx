// src/pages/Contact.jsx
import React from "react";
import { assets } from "../assets/frontend_assets/assets";
import { useNavigate } from "react-router-dom";
import Title from "../components/Title";
import NewsletterBox from "../components/NewsletterBox";
import { useTranslation } from "react-i18next";

const Contact = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="px-4 sm:px-8 lg:px-16 py-16 space-y-20">

      {/* ------------------ IMAGE + STORE INFO ------------------ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* LEFT IMAGE */}
        <div>
          <img
            src={assets.contact_img}
            alt={t('contact')}
            className="rounded-2xl shadow-lg object-cover w-full h-full"
          />
        </div>

        {/* RIGHT CONTENT */}
        <div className="space-y-6">
          <Title text1={t('our')} text2={t('store')} />
          <p className="text-gray-700 leading-relaxed">
            29 Old, No 15, New, Purasaivakkam High Rd, next to Saravana Stores, Purasaiwakkam, Chennai, Tamil Nadu 600007
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">{t('tel')}:</span> 044 6790 6790
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">{t('email_label')}:</span> admin@forever.com
          </p>
        </div>
      </div>

      {/* ------------------ CAREERS ------------------ */}
      <div className="space-y-6">
        <Title text1={t('careers')} text2={t('at_forever')} />
        <p className="text-gray-700 leading-relaxed">
          {t('careers_desc')}
        </p>
        <div className="flex flex-wrap gap-4 mt-4">
          <button onClick={() => navigate('/careers')} className="bg-rose-600 text-white px-6 py-3 rounded-xl shadow-md hover:bg-rose-700 transition">
            {t('explore_jobs')}
          </button>
          <button onClick={() => navigate('/about')} className="bg-gray-200 text-gray-800 px-6 py-3 rounded-xl shadow-md hover:bg-gray-300 transition">
            {t('learn_more')}
          </button>
        </div>
      </div>

      {/* ------------------ NEWSLETTER ------------------ */}
      <div>
        <NewsletterBox />
      </div>

    </div>
  );
};

export default Contact;
