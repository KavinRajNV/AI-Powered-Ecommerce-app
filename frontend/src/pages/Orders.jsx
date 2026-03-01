// src/pages/Orders.jsx
import React, { useContext, useState, useEffect } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import { assets } from "../assets/frontend_assets/assets";
import axios from "axios";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const Orders = () => {
  const { t } = useTranslation();
  const { products, currency, backendUrl, token } = useContext(ShopContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [reason, setReason] = useState("");
  const [newSize, setNewSize] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState(null);

  // Status index for timeline
  const statusSteps = ["Order placed", "Packed", "Shipped", "Out for delivery", "Delivered"];
  const getStatusIndex = (status) => statusSteps.indexOf(status);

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
          toast.error(response.data.message || t('order_fetch_failed'));
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
        toast.error(t('order_load_failed'));
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token, backendUrl, t]);

  // Get track order message based on status
  const getTrackMessage = (status) => {
    switch (status) {
      case "Order placed":
        return t('order_placed_msg') || "Your order has been placed.";
      case "Packed":
        return t('packed_msg') || "Your order is being packed.";
      case "Shipped":
        return t('shipped_msg') || "Your order has been shipped.";
      case "Out for delivery":
        return t('out_for_delivery_msg') || "Your order is out for delivery.";
      case "Delivered":
        return t('delivered_msg') || "Your order has been delivered.";
      default:
        return t('default_track_msg') || "Order status updated.";
    }
  };

  // Format date
  const formatDate = (timestamp) => {
    if (!timestamp) return "N/A";
    const date = new Date(timestamp);
    // Use i18n language for date formatting if possible, or stick to a simple format
    return date.toLocaleDateString();
  };

  if (!token) {
    return (
      <div className="px-4 sm:px-8 lg:px-16 my-10 text-center">
        <Title text1={t('your_orders')} text2={t('orders_title')} />
        <p className="text-gray-600 mt-4">{t('login_to_view_orders')}</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="px-4 sm:px-8 lg:px-16 my-10">
        <Title text1={t('your_orders')} text2={t('orders_title')} />
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="px-4 sm:px-8 lg:px-16 my-10 text-center">
        <Title text1={t('your_orders')} text2={t('orders_title')} />
        <p className="text-gray-600 mt-8">{t('no_orders_yet')}</p>
      </div>
    );
  }

  // Handle Return Submission
  const handleReturn = async () => {
    if (!reason.trim()) {
      toast.error("Please provide a reason for return");
      return;
    }
    try {
      setIsSubmitting(true);
      const res = await axios.post(`${backendUrl}/api/order/return`, { orderId: selectedOrder._id, reason }, { headers: { token } });
      if (res.data.success) {
        toast.success(res.data.message);
        setShowReturnModal(false);
        setReason("");
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error("Failed to submit return request");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Exchange Submission
  const handleExchange = async () => {
    if (!reason.trim() || !newSize) {
      toast.error("Please provide reason and select a new size");
      return;
    }
    try {
      setIsSubmitting(true);
      const res = await axios.post(`${backendUrl}/api/order/exchange`, { orderId: selectedOrder._id, reason, newSize }, { headers: { token } });
      if (res.data.success) {
        toast.success(res.data.message);
        setShowExchangeModal(false);
        setReason("");
        setNewSize("");
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error("Failed to submit exchange request");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="px-4 sm:px-8 lg:px-16 my-10 space-y-8">
      <Title text1={t('your_orders')} text2={t('orders_title')} />

      <div className="space-y-6">
        {orders.map((order) => {
          const currentIdx = getStatusIndex(order.status);

          return (
            <div
              key={order._id}
              className="flex flex-col gap-4 p-4 sm:p-8 border rounded-[2rem] shadow-sm bg-white hover:shadow-md transition-shadow relative overflow-hidden"
            >
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-gray-100">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">ORDER #{order._id.slice(-8).toUpperCase()}</p>
                  </div>
                  <p className="text-xl font-black text-gray-900">
                    {currency} {order.amount}.00
                  </p>
                  <p className="text-xs font-bold text-gray-400">{t('ordered_on')}: {formatDate(order.date)}</p>
                </div>

                <div className="flex items-center gap-2">
                  <div className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${order.status === "Delivered" ? "bg-green-50 text-green-600" : "bg-rose-50 text-rose-600"
                    }`}>
                    {order.status}
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="space-y-4 py-4">
                {order.items && order.items.map((item, idx) => {
                  const product = products.find((p) => p._id === item.id);
                  const displayImage = item.image || (product?.images && product.images[0]) || assets.p_img1;
                  const displayName = item.name || product?.name || "Unknown";
                  const displayPrice = item.price || product?.price || 0;

                  return (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-gray-50/50 rounded-2xl border border-gray-50"
                    >
                      <img
                        src={displayImage}
                        alt={displayName}
                        className="w-24 h-24 object-cover rounded-xl border border-white shadow-sm"
                      />
                      <div className="flex-1 text-center sm:text-left">
                        <h3 className="font-bold text-gray-900 text-lg line-clamp-1">{displayName}</h3>
                        <div className="flex flex-wrap justify-center sm:justify-start gap-4 mt-1">
                          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">{t('size')}: <span className="text-gray-900">{item.size}</span></p>
                          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">{t('quantity')}: <span className="text-gray-900">{item.quantity}</span></p>
                        </div>
                        <p className="font-black text-rose-600 mt-2 text-lg">
                          {currency} {displayPrice}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Enhanced Tracking Timeline */}
              <div className="py-8 border-t border-b border-gray-50">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-8 text-center">Live Tracking Status</p>
                <div className="relative flex justify-between max-w-2xl mx-auto px-4">
                  {/* Line Background */}
                  <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-100 -translate-y-1/2"></div>
                  {/* Progress Line */}
                  <div
                    className="absolute top-1/2 left-0 h-0.5 bg-rose-600 -translate-y-1/2 transition-all duration-1000"
                    style={{ width: `${(currentIdx / (statusSteps.length - 1)) * 100}%` }}
                  ></div>

                  {statusSteps.map((step, idx) => (
                    <div key={idx} className="relative z-10 flex flex-col items-center">
                      <div className={`w-4 h-4 rounded-full border-4 shadow-sm transition-all duration-500 ${idx <= currentIdx ? "bg-rose-600 border-rose-100 scale-125 shadow-rose-200" : "bg-white border-gray-100"
                        }`}></div>
                      <p className={`text-[8px] font-black uppercase tracking-tighter mt-3 whitespace-nowrap ${idx <= currentIdx ? "text-rose-600" : "text-gray-300"
                        }`}>{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* POST-ORDER ACTIONS (If Delivered) */}
              <div className="pt-4 flex flex-wrap gap-4 items-center justify-center sm:justify-between">
                <div className="flex flex-wrap gap-2">
                  {order.status === "Delivered" && (
                    <>
                      <button
                        onClick={() => { setSelectedOrder(order); setShowReturnModal(true); }}
                        className="text-[10px] font-black uppercase tracking-widest px-6 py-3 bg-white border border-gray-200 rounded-full hover:border-black transition"
                      >
                        Request Return
                      </button>
                      <button
                        onClick={() => { setSelectedOrder(order); setShowExchangeModal(true); }}
                        className="text-[10px] font-black uppercase tracking-widest px-6 py-3 bg-white border border-gray-200 rounded-full hover:border-black transition"
                      >
                        Exchange Item
                      </button>
                      <button
                        onClick={() => window.location.href = `/feedback/${order._id}`}
                        className="text-[10px] font-black uppercase tracking-widest px-6 py-3 bg-black text-white rounded-full hover:bg-rose-600 transition shadow-lg shadow-black/10"
                      >
                        Give Feedback
                      </button>
                    </>
                  )}
                </div>

                <button
                  onClick={() => setTrackingOrder(trackingOrder === order._id ? null : order._id)}
                  className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-rose-600 transition"
                >
                  {trackingOrder === order._id ? "Close Details" : "Detailed Tracking Info"}
                </button>
              </div>

              {trackingOrder === order._id && (
                <div className="mt-4 p-6 bg-rose-50 rounded-2xl border border-rose-100 animate-fadeIn">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-rose-600 mb-2">{t('tracking_info')}</h4>
                  <p className="text-xs font-bold text-rose-900 leading-relaxed">{getTrackMessage(order.status)}</p>

                  {order.address && (
                    <div className="mt-4 pt-4 border-t border-rose-100">
                      <p className="text-[10px] font-black uppercase tracking-widest text-rose-400 mb-2">Shipping Address</p>
                      <p className="text-xs font-bold text-rose-900 leading-relaxed uppercase tracking-tighter">
                        {order.address.firstName} {order.address.lastName} — {order.address.street}, {order.address.city}, {order.address.state} {order.address.zip}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* RETURN MODAL */}
      {showReturnModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl animate-scaleIn">
            <h3 className="text-lg font-black uppercase tracking-widest mb-2">Request Return</h3>
            <p className="text-xs font-bold text-gray-400 mb-6 uppercase tracking-widest">Order #{selectedOrder?._id.slice(-8).toUpperCase()}</p>

            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why are you returning this item?"
              className="w-full h-32 bg-gray-50 border-none rounded-2xl p-4 text-sm font-medium focus:ring-2 focus:ring-black/10 resize-none"
            />

            <div className="flex gap-4 mt-8">
              <button
                onClick={() => setShowReturnModal(false)}
                className="flex-1 text-[10px] font-black uppercase tracking-widest py-4 border border-gray-200 rounded-full hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleReturn}
                disabled={isSubmitting}
                className="flex-1 text-[10px] font-black uppercase tracking-widest py-4 bg-black text-white rounded-full hover:bg-rose-600 transition shadow-xl shadow-black/20"
              >
                {isSubmitting ? "Processing..." : "Submit Request"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXCHANGE MODAL */}
      {showExchangeModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl animate-scaleIn">
            <h3 className="text-lg font-black uppercase tracking-widest mb-2">Request Exchange</h3>
            <p className="text-xs font-bold text-gray-400 mb-4 uppercase tracking-widest">Order #{selectedOrder?._id.slice(-8).toUpperCase()}</p>

            <div className="mb-6">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2">Desired Size</label>
              <div className="flex flex-wrap gap-2">
                {["S", "M", "L", "XL", "XXL"].map(size => (
                  <button
                    key={size}
                    onClick={() => setNewSize(size)}
                    className={`px-4 py-2 rounded-lg text-xs font-black border transition-all ${newSize === size ? "bg-black text-white border-black scale-110 shadow-lg" : "bg-white text-gray-400 border-gray-100"
                      }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason for exchange (e.g., Too tight, small fit)"
              className="w-full h-24 bg-gray-50 border-none rounded-2xl p-4 text-sm font-medium focus:ring-2 focus:ring-black/10 resize-none"
            />

            <div className="flex gap-4 mt-8">
              <button
                onClick={() => setShowExchangeModal(false)}
                className="flex-1 text-[10px] font-black uppercase tracking-widest py-4 border border-gray-200 rounded-full hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleExchange}
                disabled={isSubmitting}
                className="flex-1 text-[10px] font-black uppercase tracking-widest py-4 bg-black text-white rounded-full hover:bg-rose-600 transition shadow-xl shadow-black/20"
              >
                {isSubmitting ? "Processing..." : "Submit Exchange"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
