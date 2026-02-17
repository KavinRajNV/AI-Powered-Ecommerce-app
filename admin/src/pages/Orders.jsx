import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'
import { backendUrl, currency } from '../config'

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingStatus, setUpdatingStatus] = useState(null)

  const statusOptions = [
    "Order placed",
    "Packed",
    "Shipped",
    "Out for delivery",
    "Delivered"
  ]

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const res = await axios.post(
        backendUrl + '/api/order/list',
        {},
        { headers: { token } }
      )
      if (res.data.success) {
        setOrders(res.data.orders || [])
      } else {
        toast.error(res.data.message)
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdatingStatus(orderId)
      const res = await axios.post(
        backendUrl + '/api/order/status',
        { orderId, status: newStatus },
        { headers: { token } }
      )
      if (res.data.success) {
        toast.success('Order status updated')
        fetchOrders()
      } else {
        toast.error(res.data.message)
      }
    } catch (error) {
      console.error('Error updating status:', error)
      toast.error('Failed to update order status')
    } finally {
      setUpdatingStatus(null)
    }
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return "N/A"
    const date = new Date(timestamp)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "Order placed":
        return "bg-gray-100 text-gray-700"
      case "Packed":
        return "bg-yellow-100 text-yellow-700"
      case "Shipped":
        return "bg-blue-100 text-blue-700"
      case "Out for delivery":
        return "bg-purple-100 text-purple-700"
      case "Delivered":
        return "bg-green-100 text-green-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "Order placed":
        return assets.order_icon
      case "Packed":
        return assets.orderpack_icon
      case "Shipped":
      case "Out for delivery":
        return assets.parcel_icon
      case "Delivered":
        return assets.orderpack_icon
      default:
        return assets.order_icon
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
        <h1 className="text-xl font-semibold text-gray-700 mb-6">All Orders</h1>
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
        <h1 className="text-xl font-semibold text-gray-700 mb-6">All Orders</h1>
        <div className="text-center py-16">
          <img src={assets.parcel_icon} alt="No orders" className="w-24 h-24 mx-auto opacity-30 mb-4" />
          <p className="text-gray-500">No orders found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
      <h1 className="text-xl font-semibold text-gray-700 mb-6">All Orders</h1>

      {/* Mobile View */}
      <div className="grid gap-4 sm:hidden">
        {orders.map(order => (
          <div
            key={order._id}
            className="border rounded-xl p-4 shadow-sm space-y-4"
          >
            {/* Order Header */}
            <div className="flex items-start justify-between pb-3 border-b">
              <div>
                <p className="text-xs text-gray-500">Order ID</p>
                <p className="text-sm font-semibold text-gray-800">
                  {order._id.slice(-8).toUpperCase()}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatDate(order.date)}
                </p>
              </div>
              <div className={`px-3 py-1 rounded-lg text-xs font-medium ${getStatusColor(order.status)}`}>
                {order.status}
              </div>
            </div>

            {/* Order Items */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-700 mb-2">Items:</p>
              {order.items && order.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm">
                  <img
                    src={getStatusIcon(order.status)}
                    alt="item"
                    className="w-4 h-4 opacity-60"
                  />
                  <span className="text-gray-700">
                    {item.name} - {item.size} x{item.quantity}
                  </span>
                </div>
              ))}
            </div>

            {/* Order Total */}
            <div className="pt-3 border-t">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-gray-700">Total:</span>
                <span className="text-lg font-bold text-gray-900">
                  {currency}{order.amount}.00
                </span>
              </div>
            </div>

            {/* Status Update */}
            <div className="pt-3 border-t">
              <label className="block text-xs font-semibold text-gray-700 mb-2">
                Update Status:
              </label>
              <select
                value={order.status}
                onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                disabled={updatingStatus === order._id}
                className="w-full px-3 py-2 border rounded-lg text-sm border-gray-300 focus:border-rose-600 focus:outline-none disabled:opacity-50"
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>

            {/* Delivery Address */}
            {order.address && (
              <div className="pt-3 border-t">
                <p className="text-xs font-semibold text-gray-700 mb-1">Delivery Address:</p>
                <p className="text-xs text-gray-600">
                  {order.address.firstName} {order.address.lastName}<br />
                  {order.address.street}<br />
                  {order.address.city}, {order.address.state} {order.address.zip}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop/Tablet View */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse">
          <thead>
            <tr className="border-b text-sm text-gray-600 bg-gray-50">
              <th className="text-left py-3 px-4 font-semibold">Order ID</th>
              <th className="text-left py-3 px-4 font-semibold">Date</th>
              <th className="text-left py-3 px-4 font-semibold">Items</th>
              <th className="text-left py-3 px-4 font-semibold">Amount</th>
              <th className="text-left py-3 px-4 font-semibold">Status</th>
              <th className="text-left py-3 px-4 font-semibold">Update Status</th>
              <th className="text-left py-3 px-4 font-semibold">Address</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order._id} className="border-b hover:bg-gray-50 transition">
                <td className="py-4 px-4">
                  <p className="text-sm font-semibold text-gray-800">
                    {order._id.slice(-8).toUpperCase()}
                  </p>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm text-gray-600">{formatDate(order.date)}</p>
                </td>
                <td className="py-4 px-4">
                  <div className="space-y-1">
                    {order.items && order.items.slice(0, 2).map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm">
                        <img
                          src={getStatusIcon(order.status)}
                          alt="item"
                          className="w-4 h-4 opacity-60"
                        />
                        <span className="text-gray-700">
                          {item.name} - {item.size} x{item.quantity}
                        </span>
                      </div>
                    ))}
                    {order.items && order.items.length > 2 && (
                      <p className="text-xs text-gray-500">
                        +{order.items.length - 2} more items
                      </p>
                    )}
                  </div>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm font-semibold text-gray-900">
                    {currency}{order.amount}.00
                  </p>
                </td>
                <td className="py-4 px-4">
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-medium ${getStatusColor(order.status)}`}>
                    <img
                      src={getStatusIcon(order.status)}
                      alt={order.status}
                      className="w-4 h-4"
                    />
                    {order.status}
                  </span>
                </td>
                <td className="py-4 px-4">
                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                    disabled={updatingStatus === order._id}
                    className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:border-rose-600 focus:outline-none disabled:opacity-50 cursor-pointer"
                  >
                    {statusOptions.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </td>
                <td className="py-4 px-4">
                  {order.address ? (
                    <div className="text-xs text-gray-600 max-w-[200px]">
                      <p className="font-semibold text-gray-700">
                        {order.address.firstName} {order.address.lastName}
                      </p>
                      <p>{order.address.street}</p>
                      <p>{order.address.city}, {order.address.state}</p>
                      <p>{order.address.zip}</p>
                      <p className="text-gray-500 mt-1">📞 {order.address.phone}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400">N/A</p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Orders
