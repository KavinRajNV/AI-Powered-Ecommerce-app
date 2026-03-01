import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title'
import ProductItem from './ProductItem'
import { useTranslation } from 'react-i18next'

const RecommendedProducts = () => {
    const { getRecommendedProducts, token } = useContext(ShopContext);
    const [recommended, setRecommended] = useState([]);
    const [loading, setLoading] = useState(true);
    const { t } = useTranslation();

    useEffect(() => {
        const fetchRecommended = async () => {
            // If token exists, we could pass it to backend to get personalized recommendations
            const data = await getRecommendedProducts();
            if (data.success) {
                setRecommended(data.products);
            }
            setLoading(false);
        };
        fetchRecommended();
    }, [token]);

    if (!loading && recommended.length === 0) return null;

    return (
        <div className='my-10 px-4 sm:px-8 lg:px-16'>
            <div className='text-center py-8'>
                <Title text1={t('RECOMMENDED')} text2={t('FOR YOU')} />
                <p className='w-3/4 mx-auto text-xs sm:text-sm md:text-base text-gray-600 mt-2'>
                    {t('Here is your personalized recommendations')}
                </p>
            </div>

            {loading ? (
                <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6 animate-pulse'>
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className='bg-white rounded-xl h-64 shadow-sm'></div>
                    ))}
                </div>
            ) : (
                <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6 animate-fadeIn'>
                    {recommended.map((item, index) => (
                        <ProductItem key={index} id={item._id} image={item.images} name={item.name} price={item.price} />
                    ))}
                </div>
            )}
        </div>
    )
}

export default RecommendedProducts
