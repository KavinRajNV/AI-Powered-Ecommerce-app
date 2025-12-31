import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import ProductItem from './ProductItem';


const LatestCollection = () => {
  const { products } = useContext(ShopContext);
  const [latestProducts, setLatestProducts] = useState([]);

  useEffect(() => {
    setLatestProducts(products.slice(0, 10));
  }, [products]);

  // Debug: Check what image data looks like
  useEffect(() => {
    if (latestProducts.length > 0) {
      console.log('First product:', latestProducts[0]);
      console.log('First product image:', latestProducts[0]?.images);
      console.log('First image in array:', latestProducts[0]?.image?.[0]);
    }
  }, [latestProducts]);

  return (
    <div className="my-10 px-4 sm:px-8 lg:px-16">
      {/* Header Section */}
      <div className="text-center py-8">
        <Title text1="LATEST" text2="COLLECTIONS" />
        
        <p className="w-3/4 mx-auto text-xs sm:text-sm md:text-base text-gray-600 mt-2">
          Discover the newest arrivals crafted with trend-setting designs and premium quality just for you.
        </p>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
        {latestProducts.map((item, index) => (
          <ProductItem
            key={index}
            id={item._id}
            image={item.images}
            name={item.name}
            price={item.price}
          />
        ))}
      </div>
    </div>
  );
};

export default LatestCollection;