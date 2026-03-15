// src/pages/Cart.jsx
import React, { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import { CartContext } from "../context/CartContext";
import Title from "../components/Title";
import { assets } from "../assets/frontend_assets/assets";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const Cart = () => {
  const { t } = useTranslation();
  const {
    products,
    currency,
    delivery_fee,
    backendUrl,
    token
  } = useContext(ShopContext);

  const { cartItems, setCartItems, updateQuantity } = useContext(CartContext);

  const [couponCode, setCouponCode] = React.useState("");
  const [discount, setDiscount] = React.useState(0);
  const [couponLoading, setCouponLoading] = React.useState(false);

  const handleApplyCoupon = async () => {
    if (!token) {
      toast.error("Please login to apply coupon");
      return;
    }
    if (!couponCode) return;

    setCouponLoading(true);
    try {
      const response = await axios.post(
        `${backendUrl}/api/coupon/apply`,
        { couponCode, subtotal },
        { headers: { token } }
      );

      if (response.data.success) {
        setDiscount(response.data.discount);
        toast.success(response.data.message);
      } else {
        setDiscount(0);
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to apply coupon");
    } finally {
      setCouponLoading(false);
    }
  };

  const navigate = useNavigate();

  // Show loading state if products are not loaded yet AND cart items have no metadata
  const hasCartMetadata = Object.values(cartItems).some(item => item.name && item.name !== "Product");
  if (products.length === 0 && Object.keys(cartItems).length > 0 && !hasCartMetadata) {
    return (
      <div className="px-4 sm:px-8 lg:px-16 py-16 text-center flex flex-col justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mb-4"></div>
        <p className="text-gray-600">{t('loading_cart')}</p>
      </div>
    );
  }

  // ---------------- INCREASE ITEM ----------------
  const increaseQty = (key) => {
    const { id, size, quantity } = cartItems[key];
    updateQuantity(id, size, quantity + 1);
  };

  // ---------------- DECREASE ITEM ----------------
  const decreaseQty = (key) => {
    const { id, size, quantity } = cartItems[key];
    updateQuantity(id, size, quantity - 1);
  };

  // ---------------- CALCULATE TOTAL ----------------
  const cartList = Object.keys(cartItems);

  const subtotal = cartList.reduce((acc, key) => {
    const { id, quantity, price: inlinePrice } = cartItems[key];
    const product = products.find((p) => p._id === id);
    const price = product?.price || inlinePrice || 0;
    return acc + price * quantity;
  }, 0);

  const grandTotal = subtotal + delivery_fee;

  // ================= EMPTY CART =================
  if (cartList.length === 0) {
    return (
      <div className="px-4 sm:px-8 lg:px-16 py-16 text-center flex flex-col justify-center items-center">
        <img
          src={assets.cartempty_img}
          alt={t('cart_is_empty')}
          className="w-60 sm:w-72 md:w-[26rem] lg:w-[30rem] mb-6"
        />

        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          {t('cart_is_empty')}
        </h1>

        <p className="text-gray-600 mb-6">
          {t('looks_like_empty')}
        </p>

        <button
          onClick={() => navigate("/")}
          className="bg-rose-600 text-white px-6 py-3 rounded-xl shadow-md hover:bg-rose-700 transition"
        >
          {t('continue_shopping')}
        </button>
      </div>
    );
  }

  // ================= CART WITH ITEMS =================
  return (
    <div className="px-4 sm:px-8 lg:px-16 my-10">
      <Title text1={t('your')} text2={t('cart_title')} />

      <div className="grid grid-cols-1 lg:grid-cols-[65%_35%] gap-12 mt-10">

        {/* ------------------- LEFT CART ITEMS ------------------- */}
        <div className="space-y-6">
          {cartList.map((key) => {
            const { id, size, quantity, name: inlineName, price: inlinePrice, image: inlineImage } = cartItems[key];
            const product = products.find((p) => p._id === id);

            // Use product data if available, otherwise use inline cart metadata
            const displayName = product?.name || inlineName || "Product";
            const displayPrice = product?.price || inlinePrice || 0;
            const displayImage = (product?.images && product.images.length > 0)
              ? product.images[0]
              : (Array.isArray(product?.image) && product.image.length > 0 ? product.image[0] : (inlineImage || assets.p_img1));

            return (
              <div
                key={key}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border rounded-xl shadow-sm bg-white"
              >
                {/* PRODUCT IMAGE + INFO */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <img
                    src={displayImage}
                    alt={displayName}
                    className="w-20 h-20 object-cover rounded-lg"
                  />

                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{displayName}</h3>
                    <p className="text-sm text-gray-600">{t('size')}: {size}</p>
                    <p className="text-gray-900 font-bold">
                      {currency} {displayPrice}
                    </p>
                  </div>
                </div>

                {/* QTY + DELETE */}
                <div className="flex items-center justify-between gap-4 w-full sm:w-auto">
                  {/* QTY CONTROL */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => decreaseQty(key)}
                      className="px-3 py-1 border rounded-md hover:bg-rose-100 hover:border-rose-600"
                    >
                      -
                    </button>

                    <span className="w-8 text-center">{quantity}</span>

                    <button
                      onClick={() => increaseQty(key)}
                      className="px-3 py-1 border rounded-md hover:bg-rose-100 hover:border-rose-600"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => updateQuantity(id, size, 0)}
                  >
                    <img
                      src={assets.bin_icon}
                      alt="delete"
                      className="w-6 opacity-70 hover:opacity-100 cursor-pointer"
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* ------------------- RIGHT ORDER SUMMARY ------------------- */}
        <div className="p-6 border rounded-xl shadow-md h-fit bg-white">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            {t('order_summary')}
          </h2>

          <div className="space-y-3 text-gray-700">
            <div className="flex justify-between">
              <span>{t('subtotal')}</span>
              <span>
                {currency} {subtotal}.00
              </span>
            </div>

            <div className="flex justify-between">
              <span>{t('delivery_fee')}</span>
              <span>
                {currency} {delivery_fee}.00
              </span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-green-600 font-medium">
                <span>{t('discount') || 'Discount'} (20%)</span>
                <span>
                  - {currency} {discount}
                </span>
              </div>
            )}

            <hr />

            <div className="flex justify-between font-semibold text-gray-900 text-lg">
              <span>{t('total')}</span>
              <span>
                {currency} {subtotal + delivery_fee - discount}.00
              </span>
            </div>

            {/* --- COUPON SECTION --- */}
            <div className="mt-6 space-y-2">
              <p className="text-sm font-medium text-gray-700">{t('have_coupon') || 'Have a coupon?'}</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="WELCOME20"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-600 transition"
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={couponLoading}
                  className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-black transition disabled:opacity-50"
                >
                  {couponLoading ? '...' : t('apply') || 'Apply'}
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                if (!token) {
                  localStorage.setItem('redirectAfterLogin', '/placeorder');
                  toast.error(t('login_required'), { position: "top-center", autoClose: 1500 });
                  navigate("/login");
                  return;
                }
                navigate("/placeorder");
              }}
              className="w-full mt-6 bg-rose-600 text-white py-3 rounded-xl hover:bg-rose-700 transition shadow-md"
            >
              {t('proceed_checkout')}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Cart;
