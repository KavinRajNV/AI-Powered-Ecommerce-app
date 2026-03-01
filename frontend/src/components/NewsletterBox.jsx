import React, { useState, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import axios from 'axios';
import { toast } from 'react-toastify';

const NewsletterBox = () => {
  const { t } = useTranslation();
  const { backendUrl } = useContext(ShopContext);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${backendUrl}/api/newsletter/subscribe`, { email });
      if (response.data.success) {
        toast.success(response.data.message);
        setEmail('');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to subscribe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="my-16 px-4 sm:px-8 lg:px-16">

      <div className="bg-gray-50 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-8 sm:p-12 text-center">

        <div className="mb-6">
          <Title text1={t('SUBSCRIBE') || 'SUBSCRIBE'} text2={t('NOW') || 'NOW'} />
        </div>

        {/* Description */}
        <p className="text-gray-600 text-sm sm:text-base w-3/4 mx-auto mb-6">
          {t('Get the latest updates on new arrivals, special offers, and exclusive discounts delivered straight to your inbox.')}
        </p>

        {/* FORM */}
        <form onSubmit={onSubmitHandler} className="flex flex-col sm:flex-row items-center justify-center gap-4">

          {/* INPUT */}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('enter_email')}
            className="w-full sm:w-80 px-4 py-3 rounded-xl border border-gray-300 focus:outline-none 
                       focus:border-rose-600 transition-all text-gray-700 shadow-sm"
          />

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-rose-600 text-white font-medium 
                       hover:bg-rose-700 transition-all shadow-sm hover:shadow 
                       w-full sm:w-auto disabled:opacity-50"
          >
            {loading ? '...' : t('subscribe')}
          </button>

        </form>

      </div>

    </div>
  );
};

export default NewsletterBox;
