// src/pages/Cart.jsx
import React, { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import { assets } from "../assets/frontend_assets/assets";
import { useNavigate } from "react-router-dom";

const Cart = () => {
  const {
    cartItems,
    products,
    currency,
    delivery_fee,
    setCartItems,
  } = useContext(ShopContext);

  const navigate = useNavigate();

  // Show loading state if products are not loaded yet
  if (products.length === 0 && Object.keys(cartItems).length > 0) {
    return (
      <div className="px-4 sm:px-8 lg:px-16 py-16 text-center flex flex-col justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mb-4"></div>
        <p className="text-gray-600">Loading cart...</p>
      </div>
    );
  }

  // ---------------- INCREASE ITEM ----------------
  const increaseQty = (key) => {
    setCartItems((prev) => ({
      ...prev,
      [key]: { ...prev[key], quantity: prev[key].quantity + 1 },
    }));
  };

  // ---------------- DECREASE ITEM ----------------
  const decreaseQty = (key) => {
    setCartItems((prev) => {
      const currentQty = prev[key].quantity;

      if (currentQty === 1) {
        const updated = { ...prev };
        delete updated[key];
        return updated;
      }

      return {
        ...prev,
        [key]: { ...prev[key], quantity: currentQty - 1 },
      };
    });
  };

  // ---------------- CALCULATE TOTAL ----------------
  const cartList = Object.keys(cartItems);

  const subtotal = cartList.reduce((acc, key) => {
    const { id, quantity } = cartItems[key];
    const product = products.find((p) => p._id === id);
    if (!product) return acc; // Skip if product not found
    return acc + (product.price || 0) * quantity;
  }, 0);

  const grandTotal = subtotal + delivery_fee;

  // ================= EMPTY CART =================
  if (cartList.length === 0) {
    return (
      <div className="px-4 sm:px-8 lg:px-16 py-16 text-center flex flex-col justify-center items-center">
        <img
          src={assets.cartempty_img}
          alt="Empty Cart"
          className="w-60 sm:w-72 md:w-[26rem] lg:w-[30rem] mb-6"
        />

        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Your Cart is Empty
        </h1>

        <p className="text-gray-600 mb-6">
          Looks like you haven't added anything yet.
        </p>

        <button
          onClick={() => navigate("/")}
          className="bg-rose-600 text-white px-6 py-3 rounded-xl shadow-md hover:bg-rose-700 transition"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  // ================= CART WITH ITEMS =================
  return (
    <div className="px-4 sm:px-8 lg:px-16 my-10">
      <Title text1="YOUR" text2="CART" />

      <div className="grid grid-cols-1 lg:grid-cols-[65%_35%] gap-12 mt-10">
        
        {/* ------------------- LEFT CART ITEMS ------------------- */}
        <div className="space-y-6">
          {cartList.map((key) => {
            const { id, size, quantity } = cartItems[key];
            const product = products.find((p) => p._id === id);

            // Skip rendering if product is not loaded yet
            if (!product) {
              return (
                <div key={key} className="p-4 border rounded-xl shadow-sm bg-white animate-pulse">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-gray-200 rounded-lg"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={key}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border rounded-xl shadow-sm bg-white"
              >
                {/* PRODUCT IMAGE + INFO */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <img
                    src={Array.isArray(product.image) && product.image.length > 0 ? product.image[0] : (product.images && product.images.length > 0 ? product.images[0] : '')}
                    alt={product.name}
                    className="w-20 h-20 object-cover rounded-lg"
                  />

                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{product.name}</h3>
                    <p className="text-sm text-gray-600">Size: {size}</p>
                    <p className="text-gray-900 font-bold">
                      {currency} {product.price}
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

                  {/* REMOVE BUTTON */}
                  <button
                    onClick={() =>
                      setCartItems((prev) => {
                        const updated = { ...prev };
                        delete updated[key];
                        return updated;
                      })
                    }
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
            Order Summary
          </h2>

          <div className="space-y-3 text-gray-700">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>
                {currency} {subtotal}.00
              </span>
            </div>

            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span>
                {currency} {delivery_fee}.00
              </span>
            </div>

            <hr />

            <div className="flex justify-between font-semibold text-gray-900 text-lg">
              <span>Total</span>
              <span>
                {currency} {grandTotal}.00
              </span>
            </div>

            <button
              onClick={() => navigate("/placeorder")}
              className="w-full mt-6 bg-rose-600 text-white py-3 rounded-xl hover:bg-rose-700 transition shadow-md"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Cart;
