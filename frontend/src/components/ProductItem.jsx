import React, { useContext, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const ProductItem = ({ id, image, name, price, sizes, description }) => {
  const { currency, backendUrl } = useContext(ShopContext);
  const { i18n } = useTranslation();
  const [isExplaining, setIsExplaining] = useState(false);

  const handleAskAI = (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Build language-specific query
    const langQueries = {
      ta: `தயவுசெய்து இந்த பொருளைப் பற்றி விளக்குங்கள்: ${name}. விலை: ${currency}${price}.`,
      te: `దయచేసి ఈ ఉత్పత్తి గురించి వివరించండి: ${name}. ధర: ${currency}${price}.`,
      hi: `कृपया इस उत्पाद के बारे में समझाइए: ${name}. कीमत: ${currency}${price}.`,
      en: `Please explain this product to me: ${name}. Price: ${currency}${price}. Description: ${description}`
    };

    const query = langQueries[i18n.language] || langQueries.en;
    const productData = {
      id,
      name,
      price,
      description,
      images: image,
      sizes,
    };

    // Dispatch custom event to open chatbot with product context
    const event = new CustomEvent('ai-product-query', {
      detail: { query, product: productData }
    });
    window.dispatchEvent(event);
  };

  return (
    <div className="group border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all bg-white relative">
      <Link
        to={`/product/${id}`}
        className="cursor-pointer block"
      >
        <div className="overflow-hidden relative h-72">
          {image && image.length > 0 && image[0] ? (
            <img
              className="w-full h-full object-cover transform transition-transform duration-500 ease-in-out group-hover:scale-110"
              src={image[0]}
              alt={name}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-500">
              <span className="text-center px-4 text-sm font-medium">{name}</span>
            </div>
          )}

          {/* Ask AI Mini Button Overlay */}
          <button
            onClick={handleAskAI}
            disabled={isExplaining}
            className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm p-2.5 rounded-full shadow-lg hover:bg-rose-600 hover:text-white transition-all transform hover:scale-110 z-10 border-2 border-rose-100 hover:border-rose-600"
            title="Ask AI about this product"
          >
            {isExplaining ? (
              <div className="w-5 h-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
              </svg>
            )}
          </button>
        </div>

        {/* Product Details */}
        <div className="pt-3 pb-2 px-3 min-h-[80px] flex flex-col">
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
    </div>
  );
};

export default ProductItem;