import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title'
import ProductItem from './ProductItem'
import { useTranslation } from 'react-i18next'
import axios from 'axios'

const StyleBasedProducts = () => {
    const { backendUrl, token } = useContext(ShopContext);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { t, i18n } = useTranslation();

    useEffect(() => {
        const fetchStyleBased = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                // Get the latest profile
                const profileRes = await axios.post(backendUrl + '/api/profile/list', { userId: 'me' }, { headers: { token } });
                if (profileRes.data.success && profileRes.data.profiles.length > 0) {
                    const latestProfile = profileRes.data.profiles[0];

                    // Get recommendations for this profile
                    const recRes = await axios.post(backendUrl + '/api/recommendation/personalized', latestProfile, {
                        headers: {
                            token,
                            'Accept-Language': i18n.language
                        }
                    });

                    if (recRes.data.success) {
                        setProducts(recRes.data.data.suggestedProducts || []);
                    }
                }
            } catch (error) {
                console.error("Style fetch error:", error);
            }
            setLoading(false);
        };
        fetchStyleBased();
    }, [token, i18n.language]);

    if (!token || (!loading && products.length === 0)) return null;

    return (
        <div className='my-10 px-4 sm:px-8 lg:px-16 animate-fadeIn'>
            <div className='text-center py-8'>
                <Title text1={t('PICKS')} text2={t('FOR YOU')} />
                <p className='w-3/4 mx-auto text-xs sm:text-sm md:text-base text-gray-500 mt-2 font-medium italic'>
                    ✨ {t('Specially curated pieces based on your unique AI style profile.')}
                </p>
            </div>

            {loading ? (
                <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 animate-pulse'>
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className='bg-gray-50 rounded-2xl h-72'></div>
                    ))}
                </div>
            ) : (
                <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6'>
                    {products.map((item, index) => (
                        <ProductItem key={index} id={item._id} image={item.images} name={item.name} price={item.price} />
                    ))}
                </div>
            )}
        </div>
    )
}

export default StyleBasedProducts
