import React from 'react'
import { assets } from '../assets/assets'
import { toast } from 'react-toastify'

const Navbar = ({ setToken }) => {

  const handleLogout = () => {
    setToken('')
    localStorage.removeItem('token')
    toast.success('Logged out successfully')
  }

  return (
    <div className="w-full flex items-center justify-between px-6 py-4 bg-white shadow-sm">
      
      {/* Logo + Admin label */}
      <div className="flex items-center gap-3">
        <img
          src={assets.logo}
          alt="Logo"
          className="w-32 cursor-pointer"
        />
        <span className="hidden sm:inline-block px-3 py-1 text-xs font-medium text-rose-600 bg-rose-100 rounded-full">
          Admin Panel
        </span>
      </div>

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="px-5 py-2 text-sm font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 transition-colors"
      >
        Logout
      </button>

    </div>
  )
}

export default Navbar
