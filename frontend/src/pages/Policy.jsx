import React from 'react';
import Title from '../components/Title';
import { useTranslation } from 'react-i18next';

const Policy = () => {
    const { t } = useTranslation();

    return (
        <div className="px-4 sm:px-8 lg:px-16 py-16 space-y-12 animate-fadeIn">
            <div className="text-center">
                <Title text1={t('privacy')} text2={t('policy')} />
            </div>

            <div className="max-w-4xl mx-auto space-y-8 text-gray-700 leading-relaxed">
                <section>
                    <h2 className="text-xl font-bold text-gray-800 mb-4">{t('data_collection_title')}</h2>
                    <p>{t('data_collection_desc')}</p>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-gray-800 mb-4">{t('ai_data_usage_title')}</h2>
                    <p>{t('ai_data_usage_desc')}</p>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-gray-800 mb-4">{t('security_title')}</h2>
                    <p>{t('security_desc')}</p>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-gray-800 mb-4">{t('your_rights_title')}</h2>
                    <p>{t('your_rights_desc')}</p>
                </section>
            </div>
        </div>
    );
};

export default Policy;
