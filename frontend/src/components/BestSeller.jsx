import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import ProductItem from './ProductItem';
import { useTranslation } from 'react-i18next';

const BestSeller = () => {
  const { getFilteredProducts } = useContext(ShopContext);
  const [bestSeller, setBestSeller] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchBestSellers = async () => {
      const data = await getFilteredProducts({ bestseller: 'true', limit: 5 });
      if (data.success) {
        setBestSeller(data.products);
      }
      setLoading(false);
    };
    fetchBestSellers();
  }, []);

  return (
    <div className="my-10 px-4 sm:px-8 lg:px-16">

      {/* Header Section */}
      <div className="text-center py-8">
        <Title text1={t('best')} text2={t('sellers')} />

        <p className="w-3/4 mx-auto text-xs sm:text-sm md:text-base text-gray-600 mt-2">
          {t('best_sellers_desc')}
        </p>
      </div>

      {loading ? (
        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6 animate-pulse'>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className='bg-gray-100 rounded-xl h-64'></div>
          ))}
        </div>
      ) : bestSeller.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
          {bestSeller.map((item, index) => (
            <ProductItem
              key={index}
              id={item._id}
              image={item.images}
              name={item.name}
              price={item.price}
              sizes={item.sizes}
              description={item.description}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default BestSeller;
