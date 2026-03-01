// src/components/RelatedProducts.jsx
import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import ProductItem from "./ProductItem";
import { useTranslation } from "react-i18next";

const RelatedProducts = ({ category, subCategory, currentProductId }) => {
  const { t } = useTranslation();
  const { products } = useContext(ShopContext);
  const [related, setRelated] = useState([]);

  useEffect(() => {
    // Filter products with same category and subCategory, excluding current product
    const relatedProducts = products.filter(
      (item) =>
        item.category === category &&
        item.subCategory === subCategory &&
        item._id !== currentProductId
    );
    setRelated(relatedProducts);
  }, [category, subCategory, currentProductId, products]);

  if (related.length === 0) return null;

  return (
    <div className="my-12 px-4 sm:px-8 lg:px-16">
      {/* Header */}
      <div className="text-center py-6">
        <Title text1={t('RELATED')} text2={t('PRODUCTS')} />
        <p className="w-3/4 mx-auto text-xs sm:text-sm md:text-base text-gray-600 mt-2">
          {t('Here are some related products based on your interests')}
        </p>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
        {related.map((item) => (
          <ProductItem
            key={item._id}
            id={item._id}
            image={item.images}
            name={item.name}
            price={item.price}
            sizes={item.sizes}
            description={item.description}
          />
        ))}
      </div>
    </div>
  );
};

export default RelatedProducts;
