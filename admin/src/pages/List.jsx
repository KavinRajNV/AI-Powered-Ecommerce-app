import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'
import { backendUrl, currency } from '../config'

const List = ({ token }) => {
  const navigate = useNavigate()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchList = async () => {
    try {
      setLoading(true)
      const res = await axios.get(backendUrl + '/api/product/list')
      if (res.data.success) setList(res.data.products)
      else toast.error(res.data.message)
    } catch {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  const removeProduct = async (id) => {
    try {
      const res = await axios.post(
        backendUrl + '/api/product/remove',
        { id },
        { headers: { token } }
      )
      if (res.data.success) {
        toast.success('Product removed')
        fetchList()
      } else toast.error(res.data.message)
    } catch {
      toast.error('Failed to remove product')
    }
  }

  useEffect(() => {
    fetchList()
  }, [])

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
      <h1 className="text-xl font-semibold text-gray-700 mb-6">
        Product List
      </h1>

      {/* Loading */}
      {loading && (
        <p className="text-gray-500 text-center py-10">
          Loading products...
        </p>
      )}

      {/* Empty */}
      {!loading && list.length === 0 && (
        <p className="text-gray-500 text-center py-10">
          No products found
        </p>
      )}

      {/* ================= MOBILE VIEW ================= */}
      {!loading && list.length > 0 && (
        <div className="grid gap-4 sm:hidden">
          {list.map(item => (
            <div
              key={item._id}
              className="border rounded-xl p-4 flex gap-4 shadow-sm"
            >
              <img
                src={item.images?.[0] || ''}
                alt={item.name}
                className="w-20 h-20 object-cover rounded-lg border"
              />

              <div className="flex-1">
                <h2 className="font-semibold text-gray-800">
                  {item.name}
                </h2>

                <p className="text-sm text-gray-500">
                  {item.category}
                </p>

                <p className="mt-1 font-semibold text-gray-700">
                  {currency}{item.price}
                </p>

                <div className="flex gap-4 mt-3">
                  <img
                    src={assets.edit_icon}
                    className="w-5 cursor-pointer hover:scale-110 transition"
                    onClick={() => window.location.href = `/edit/${item._id}`}
                  />
                  <img
                    src={assets.cross_icon}
                    className="w-5 cursor-pointer hover:scale-110 transition"
                    onClick={() => removeProduct(item._id)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= DESKTOP / TABLET VIEW ================= */}
      {!loading && list.length > 0 && (
        <div className="overflow-x-auto hidden sm:block">
          <table className="w-full min-w-[720px] border-collapse">

            <thead>
              <tr className="border-b text-sm text-gray-600">
                <th className="py-3 px-4 text-left">Image</th>
                <th className="px-4 text-left">Name</th>
                <th className="px-4 text-left">Category</th>
                <th className="px-4 text-left">Price</th>
                <th className="px-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              {list.map(item => (
                <tr
                  key={item._id}
                  className="border-b hover:bg-gray-50 transition text-sm"
                >
                  {/* Image */}
                  <td className="py-3 px-4">
                    <img
                      src={item.images?.[0] || ''}
                      className="w-14 h-14 object-cover rounded-lg border"
                    />
                  </td>

                  {/* Name */}
                  <td className="py-3 px-4 font-medium text-gray-700">
                    {item.name}
                  </td>

                  {/* Category */}
                  <td className="py-3 px-4 text-gray-600">
                    {item.category}
                  </td>

                  {/* Price */}
                  <td className="py-3 px-4 font-medium text-gray-700">
                    {currency}{item.price}
                  </td>

                  {/* Action */}
                  <td className="py-3 px-4 text-center">
                    <div className="flex justify-center gap-4">
                      <img
                        src={assets.edit_icon}
                        className="w-5 cursor-pointer hover:scale-110 transition"
                        onClick={() => navigate(`/edit/${item._id}`)}
                      />
                      <img
                        src={assets.cross_icon}
                        className="w-5 cursor-pointer hover:scale-110 transition"
                        onClick={() => removeProduct(item._id)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}
    </div>
  )
}

export default List
