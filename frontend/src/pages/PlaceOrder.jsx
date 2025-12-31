// src/pages/PlaceOrder.jsx
import React, { useContext, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import { assets } from "../assets/frontend_assets/assets";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";

const PlaceOrder = () => {
  const { cartItems, products, currency, delivery_fee, backendUrl, token, setCartItems } = useContext(ShopContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const cartList = Object.keys(cartItems);
  const subtotal = cartList.reduce((acc, key) => {
    const { id, quantity } = cartItems[key];
    const product = products.find((p) => p._id === id);
    if (!product) return acc; // Skip if product not found
    return acc + (product.price || 0) * quantity;
  }, 0);
  const grandTotal = subtotal + delivery_fee;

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
      toast.error("Please login to place an order!", {
        position: "top-center",
        autoClose: 1500,
      });
      navigate("/login");
      return;
    }

    // Validate delivery info
    for (const key in deliveryInfo) {
      if (!deliveryInfo[key].trim()) {
        toast.error(`Please fill ${key} field!`, {
          position: "top-center",
          autoClose: 1500,
        });
        return;
      }
    }

    if (cartList.length === 0) {
      toast.error("Your cart is empty!", {
        position: "top-center",
        autoClose: 1500,
      });
      return;
    }

    // Prepare order items
    const items = cartList.map((key) => {
      const { id, size, quantity } = cartItems[key];
      const product = products.find((p) => p._id === id);
      return {
        id,
        name: product?.name || "Unknown",
        size,
        quantity,
        price: product?.price || 0,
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
          },
          {
            headers: { token: token }
          }
        );

        if (response.data.success) {
          // Clear cart after successful order
          setCartItems({});
          localStorage.setItem('cartItems', JSON.stringify({}));

          toast.success("Order Placed Successfully!", {
            position: "top-center",
            autoClose: 1200,
          });

          // Navigate to Orders page
          navigate("/orders");
        } else {
          toast.error(response.data.message || "Failed to place order", {
            position: "top-center",
            autoClose: 1500,
          });
        }
      } 
      // If Razorpay, create order and open payment gateway
      else if (paymentMethod === "razorpay") {
        // Create Razorpay order
        const razorpayResponse = await axios.post(
          backendUrl + '/api/order/razorpay/create',
          { amount: grandTotal },
          {
            headers: { token: token }
          }
        );

        if (!razorpayResponse.data.success) {
          toast.error(razorpayResponse.data.message || "Failed to initialize payment", {
            position: "top-center",
            autoClose: 1500,
          });
          setLoading(false);
          return;
        }

        const { orderId } = razorpayResponse.data;
        const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID;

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

                toast.success("Order Placed Successfully!", {
                  position: "top-center",
                  autoClose: 1200,
                });

                // Navigate to Orders page
                navigate("/orders");
              } else {
                toast.error(verifyResponse.data.message || "Payment verification failed", {
                  position: "top-center",
                  autoClose: 1500,
                });
              }
            } catch (error) {
              console.error("Error verifying payment:", error);
              toast.error("Payment verification failed", {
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
            ondismiss: function() {
              setLoading(false);
              toast.info("Payment cancelled", {
                position: "top-center",
                autoClose: 1500,
              });
            }
          }
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
        setLoading(false); // Set loading false as payment window is open
      }
    } catch (error) {
      console.error("Error placing order:", error);
      toast.error(error.response?.data?.message || "Something went wrong!", {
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
        <Title text1="Delivery" text2="Information" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <input
            type="text"
            name="firstName"
            value={deliveryInfo.firstName}
            onChange={handleChange}
            placeholder="First Name *"
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="text"
            name="lastName"
            value={deliveryInfo.lastName}
            onChange={handleChange}
            placeholder="Last Name *"
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="email"
            name="email"
            value={deliveryInfo.email}
            onChange={handleChange}
            placeholder="Email Address *"
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none sm:col-span-2"
          />
          <input
            type="text"
            name="street"
            value={deliveryInfo.street}
            onChange={handleChange}
            placeholder="Street Address *"
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none sm:col-span-2"
          />
          <input
            type="text"
            name="city"
            value={deliveryInfo.city}
            onChange={handleChange}
            placeholder="City *"
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="text"
            name="state"
            value={deliveryInfo.state}
            onChange={handleChange}
            placeholder="State *"
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="text"
            name="zip"
            value={deliveryInfo.zip}
            onChange={handleChange}
            placeholder="Zip Code *"
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="text"
            name="country"
            value={deliveryInfo.country}
            onChange={handleChange}
            placeholder="Country *"
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none"
          />
          <input
            type="text"
            name="phone"
            value={deliveryInfo.phone}
            onChange={handleChange}
            placeholder="Phone Number *"
            className="border border-gray-300 rounded-lg px-4 py-2 focus:border-rose-600 focus:outline-none sm:col-span-2"
          />
        </div>
      </div>

      {/* ---------------- CART TOTALS ---------------- */}
      <div className="space-y-4">
        <Title text1="Cart" text2="Totals" />
        <div className="p-6 border rounded-xl shadow-md bg-white space-y-3">
          <div className="flex justify-between text-gray-700">
            <span>Subtotal</span>
            <span>{currency} {subtotal}.00</span>
          </div>
          <div className="flex justify-between text-gray-700">
            <span>Delivery Fee</span>
            <span>{currency} {delivery_fee}.00</span>
          </div>
          <hr />
          <div className="flex justify-between font-semibold text-gray-900 text-lg">
            <span>Total</span>
            <span>{currency} {grandTotal}.00</span>
          </div>
        </div>
      </div>

      {/* ---------------- PAYMENT METHOD ---------------- */}
      <div className="space-y-4">
        <Title text1="Payment" text2="Method" />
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
              <img src={assets.razorpay_logo} alt="Razorpay" className="w-24" />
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
              <span className="font-semibold text-gray-700">Cash on Delivery</span>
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
          {loading ? "Placing Order..." : "Place Order"}
        </button>
      </div>
    </div>
  );
};

export default PlaceOrder;
