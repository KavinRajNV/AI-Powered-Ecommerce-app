import React from 'react'
import { NavLink } from 'react-router-dom'
import { assets } from '../assets/assets.js'

const Sidebar = () => {
  return (
    <div className="w-[70px] sm:w-60 min-h-screen bg-white border-r border-gray-200 py-6">

      <nav className="flex flex-col gap-2">

        {/* Dashboard */}
        <NavLink
          to="/"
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
          <span className="text-lg w-5 shrink-0 flex justify-center">🏠</span>
          <p className="hidden sm:block">Dashboard</p>
        </NavLink>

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
          to="/user-analytics"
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
          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-lg icon-container">
            📊
          </div>
          <p className="hidden md:block">User Analytics</p>
        </NavLink>

        <NavLink
          to="/ai-insights"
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
          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-lg icon-container">
            🧠
          </div>
          <p className="hidden md:block">AI Insights</p>
        </NavLink>

        <NavLink
          to="/admin-chat"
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
          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-lg icon-container">
            💬
          </div>
          <p className="hidden md:block">Admin AI Chat</p>
        </NavLink>

        <NavLink
          to="/admin-ai"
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
          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-lg icon-container">
            🤖
          </div>
          <p className="hidden md:block">AI Analyst</p>
        </NavLink>

        <NavLink
          to="/predictions"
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
          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-lg icon-container">
            🚀
          </div>
          <p className="hidden md:block">Sales Predictions</p>
        </NavLink>

        <NavLink
          to="/inventory-ai"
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
          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-lg icon-container">
            📦
          </div>
          <p className="hidden md:block">Inventory AI</p>
        </NavLink>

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

        {/* Support */}
        <NavLink
          to="/support"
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
          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-lg icon-container">
            👨‍💼
          </div>
          <p className="hidden md:block">Support Center</p>
        </NavLink>

        {/* Feedback */}
        <NavLink
          to="/feedback"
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
          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-lg icon-container">
            ⭐
          </div>
          <p className="hidden md:block">Customer Reviews</p>
        </NavLink>

        {/* Returns & Exchanges */}
        <NavLink
          to="/returns"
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
          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-lg icon-container">
            🔄
          </div>
          <p className="hidden md:block">Return Requests</p>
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

        {/* --- DEMO EMAIL BUTTON --- */}
        <div className="mt-4 px-3">
          <button
            onClick={async () => {
              try {
                const confirm = window.confirm("Send all 7 demo email templates to kavinrajzk198@gmail.com?");
                if (!confirm) return;

                // Using a dummy token for demo purposes if needed, but endpoint uses adminAuth
                // This assumes the user is logged in as admin already
                const response = await fetch('http://localhost:4000/api/demo-email/demo', {
                  method: 'GET',
                  headers: {
                    'token': localStorage.getItem('token')
                  }
                });
                const data = await response.json();
                if (data.success) {
                  alert(data.message);
                } else {
                  alert("Failed: " + data.message);
                }
              } catch (err) {
                console.error(err);
                alert("Error sending demo emails");
              }
            }}
            className="w-full flex items-center gap-3 px-4 py-3 bg-rose-50 text-rose-600 rounded-xl text-sm font-bold hover:bg-rose-100 transition-all border border-rose-100 shadow-sm"
          >
            <span>📧</span>
            <p className="hidden sm:block">Send Demo Emails</p>
          </button>
        </div>

      </nav>
    </div>
  )
}

export default Sidebar
