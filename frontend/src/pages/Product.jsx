import React, { useContext, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { CartContext } from "../context/CartContext";
import { assets } from "../assets/frontend_assets/assets";
import RelatedProducts from "../components/RelatedProducts";
import { toast } from "react-toastify";
import axios from "axios";
import { useTranslation } from "react-i18next";

const Product = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { productId } = useParams();
  const { currency, backendUrl, openChatbot, token } = useContext(ShopContext);
  const { addToCart } = useContext(CartContext);
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch product based on id
  useEffect(() => {
    console.log("Product.jsx: useEffect triggered for productId:", productId);
    console.log("Product.jsx: backendUrl:", backendUrl);
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await axios.post(backendUrl + '/api/product/single', { productId });
        console.log("Product.jsx: API Response:", response.data);
        if (response.data.success) {
          const fetchedProduct = response.data.product;
          setProduct(fetchedProduct);
          setSelectedImage(Array.isArray(fetchedProduct.images) && fetchedProduct.images.length > 0 ? fetchedProduct.images[0] : "");
          // Auto-select size for products with empty sizes (legacy products)
          const hasSizes = Array.isArray(fetchedProduct.sizes) && fetchedProduct.sizes.length > 0;
          setSelectedSize(hasSizes ? "" : "Free Size");
          window.scrollTo(0, 0);
        } else {
          console.error("Product.jsx: Fetch failed:", response.data.message);
          toast.error(response.data.message);
        }
      } catch (error) {
        console.error("Product.jsx: Error fetching product:", error);
        toast.error(t('failed_fetch_product'));
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    } else {
      console.warn("Product.jsx: No productId found in params");
    }
  }, [productId, backendUrl, t]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><h1 className="text-4xl font-bold text-blue-500">{t('loading')}</h1></div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center"><h1 className="text-4xl font-bold text-red-500">{t('product_not_found')}</h1></div>;

  const handleAskAI = () => {
    // Build language-specific query
    const langQueries = {
      ta: `தயவுசெய்து இந்த பொருளைப் பற்றி விளக்குங்கள்: ${product.name}. விலை: ${currency}${product.price}. விளக்கம்: ${product.description}`,
      te: `దయచేసి ఈ ఉత్పత్తి గురించి వివరించండి: ${product.name}. ధర: ${currency}${product.price}. వివరణ: ${product.description}`,
      hi: `कृपया इस उत्पाद के बारे में समझाइए: ${product.name}. कीमत: ${currency}${product.price}. विवरण: ${product.description}`,
      en: `Please explain this product to me: ${product.name}. Price: ${currency}${product.price}. This is what I know: ${product.description}`
    };

    const query = langQueries[i18n.language] || langQueries.en;
    const productData = {
      id: product._id,
      name: product.name,
      price: product.price,
      description: product.description,
      images: product.images,
      sizes: product.sizes,
      category: product.category,
      subCategory: product.subCategory
    };

    // Dispatch custom event to open chatbot with product context
    const event = new CustomEvent('ai-product-query', {
      detail: { query, product: productData }
    });
    window.dispatchEvent(event);
  };

  const handleAddToCart = () => {
    // Check if user is logged in
    if (!token) {
      // Save current URL for redirect after login
      localStorage.setItem('redirectAfterLogin', window.location.pathname);
      toast.info(t('login_required_cart'), {
        position: "top-center",
        autoClose: 1500,
      });
      navigate("/login");
      return;
    }

    if (!selectedSize) {
      toast.error(t('select_size'), {
        position: "top-center",
        autoClose: 1500,
      });
      return;
    }

    addToCart(product, selectedSize);

    toast.success(t('added_to_cart'), {
      position: "top-center",
      autoClose: 1200,
    });
  };

  return (
    <div className="px-4 sm:px-8 lg:px-16 py-10 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

        {/* ---------------- LEFT SIDE IMAGES ---------------- */}
        <div>
          <div className="rounded-xl overflow-hidden shadow-md">
            <img
              src={selectedImage || assets.p_img1}
              alt={product.name}
              className="w-full h-[500px] object-cover rounded-xl"
            />
          </div>

          {/* Thumbnails */}
          <div className="flex gap-3 mt-4 overflow-x-auto py-2 scrollbar-thin scrollbar-thumb-rose-600 scrollbar-track-gray-200">
            {Array.isArray(product.images) ? product.images.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt={`thumb-${idx}`}
                className={`w-24 h-24 object-cover rounded-lg cursor-pointer border-2 transition ${selectedImage === img
                  ? "border-rose-600 shadow-md"
                  : "border-gray-200"
                  }`}
                onClick={() => setSelectedImage(img)}
              />
            )) : null}
          </div>
        </div>

        {/* ---------------- RIGHT SIDE DETAILS ---------------- */}
        <div className="space-y-6">
          {/* Product Name */}
          <h1 className="text-2xl font-bold text-gray-800">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((i) => (
              <img key={i} src={assets.star_icon} alt="star" className="w-5" />
            ))}
            <img src={assets.star_dull_icon} alt="star" className="w-5" />
            <span className="text-sm text-gray-600">(122 {t('reviews')})</span>
          </div>

          {/* Price */}
          <p className="text-2xl font-bold text-gray-900">
            {currency} <span className="text-rose-600">{product.price}</span>
          </p>

          {/* Description */}
          <p className="text-gray-700 leading-relaxed">{product.description}</p>

          {/* Sizes */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">{t('size')}</h4>
            <div className="flex gap-2">
              {(Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : ["Free Size"]).map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-3 py-1 border rounded-md transition hover:bg-rose-100 hover:border-rose-600 ${selectedSize === size
                    ? "bg-rose-100 border-rose-600"
                    : "border-gray-300"
                    }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-rose-600 text-white py-3 rounded-xl font-medium shadow-md hover:bg-rose-700 transition"
            >
              {t('add_to_cart')}
            </button>
            <button
              onClick={handleAskAI}
              className="flex-1 bg-white border-2 border-rose-600 text-rose-600 py-3 rounded-xl font-medium shadow-sm hover:bg-rose-50 transition flex items-center justify-center gap-2 group"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:scale-110 transition-transform" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
              </svg>
              {t('ask_ai')}
            </button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 text-gray-700 text-sm">
            <div className="flex flex-col items-center justify-center p-3 border rounded-lg shadow-sm hover:shadow-md transition">
              <img src={assets.exchange_icon} alt="" className="w-6 mb-1" />
              <span className="text-center font-medium">{t('original_product')}</span>
            </div>
            <div className="flex flex-col items-center justify-center p-3 border rounded-lg shadow-sm hover:shadow-md transition">
              <img src={assets.support_img} alt="" className="w-6 mb-1" />
              <span className="text-center font-medium">{t('cod_available')}</span>
            </div>
            <div className="flex flex-col items-center justify-center p-3 border rounded-lg shadow-sm hover:shadow-md transition">
              <img src={assets.quality_icon} alt="" className="w-6 mb-1" />
              <span className="text-center font-medium">{t('easy_return')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------- DESCRIPTION & REVIEWS ---------------- */}
      <div className="space-y-6 bg-gray-50 p-6 rounded-xl shadow-sm">
        <h2 className="text-xl font-semibold text-gray-800">{t('product_description')}</h2>
        <p className="text-gray-700 leading-relaxed">
          Our eCommerce platform offers premium quality products with a focus on comfort,
          style, and durability.
        </p>
        <p className="text-gray-700 leading-relaxed">
          Hassle-free shopping, secure payments, and dedicated support.
        </p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">{t('customer_reviews')}</h2>
        <p className="text-gray-700 leading-relaxed">
          (Sample reviews will be added later)
        </p>
      </div>

      {/* ---------------- RELATED PRODUCTS ---------------- */}
      <RelatedProducts
        category={product.category}
        subCategory={product.subCategory}
        currentProductId={product._id}
      />
    </div>
  );
};

export default Product;
