import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title'
import ProductItem from './ProductItem'
import { useTranslation } from 'react-i18next'

const TrendingProducts = () => {
    const { getTrendingProducts } = useContext(ShopContext);
    const [trending, setTrending] = useState([]);
    const [loading, setLoading] = useState(true);
    const { t } = useTranslation();

    useEffect(() => {
        const fetchTrending = async () => {
            const data = await getTrendingProducts();
            if (data.success) {
                setTrending(data.products);
            }
            setLoading(false);
        };
        fetchTrending();
    }, []);

    if (!loading && trending.length === 0) return null;

    return (
        <div className='my-10 px-4 sm:px-8 lg:px-16'>
            <div className='text-center py-8'>
                <Title text1={t('TRENDING')} text2={t('NOW')} />
                <p className='w-3/4 mx-auto text-xs sm:text-sm md:text-base text-gray-600 mt-2'>
                    {t('Here are some trending products in our store')}
                </p>
            </div>

            {loading ? (
                <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6 animate-pulse'>
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className='bg-gray-100 rounded-xl h-64'></div>
                    ))}
                </div>
            ) : (
                <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6 animate-fadeIn'>
                    {trending.map((item, index) => (
                        <ProductItem key={index} id={item._id} image={item.images} name={item.name} price={item.price} />
                    ))}
                </div>
            )}
        </div>
    )
}

export default TrendingProducts
