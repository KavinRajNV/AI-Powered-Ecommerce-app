import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Login from './components/Login'
import ErrorBoundary from './components/ErrorBoundary'
import Add from './pages/Add'
import List from './pages/List'
import Orders from './pages/Orders'
import Edit from './pages/Edit'
import BulkUpload from './pages/BulkUpload'
import Dashboard from './pages/Dashboard'
import UserAnalytics from './pages/UserAnalytics'
import AIInsights from './pages/AIInsights'
import AdminChat from './pages/AdminChat'
import Predictions from './pages/Predictions'
import InventoryAI from './pages/InventoryAI'
import AdminAI from './pages/AdminAI'
import Support from './pages/Support'
import Feedback from './pages/Feedback'
import ReturnExchanges from './pages/ReturnExchanges'

import { backendUrl, currency } from './config'

const App = () => {

  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || ''
  })

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token)
    }
  }, [token])

  return (
    token === ''
      ? <Login setToken={setToken} />
      : <div className="bg-gray-50 min-h-screen">
        <ToastContainer position="top-center" autoClose={1500} />
        <Navbar setToken={setToken} />
        <hr className="border-gray-200" />
        <div className="flex w-full">
          <Sidebar />
          <div className="flex-1 px-6 py-8">
            <ErrorBoundary>
              <Routes>
                <Route path="/" element={<Dashboard token={token} />} />
                <Route path="/add" element={<Add token={token} />} />
                <Route path="/list" element={<List token={token} />} />
                <Route path="/orders" element={<Orders token={token} />} />
                <Route path="/edit/:id" element={<Edit token={token} />} />
                <Route path="/bulk-upload" element={<BulkUpload token={token} />} />
                <Route path="/user-analytics" element={<UserAnalytics token={token} />} />
                <Route path="/ai-insights" element={<AIInsights token={token} />} />
                <Route path="/admin-chat" element={<AdminChat token={token} />} />
                <Route path="/predictions" element={<Predictions token={token} />} />
                <Route path="/inventory-ai" element={<InventoryAI token={token} />} />
                <Route path="/admin-ai" element={<AdminAI token={token} />} />
                <Route path="/support" element={<Support token={token} />} />
                <Route path="/feedback" element={<Feedback token={token} />} />
                <Route path="/returns" element={<ReturnExchanges token={token} />} />
              </Routes>
            </ErrorBoundary>
          </div>
        </div>
      </div>
  )
}

export default App
