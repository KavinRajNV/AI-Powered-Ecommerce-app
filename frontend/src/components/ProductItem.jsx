import React, { useContext } from 'react';
import { ShopContext } from '../context/ShopContext';
import { Link } from 'react-router-dom';

const ProductItem = ({ id, image, name, price }) => {
  const { currency } = useContext(ShopContext);

  return (
    <Link
      to={`/product/${id}`}
      className="group cursor-pointer block"
    >
      <div className="overflow-hidden group">
        {image && image.length > 0 && image[0] ? (
          <img
            className="w-full h-72 object-cover transform transition-transform duration-500 ease-in-out group-hover:scale-110"
            src={image[0]}
            alt={name}
          />
        ) : (
          <div className="w-full h-72 flex items-center justify-center bg-gray-100 text-gray-500">
            <span className="text-center px-4 text-sm font-medium">{name}</span>
          </div>
        )}
      </div>



      {/* Product Details */}
      <div className="pt-3 pb-2 min-h-[80px] flex flex-col">
        {/* Product Name */}
        <p className="text-sm font-medium text-gray-700 mb-1 group-hover:text-rose-600 transition-colors duration-200 line-clamp-2 flex-grow">
          {name}
        </p>

        {/* Price with Currency */}
        <p className="text-base font-bold text-gray-900 mb-2">
          {currency}
          <span className="text-rose-600">{price}</span>
        </p>

        {/* Decorative Underline - Fixed position */}
        <div className="w-0 h-[2px] bg-gradient-to-r from-rose-500 to-pink-400 group-hover:w-full transition-all duration-300"></div>
      </div>
    </Link>
  );
};

export default ProductItem;