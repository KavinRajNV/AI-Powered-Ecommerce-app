// src/pages/PlaceOrder.jsx
import React, { useContext, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { CartContext } from "../context/CartContext";
import Title from "../components/Title";
import { assets } from "../assets/frontend_assets/assets";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { useTranslation } from "react-i18next";

const PlaceOrder = () => {
  const { t } = useTranslation();
  const { products, currency, delivery_fee, backendUrl, token } = useContext(ShopContext);
  const { cartItems, setCartItems } = useContext(CartContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const cartList = Object.keys(cartItems);
  const subtotal = cartList.reduce((acc, key) => {
    const { id, quantity, price: inlinePrice } = cartItems[key];
    const product = products.find((p) => p._id === id);
    const price = product?.price || inlinePrice || 0;
    return acc + price * quantity;
  }, 0);
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [isApplying, setIsApplying] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsApplying(true);
    try {
      const response = await axios.post(backendUrl + '/api/coupon/apply', { couponCode, subtotal }, { headers: { token } });
      if (response.data.success) {
        setDiscount(response.data.discount);
        toast.success(response.data.message);
      } else {
        toast.error(response.data.message);
        setDiscount(0);
      }
    } catch (error) {
      toast.error("Failed to apply coupon");
    } finally {
      setIsApplying(false);
    }
  };

  const grandTotal = subtotal + delivery_fee - discount;

  // ---------------- DELIVERY INFO STATE ----------------
  const [deliveryInfo, setDeliveryInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "",
    phone: "",
  });

  const handleChange = (e) => {
    setDeliveryInfo({ ...deliveryInfo, [e.target.name]: e.target.value });
  };

  // ---------------- PAYMENT METHOD STATE ----------------
  const [paymentMethod, setPaymentMethod] = useState("cod");

  // ---------------- PLACE ORDER HANDLER ----------------
  const handlePlaceOrder = async () => {
    // Check if user is logged in
    if (!token) {
      toast.error(t('login_required'), { // Key if exists
        position: "top-center",
        autoClose: 1500,
      });
      navigate("/login");
      return;
    }

    // Validate delivery info
    for (const key in deliveryInfo) {
      if (!deliveryInfo[key].trim()) {
        toast.error(`${t('fill_field')} ${key}!`, {
          position: "top-center",
          autoClose: 1500,
        });
        return;
      }
    }

    if (cartList.length === 0) {
      toast.error(t('cart_is_empty'), {
        position: "top-center",
        autoClose: 1500,
      });
      return;
    }

    // Prepare order items
    const items = cartList.map((key) => {
      const { id, size, quantity } = cartItems[key];
      const product = products.find((p) => p._id === id);
      // Fallback to cartItems metadata if product not found in context
      const itemData = cartItems[key];
      return {
        id,
        name: product?.name || itemData.name || "Unknown",
        size,
        quantity,
        price: product?.price || itemData.price || 0,
        image: (product?.images && product.images[0]) || itemData.image || ""
      };
    });

    // Prepare address
    const address = {
      firstName: deliveryInfo.firstName,
      lastName: deliveryInfo.lastName,
      email: deliveryInfo.email,
      street: deliveryInfo.street,
      city: deliveryInfo.city,
      state: deliveryInfo.state,
      zip: deliveryInfo.zip,
      country: deliveryInfo.country,
      phone: deliveryInfo.phone,
    };

    setLoading(true);

    try {
      // If COD, place order directly
      if (paymentMethod === "cod") {
        const response = await axios.post(
          backendUrl + '/api/order/place',
          {
            items,
            amount: grandTotal,
            address,
            couponCode,
            discount
          },
          {
            headers: { token: token }
          }
        );

        if (response.data.success) {
          // Clear cart after successful order
          setCartItems({});
          localStorage.setItem('cartItems', JSON.stringify({}));

          toast.success(t('order_placed_success'), {
            position: "top-center",
            autoClose: 1200,
          });

          // Navigate to Orders page
          navigate("/orders");
        } else {
          toast.error(response.data.message || t('order_failed'), {
            position: "top-center",
            autoClose: 1500,
          });
        }
      }
      // If Razorpay, create order and open payment gateway
      else if (paymentMethod === "razorpay") {
        const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
        
        // Check if Razorpay key is available
        if (!razorpayKeyId) {
          toast.error("Razorpay payment gateway not configured. Please contact support.", {
            position: "top-center",
            autoClose: 1500,
          });
          console.error("VITE_RAZORPAY_KEY_ID not found in environment variables");
          setLoading(false);
          return;
        }

        // Check if Razorpay script is loaded
        if (typeof window.Razorpay === 'undefined') {
          toast.error("Payment gateway is loading. Please try again.", {
            position: "top-center",
            autoClose: 1500,
          });
          console.error("Razorpay script not loaded");
          setLoading(false);
          return;
        }

        // Create Razorpay order
        try {
          const razorpayResponse = await axios.post(
            backendUrl + '/api/order/razorpay/create',
            { amount: grandTotal },
            {
              headers: { token: token }
            }
          );

          if (!razorpayResponse.data.success) {
            toast.error(razorpayResponse.data.message || t('payment_init_failed'), {
              position: "top-center",
              autoClose: 1500,
            });
            console.error("Razorpay order creation failed:", razorpayResponse.data);
            setLoading(false);
            return;
          }

          const { orderId } = razorpayResponse.data;

          // Open Razorpay checkout
          const options = {
            key: razorpayKeyId,
            amount: grandTotal * 100, // Amount in paise
            currency: "INR",
            name: "Forever Ecommerce",
            description: "Order Payment",
            order_id: orderId,
            handler: async function (response) {
              // Payment successful, verify and place order
              try {
                const verifyResponse = await axios.post(
                  backendUrl + '/api/order/razorpay',
                  {
                    items,
                    amount: grandTotal,
                    address,
                    couponCode,
                    discount,
                    paymentMethod: "Razorpay",
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                },
                {
                  headers: { token: token }
                }
              );

              if (verifyResponse.data.success) {
                // Clear cart after successful order
                setCartItems({});
                localStorage.setItem('cartItems', JSON.stringify({}));

                toast.success(t('order_placed_success'), {
                  position: "top-center",
                  autoClose: 1200,
                });

                // Navigate to Orders page
                navigate("/orders");
              } else {
                toast.error(verifyResponse.data.message || t('payment_verify_failed'), {
                  position: "top-center",
                  autoClose: 1500,
                });
              }
            } catch (error) {
              console.error("Error verifying payment:", error);
              toast.error(t('payment_verify_failed'), {
                position: "top-center",
                autoClose: 1500,
              });
            } finally {
              setLoading(false);
            }
          },
          prefill: {
            name: `${deliveryInfo.firstName} ${deliveryInfo.lastName}`,
            email: deliveryInfo.email,
            contact: deliveryInfo.phone,
          },
          theme: {
            color: "#f43f5e",
          },
          modal: {
            ondismiss: function () {
              setLoading(false);
              toast.info(t('payment_cancelled'), {
                position: "top-center",
                autoClose: 1500,
              });
            }
          }
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
        setLoading(false); // Set loading false as payment window is open
        } catch (error) {
          console.error("Razorpay error details:", error);
          toast.error(error.response?.data?.message || error.message || "Payment gateway error", {
            position: "top-center",
            autoClose: 1500,
          });
          setLoading(false);
        }
      }
    } catch (error) {
      console.error("Error placing order:", error);
      toast.error(error.response?.data?.message || t('something_wrong'), {
        position: "top-center",
        autoClose: 1500,
      });
      setLoading(false);
    }
  };

  return (
    <div className="px-4 sm:px-8 lg:px-16 my-10 space-y-12">

      {/* ---------------- DELIVERY INFORMATION ---------------- */}
      <div className="space-y-4">
        <Title text1={t('delivery_title')} text2={t('info_title')} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <input
            type="text"
            name="firstName"
            value={deliveryInfo.firstName}
            onChange={handleChange}
            placeholder={t('first_name')}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="text"
            name="lastName"
            value={deliveryInfo.lastName}
            onChange={handleChange}
            placeholder={t('last_name')}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="email"
            name="email"
            value={deliveryInfo.email}
            onChange={handleChange}
            placeholder={t('email_placeholder')}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none sm:col-span-2"
          />
          <input
            type="text"
            name="street"
            value={deliveryInfo.street}
            onChange={handleChange}
            placeholder={t('street_placeholder')}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none sm:col-span-2"
          />
          <input
            type="text"
            name="city"
            value={deliveryInfo.city}
            onChange={handleChange}
            placeholder={t('city_placeholder')}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="text"
            name="state"
            value={deliveryInfo.state}
            onChange={handleChange}
            placeholder={t('state_placeholder')}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="text"
            name="zip"
            value={deliveryInfo.zip}
            onChange={handleChange}
            placeholder={t('zip_placeholder')}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="text"
            name="country"
            value={deliveryInfo.country}
            onChange={handleChange}
            placeholder={t('country_placeholder')}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="text"
            name="phone"
            value={deliveryInfo.phone}
            onChange={handleChange}
            placeholder={t('phone_placeholder')}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none sm:col-span-2"
          />
        </div>
      </div>

      {/* ---------------- CART TOTALS & COUPON ---------------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-800">{t('have_coupon')}</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="e.g. WELCOME20"
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
            />
            <button
              onClick={handleApplyCoupon}
              disabled={isApplying || !couponCode.trim()}
              className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
            >
              {isApplying ? t('loading') : t('apply')}
            </button>
          </div>
          {discount > 0 && (
            <p className="text-green-600 text-sm font-medium">✓ Coupon Applied! You saved {currency}{discount}</p>
          )}
        </div>

        <div className="space-y-4">
          <Title text1={t('cart_title')} text2={t('totals_title')} />
          <div className="p-6 border rounded-xl shadow-md bg-white space-y-3">
            <div className="flex justify-between text-gray-700">
              <span>{t('subtotal')}</span>
              <span>{currency} {subtotal}.00</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600 font-medium">
                <span>{t('discount')}</span>
                <span>- {currency} {discount}.00</span>
              </div>
            )}
            <div className="flex justify-between text-gray-700">
              <span>{t('delivery_fee')}</span>
              <span>{currency} {delivery_fee}.00</span>
            </div>
            <hr />
            <div className="flex justify-between font-semibold text-gray-900 text-lg">
              <span>{t('total')}</span>
              <span>{currency} {grandTotal}.00</span>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------- PAYMENT METHOD ---------------- */}
      <div className="space-y-4">
        <Title text1={t('payment_title')} text2={t('method_title')} />
        <div className="p-6 border rounded-xl shadow-md bg-white space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="flex items-center gap-3 cursor-pointer border rounded-lg p-3 hover:border-rose-600 transition">
              <input
                type="radio"
                name="payment"
                value="razorpay"
                checked={paymentMethod === "razorpay"}
                onChange={() => setPaymentMethod("razorpay")}
                className="accent-rose-600"
              />
              <div className="flex flex-col">
                <img src={assets.razorpay_logo} alt="Razorpay" className="w-24" />
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1">(Test Mode)</span>
              </div>
            </label>
            <label className="flex items-center gap-3 cursor-pointer border rounded-lg p-3 hover:border-rose-600 transition">
              <input
                type="radio"
                name="payment"
                value="cod"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                className="accent-rose-600"
              />
              <span className="font-semibold text-gray-700">{t('cod_available')}</span>
            </label>
          </div>
        </div>
      </div>

      {/* ---------------- PLACE ORDER BUTTON ---------------- */}
      <div className="text-center">
        <button
          onClick={handlePlaceOrder}
          disabled={loading}
          className="bg-rose-600 text-white px-6 py-3 rounded-xl shadow-md hover:bg-rose-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? t('placing_order') : t('place_order')}
        </button>
      </div>
    </div>
  );
};

export default PlaceOrder;
