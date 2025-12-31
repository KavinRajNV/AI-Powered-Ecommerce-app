// src/pages/Orders.jsx
import React, { useContext, useState, useEffect } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import { assets } from "../assets/frontend_assets/assets";
import axios from "axios";
import { toast } from "react-toastify";

const Orders = () => {
  const { products, currency, backendUrl, token } = useContext(ShopContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackingOrder, setTrackingOrder] = useState(null);

  // Fetch user orders
  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await axios.post(
          backendUrl + '/api/order/userorders',
          {},
          {
            headers: { token: token }
          }
        );

        if (response.data.success) {
          setOrders(response.data.orders || []);
        } else {
          toast.error(response.data.message || "Failed to fetch orders");
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
        toast.error("Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token, backendUrl]);

  // Get track order message based on status
  const getTrackMessage = (status) => {
    switch (status) {
      case "Order placed":
        return "Your order has been placed and is being processed. We'll notify you once it ships.";
      case "Packed":
        return "Your order has been packed and is ready to ship. It will be dispatched soon.";
      case "Shipped":
        return "Your order has been shipped! You'll receive it within 5-7 business days.";
      case "Out for delivery":
        return "Great news! Your order is out for delivery. You will receive it in 3-5 days.";
      case "Delivered":
        return "Your order has been delivered. Thank you for shopping with us!";
      default:
        return "Tracking information will be available soon.";
    }
  };

  // Format date
  const formatDate = (timestamp) => {
    if (!timestamp) return "N/A";
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!token) {
    return (
      <div className="px-4 sm:px-8 lg:px-16 my-10 text-center">
        <Title text1="Your" text2="Orders" />
        <p className="text-gray-600 mt-4">Please login to view your orders.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="px-4 sm:px-8 lg:px-16 my-10">
        <Title text1="Your" text2="Orders" />
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="px-4 sm:px-8 lg:px-16 my-10 text-center">
        <Title text1="Your" text2="Orders" />
        <p className="text-gray-600 mt-8">You haven't placed any orders yet.</p>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-8 lg:px-16 my-10 space-y-8">
      <Title text1="Your" text2="Orders" />

      <div className="space-y-6">
        {orders.map((order) => {
          return (
            <div
              key={order._id}
              className="flex flex-col gap-4 p-4 sm:p-6 border rounded-xl shadow-sm bg-white"
            >
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b">
                <div>
                  <p className="text-sm text-gray-500">Order ID: {order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-sm text-gray-500">Ordered on: {formatDate(order.date)}</p>
                  <p className="text-lg font-semibold text-gray-800 mt-1">
                    Total: {currency} {order.amount}.00
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg">
                  <span className={`font-medium text-sm ${
                    order.status === "Delivered" ? "text-green-600" :
                    order.status === "Out for delivery" ? "text-blue-600" :
                    order.status === "Shipped" ? "text-purple-600" :
                    "text-gray-700"
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="space-y-4">
                {order.items && order.items.map((item, idx) => {
                  const product = products.find((p) => p._id === item.id);
                  if (!product) return null;

                  return (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-gray-50 rounded-lg"
                    >
                      <img
                        src={Array.isArray(product.image) ? product.image[0] : (product.images?.[0] || '')}
                        alt={item.name || product.name}
                        className="w-20 h-20 object-cover rounded-lg border"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{item.name || product.name}</h3>
                        <p className="text-gray-600 text-sm">Size: {item.size}</p>
                        <p className="text-gray-600 text-sm">Quantity: {item.quantity}</p>
                        <p className="font-bold text-gray-900 mt-1">
                          {currency} {item.price || product.price} x {item.quantity}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delivery Address */}
              {order.address && (
                <div className="pt-4 border-t">
                  <p className="text-sm font-semibold text-gray-700 mb-2">Delivery Address:</p>
                  <p className="text-sm text-gray-600">
                    {order.address.firstName} {order.address.lastName}<br />
                    {order.address.street}<br />
                    {order.address.city}, {order.address.state} {order.address.zip}<br />
                    {order.address.country}<br />
                    Phone: {order.address.phone}
                  </p>
                </div>
              )}

              {/* Track Order Button */}
              <div className="pt-4 border-t">
                <button
                  onClick={() => setTrackingOrder(trackingOrder === order._id ? null : order._id)}
                  className="w-full sm:w-auto bg-rose-600 text-white px-6 py-2 rounded-xl shadow-md hover:bg-rose-700 transition"
                >
                  {trackingOrder === order._id ? "Hide Tracking" : "Track Order"}
                </button>
                
                {trackingOrder === order._id && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm font-semibold text-blue-800 mb-2">Tracking Information:</p>
                    <p className="text-sm text-blue-700">{getTrackMessage(order.status)}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Orders;
