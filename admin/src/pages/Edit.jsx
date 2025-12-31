import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { assets } from '../assets/assets'
import { backendUrl } from '../App'
import { toast } from 'react-toastify'

const Edit = ({ token }) => {
  const { id } = useParams()
  const navigate = useNavigate()

  const [image1, setImage1] = useState(null)
  const [image2, setImage2] = useState(null)
  const [image3, setImage3] = useState(null)
  const [image4, setImage4] = useState(null)
  const [image1File, setImage1File] = useState(false)
  const [image2File, setImage2File] = useState(false)
  const [image3File, setImage3File] = useState(false)
  const [image4File, setImage4File] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('Men')
  const [subCategory, setSubCategory] = useState('Topwear')
  const [bestseller, setBestseller] = useState(false)
  const [sizes, setSizes] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setFetching(true)
        const response = await axios.post(
          backendUrl + '/api/product/single',
          { productId: id }
        )

        if (response.data.success && response.data.product) {
          const product = response.data.product
          setName(product.name || '')
          setDescription(product.description || '')
          setPrice(product.price?.toString() || '')
          setCategory(product.category || 'Men')
          setSubCategory(product.subCategory || 'Topwear')
          setBestseller(product.bestseller || false)
          setSizes(product.sizes || [])

          // Set existing images
          if (product.images && Array.isArray(product.images)) {
            if (product.images[0]) setImage1(product.images[0])
            if (product.images[1]) setImage2(product.images[1])
            if (product.images[2]) setImage3(product.images[2])
            if (product.images[3]) setImage4(product.images[3])
          }
        } else {
          toast.error('Product not found')
          navigate('/list')
        }
      } catch (error) {
        console.error('Error fetching product:', error)
        toast.error('Failed to load product')
        navigate('/list')
      } finally {
        setFetching(false)
      }
    }

    if (id) {
      fetchProduct()
    }
  }, [id, navigate])

  // Toggle size
  const toggleSize = (size) => {
    setSizes(prev =>
      prev.includes(size)
        ? prev.filter(item => item !== size)
        : [...prev, size]
    )
  }

  // Handle image change
  const handleImageChange = (index, file) => {
    if (!file) return
    
    if (index === 0) {
      setImage1(URL.createObjectURL(file))
      setImage1File(file)
    } else if (index === 1) {
      setImage2(URL.createObjectURL(file))
      setImage2File(file)
    } else if (index === 2) {
      setImage3(URL.createObjectURL(file))
      setImage3File(file)
    } else if (index === 3) {
      setImage4(URL.createObjectURL(file))
      setImage4File(file)
    }
  }

  // Remove image
  const removeImage = (index) => {
    if (index === 0) {
      setImage1(null)
      setImage1File(false)
    } else if (index === 1) {
      setImage2(null)
      setImage2File(false)
    } else if (index === 2) {
      setImage3(null)
      setImage3File(false)
    } else if (index === 3) {
      setImage4(null)
      setImage4File(false)
    }
  }

  // Submit
  const onSubmitHandler = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const formData = new FormData()

      formData.append('productId', id)
      formData.append('name', name)
      formData.append('description', description)
      formData.append('price', price)
      formData.append('category', category)
      formData.append('subCategory', subCategory)
      formData.append('bestseller', bestseller)
      formData.append('sizes', JSON.stringify(sizes))

      // Only append new image files
      if (image1File) formData.append('image1', image1File)
      if (image2File) formData.append('image2', image2File)
      if (image3File) formData.append('image3', image3File)
      if (image4File) formData.append('image4', image4File)

      const response = await axios.post(
        backendUrl + '/api/product/edit',
        formData,
        { 
          headers: { 
            token,
            'Content-Type': 'multipart/form-data'
          } 
        }
      )

      if (response.data.success) {
        toast.success('Product updated successfully')
        navigate('/list')
      } else {
        toast.error(response.data.message)
      }

    } catch (error) {
      console.error('Error updating product:', error)
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  // Cancel handler
  const handleCancel = () => {
    navigate('/list')
  }

  if (fetching) {
    return (
      <div className="max-w-5xl mx-auto bg-white p-4 sm:p-6 rounded-xl shadow-sm">
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto bg-white p-4 sm:p-6 rounded-xl shadow-sm">

      <h1 className="text-2xl font-semibold text-gray-700 mb-6">
        Edit Product
      </h1>

      <form onSubmit={onSubmitHandler} className="space-y-8">

        {/* Upload Images */}
        <div>
          <p className="text-gray-700 mb-3 font-medium">Upload Images</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { img: image1, file: image1File, index: 0 },
              { img: image2, file: image2File, index: 1 },
              { img: image3, file: image3File, index: 2 },
              { img: image4, file: image4File, index: 3 }
            ].map(({ img, index }) => (
              <label
                key={index}
                htmlFor={`image${index + 1}`}
                className="
                  relative aspect-square rounded-xl
                  border-2 border-dashed border-gray-300
                  cursor-pointer overflow-hidden
                  transition-all duration-200
                  hover:border-rose-600
                  hover:shadow-[0_0_0_3px_rgba(244,63,94,0.15)]
                "
              >
                <img
                  src={img || assets.upload_area}
                  alt="upload"
                  className="w-full h-full object-cover"
                />

                {/* Cross icon to remove image */}
                {img && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      removeImage(index)
                    }}
                    className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition shadow-lg z-10"
                  >
                    <img src={assets.cross_icon} alt="remove" className="w-4 h-4" />
                  </button>
                )}

                <input
                  type="file"
                  id={`image${index + 1}`}
                  hidden
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (file) {
                      handleImageChange(index, file)
                    }
                  }}
                />
              </label>
            ))}
          </div>
        </div>

        {/* Product Name */}
        <div>
          <p className="text-gray-700 mb-1 font-medium">Product Name</p>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded-xl px-4 py-2 focus:ring-2 focus:ring-rose-600 transition"
            placeholder="Product name"
            required
          />
        </div>

        {/* Product Description */}
        <div>
          <p className="text-gray-700 mb-1 font-medium">Product Description</p>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded-xl px-4 py-2 focus:ring-2 focus:ring-rose-600 transition"
            placeholder="Product description"
            rows="4"
            required
          />
        </div>

        {/* Category & Subcategory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-gray-700 mb-1 font-medium">Category</p>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border rounded-xl px-4 py-2 focus:ring-2 focus:ring-rose-600 transition"
            >
              <option>Men</option>
              <option>Women</option>
              <option>Kids</option>
            </select>
          </div>

          <div>
            <p className="text-gray-700 mb-1 font-medium">Sub Category</p>
            <select
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="w-full border rounded-xl px-4 py-2 focus:ring-2 focus:ring-rose-600 transition"
            >
              <option>Topwear</option>
              <option>Bottomwear</option>
              <option>Winterwear</option>
            </select>
          </div>
        </div>

        {/* Price */}
        <div>
          <p className="text-gray-700 mb-1 font-medium">Product Price (₹)</p>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full border rounded-xl px-4 py-2 focus:ring-2 focus:ring-rose-600 transition"
            placeholder="Price in rupees"
            required
          />
        </div>

        {/* Sizes */}
        <div>
          <p className="text-gray-700 mb-3 font-medium">Product Sizes</p>
          <div className="flex flex-wrap gap-3">
            {['S', 'M', 'L', 'XL', 'XXL'].map(size => (
              <div
                key={size}
                onClick={() => toggleSize(size)}
                className={`
                  px-5 py-2 rounded-xl cursor-pointer border
                  transition select-none
                  ${sizes.includes(size)
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'text-gray-600 hover:border-rose-600 hover:text-rose-600'}
                `}
              >
                {size}
              </div>
            ))}
          </div>
        </div>

        {/* Bestseller */}
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={bestseller}
            onChange={() => setBestseller(!bestseller)}
            className="accent-rose-600 w-4 h-4"
          />
          <p className="text-gray-700 font-medium">Add to Bestseller</p>
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={handleCancel}
            className="
              px-8 py-3
              bg-gray-200 text-gray-700 rounded-xl
              hover:bg-gray-300 active:scale-95
              transition font-medium shadow-md
            "
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="
              px-8 py-3
              bg-rose-600 text-white rounded-xl
              hover:bg-rose-700 active:scale-95
              transition font-medium shadow-md
              disabled:opacity-60 disabled:cursor-not-allowed
            "
          >
            {loading ? 'UPDATING...' : 'Save Changes'}
          </button>
        </div>

      </form>
    </div>
  )
}

export default Edit

