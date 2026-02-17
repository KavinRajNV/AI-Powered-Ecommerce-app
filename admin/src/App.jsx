import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Login from './components/Login'
import Add from './pages/Add'
import List from './pages/List'
import Orders from './pages/Orders'
import Edit from './pages/Edit'
import BulkUpload from './pages/BulkUpload'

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
            <Routes>
              <Route path="/" element={<Add token={token} />} />
              <Route path="/add" element={<Add token={token} />} />
              <Route path="/list" element={<List token={token} />} />
              <Route path="/orders" element={<Orders token={token} />} />
              <Route path="/edit/:id" element={<Edit token={token} />} />
              <Route path="/bulk-upload" element={<BulkUpload token={token} />} />
            </Routes>
          </div>
        </div>
      </div>
  )
}

export default App
