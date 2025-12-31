import React, { useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

const Login = ({ setToken }) => {

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const backendUrl = import.meta.env.VITE_BACKEND_URL

  const onSubmitHandler = async (e) => {
    e.preventDefault()

    if (!email || !password) {
      toast.dismiss()
      toast.error('Please fill all fields')
      return
    }

    try {
      setLoading(true)
      toast.dismiss()

      const response = await axios.post(
        backendUrl + '/api/user/admin',
        { email, password }
      )

      if (!response.data.success) {
        toast.error(response.data.message || 'Invalid credentials')
        setLoading(false)
        return
      }

      // ✅ SUCCESS (show once)
      toast.success('Admin logged in successfully')
      setToken(response.data.token)

    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Login failed'
      )
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-rose-50 to-rose-100 px-4">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 relative overflow-hidden">

        {/* Decorative blobs */}
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-rose-200 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-rose-300 rounded-full blur-3xl opacity-50"></div>

        {/* Heading */}
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-6">
          Admin Panel
        </h1>

        {/* Form */}
        <form onSubmit={onSubmitHandler} className="space-y-4">

          {/* Email */}
          <div>
            <label className="block text-gray-700 mb-1 text-sm">
              Admin Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="
                w-full px-4 py-2 border rounded-xl
                focus:outline-none focus:ring-2 focus:ring-rose-600
                transition
              "
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-gray-700 mb-1 text-sm">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="
                w-full px-4 py-2 border rounded-xl
                focus:outline-none focus:ring-2 focus:ring-rose-600
                transition
              "
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="
              w-full py-3 bg-rose-600 text-white rounded-xl font-medium
              hover:bg-rose-700
              active:scale-95
              transition
              shadow-md
              disabled:opacity-60 disabled:cursor-not-allowed
            "
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-6">
          Restricted access · Admins only
        </p>

      </div>
    </div>
  )
}

export default Login
