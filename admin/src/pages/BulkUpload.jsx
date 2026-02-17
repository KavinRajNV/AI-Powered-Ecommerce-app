import React, { useState } from 'react'
import axios from 'axios'
import { backendUrl } from '../config'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'

const BulkUpload = ({ token }) => {
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [uploadStatus, setUploadStatus] = useState(null) // null, 'success', 'error'
    const [message, setMessage] = useState('')

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0]
        if (selectedFile && selectedFile.type !== 'text/csv') {
            toast.error('Please upload a CSV file')
            setFile(null)
            return
        }
        setFile(selectedFile)
        setUploadStatus(null)
        setMessage('')
    }

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        if (!file) {
            toast.error('Please select a file first')
            return
        }

        setLoading(true)
        const formData = new FormData()
        formData.append('file', file)

        try {
            const response = await axios.post(
                `${backendUrl}/api/product/bulk-upload`,
                formData,
                { headers: { token } }
            )

            if (response.data.success) {
                setUploadStatus('success')
                setMessage(`Uploaded ${response.data.count} products successfully.`)
                toast.success(response.data.message)
                setFile(null)
                // Reset file input manually if needed, simplified here
            } else {
                setUploadStatus('error')
                setMessage(response.data.message)
                toast.error(response.data.message)
            }
        } catch (error) {
            console.error(error)
            setUploadStatus('error')
            setMessage(error.message)
            toast.error('Upload failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto p-4 sm:p-8 bg-white shadow-sm rounded-xl">
            <div className="flex flex-col gap-2">
                <h1 className="text-2xl font-bold text-gray-800">Bulk Upload Products</h1>
                <p className="text-gray-500 text-sm">Upload a CSV file to add multiple products at once.</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="font-semibold text-gray-700 mb-2">CSV Format Required:</h3>
                <code className="text-xs text-gray-600 block bg-white p-2 rounded border border-gray-300 overflow-x-auto">
                    name,description,category,subCategory,price,sizes,bestseller
                </code>
                <p className="text-xs text-gray-500 mt-2">
                    Example: Women Round Neck Cotton Top,"Lightweight cotton top",Women,Topwear,1030,"s,m,l",true
                </p>
            </div>

            <form onSubmit={onSubmitHandler} className="flex flex-col gap-6">

                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-700">Select CSV File</label>
                    <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-8 hover:bg-gray-50 transition-colors text-center cursor-pointer">
                        <input
                            type="file"
                            onChange={handleFileChange}
                            accept=".csv"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="flex flex-col items-center gap-2 pointer-events-none">
                            <img src={assets.upload_area} className="w-12 h-12 opacity-40 mb-2" alt="" />
                            {file ? (
                                <p className="text-sm font-medium text-rose-600 truncate max-w-xs">{file.name}</p>
                            ) : (
                                <>
                                    <p className="text-sm font-medium text-gray-600">Click to upload or drag and drop</p>
                                    <p className="text-xs text-gray-400">CSV files only</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading || !file}
                    className={`w-full py-3 px-4 rounded-lg text-white font-medium transition-colors
                ${loading || !file
                            ? 'bg-gray-300 cursor-not-allowed'
                            : 'bg-black hover:bg-gray-800'
                        }`}
                >
                    {loading ? 'Uploading...' : 'Upload Products'}
                </button>
            </form>

            {/* Status Messages */}
            {uploadStatus === 'success' && (
                <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center gap-3 border border-green-200">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                    <p className="font-medium">{message}</p>
                </div>
            )}

            {uploadStatus === 'error' && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-3 border border-red-200">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    <p className="font-medium">{message}</p>
                </div>
            )}

        </div>
    )
}

export default BulkUpload
