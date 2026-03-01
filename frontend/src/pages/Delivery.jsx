import React from 'react';
import Title from '../components/Title';
import { useTranslation } from 'react-i18next';
import { assets } from '../assets/frontend_assets/assets';

const Delivery = () => {
    const { t } = useTranslation();

    return (
        <div className="px-4 sm:px-8 lg:px-16 py-16 space-y-12 animate-fadeIn">
            <div className="text-center">
                <Title text1={t('delivery')} text2={t('information')} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="p-8 border rounded-2xl shadow-sm text-center space-y-4 hover:shadow-md transition">
                    <img src={assets.quality_icon} className="w-16 mx-auto" alt="" />
                    <h3 className="font-bold text-gray-800">{t('standard_shipping')}</h3>
                    <p className="text-sm text-gray-600">{t('standard_shipping_desc')}</p>
                    <p className="text-xs text-gray-400">{t('standard_shipping_rate')}</p>
                </div>

                <div className="p-8 border rounded-2xl shadow-sm text-center space-y-4 hover:shadow-md transition bg-rose-50 border-rose-100">
                    <img src={assets.exchange_icon} className="w-16 mx-auto" alt="" />
                    <h3 className="font-bold text-gray-800">{t('express_delivery')}</h3>
                    <p className="text-sm text-gray-600">{t('express_delivery_desc')}</p>
                    <p className="text-xs text-gray-400">{t('express_delivery_note')}</p>
                </div>

                <div className="p-8 border rounded-2xl shadow-sm text-center space-y-4 hover:shadow-md transition">
                    <img src={assets.support_img} className="w-16 mx-auto" alt="" />
                    <h3 className="font-bold text-gray-800">{t('global_shipping')}</h3>
                    <p className="text-sm text-gray-600">{t('global_shipping_desc')}</p>
                    <p className="text-xs text-gray-400">{t('global_shipping_note')}</p>
                </div>
            </div>

            <div className="max-w-4xl mx-auto space-y-6 text-gray-700 leading-relaxed pt-8">
                <h2 className="text-xl font-bold text-gray-800">{t('general_policies_title')}</h2>
                <ul className="list-disc pl-5 space-y-3">
                    <li>{t('policy_1')}</li>
                    <li>{t('policy_2')}</li>
                    <li>{t('policy_3')}</li>
                    <li>{t('policy_4')}</li>
                </ul>
            </div>
        </div>
    );
};

export default Delivery;
