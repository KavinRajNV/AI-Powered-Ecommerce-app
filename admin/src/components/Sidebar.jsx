import React from 'react'
import { NavLink } from 'react-router-dom'
import { assets } from '../assets/assets.js'

const Sidebar = () => {
  return (
    <div className="w-[70px] sm:w-60 min-h-screen bg-white border-r border-gray-200 py-6">

      <nav className="flex flex-col gap-2">

        {/* Add Items */}
        <NavLink
          to="/add"
          className={({ isActive }) =>
            `
            sidebar-link
            flex items-center gap-3
            px-4 py-2 mx-3
            rounded-xl
            text-sm font-medium
            transition-all duration-200
            ${isActive
              ? 'active'
              : 'text-gray-600 hover:bg-gray-50 hover:text-rose-600'}
            `
          }
        >
          <img
            src={assets.add_icon}
            alt="Add"
            className="w-5 shrink-0"
          />
          <p className="hidden sm:block">Add Items</p>
        </NavLink>

        {/* List Items */}
        <NavLink
          to="/list"
          className={({ isActive }) =>
            `
            sidebar-link
            flex items-center gap-3
            px-4 py-2 mx-3
            rounded-xl
            text-sm font-medium
            transition-all duration-200
            ${isActive
              ? 'active'
              : 'text-gray-600 hover:bg-gray-50 hover:text-rose-600'}
            `
          }
        >
          <img
            src={assets.order_icon}
            alt="List"
            className="w-5 shrink-0"
          />
          <p className="hidden sm:block">List Items</p>
        </NavLink>

        {/* Orders */}
        <NavLink
          to="/orders"
          className={({ isActive }) =>
            `
            sidebar-link
            flex items-center gap-3
            px-4 py-2 mx-3
            rounded-xl
            text-sm font-medium
            transition-all duration-200
            ${isActive
              ? 'active'
              : 'text-gray-600 hover:bg-gray-50 hover:text-rose-600'}
            `
          }
        >
          <img
            src={assets.orderpack_icon}
            alt="Orders"
            className="w-5 shrink-0"
          />
          <p className="hidden sm:block">Orders</p>
        </NavLink>

        {/* Bulk Upload */}
        <NavLink
          to="/bulk-upload"
          className={({ isActive }) =>
            `
            sidebar-link
            flex items-center gap-3
            px-4 py-2 mx-3
            rounded-xl
            text-sm font-medium
            transition-all duration-200
            ${isActive
              ? 'active'
              : 'text-gray-600 hover:bg-gray-50 hover:text-rose-600'}
            `
          }
        >
          <img
            src={assets.add_icon} // Using add_icon as generic icon, ideally use distinct icon
            alt="Bulk"
            className="w-5 shrink-0"
          />
          <p className="hidden sm:block">Bulk Upload</p>
        </NavLink>

      </nav>
    </div>
  )
}

export default Sidebar
