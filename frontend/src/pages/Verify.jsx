import React, { useEffect, useContext } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'
import { toast } from 'react-toastify'
import Title from '../components/Title'

const Verify = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { backendUrl, token } = useContext(ShopContext)

  const paymentId = searchParams.get('payment_id')
  const orderId = searchParams.get('order_id')
  const status = searchParams.get('status')

  useEffect(() => {
    // If no payment parameters, redirect to orders
    if (!paymentId && !orderId) {
      navigate('/orders')
      return
    }

    // Show status message
    if (status === 'success') {
      toast.success('Payment verified successfully!', {
        position: "top-center",
        autoClose: 2000,
      })
      // Redirect to orders after 2 seconds
      setTimeout(() => {
        navigate('/orders')
      }, 2000)
    } else if (status === 'failed') {
      toast.error('Payment failed. Please try again.', {
        position: "top-center",
        autoClose: 2000,
      })
      setTimeout(() => {
        navigate('/placeorder')
      }, 2000)
    }
  }, [paymentId, orderId, status, navigate])

  return (
    <div className="px-4 sm:px-8 lg:px-16 my-10">
      <Title text1="Payment" text2="Verification" />
      
      <div className="max-w-md mx-auto mt-10 p-8 bg-white rounded-xl shadow-md text-center">
        {status === 'success' ? (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
            <p className="text-gray-600 mb-4">Your order has been placed successfully.</p>
            <p className="text-sm text-gray-500">Redirecting to orders...</p>
          </>
        ) : status === 'failed' ? (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Failed</h2>
            <p className="text-gray-600 mb-4">Your payment could not be processed. Please try again.</p>
            <p className="text-sm text-gray-500">Redirecting to checkout...</p>
          </>
        ) : (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto mb-4"></div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Verifying Payment...</h2>
            <p className="text-gray-600">Please wait while we verify your payment.</p>
          </>
        )}
      </div>
    </div>
  )
}

export default Verify
