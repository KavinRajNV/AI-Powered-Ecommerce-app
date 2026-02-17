import React, { useState } from 'react'
import axios from 'axios'
import { assets } from '../assets/assets'
import { backendUrl } from '../config'
import { toast } from 'react-toastify'

const Add = ({ token }) => {

  const [image1, setImage1] = useState(false)
  const [image2, setImage2] = useState(false)
  const [image3, setImage3] = useState(false)
  const [image4, setImage4] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('Men')
  const [subCategory, setSubCategory] = useState('Topwear')
  const [bestseller, setBestseller] = useState(false)
  const [sizes, setSizes] = useState([])
  const [loading, setLoading] = useState(false)

  // Toggle size
  const toggleSize = (size) => {
    setSizes(prev =>
      prev.includes(size)
        ? prev.filter(item => item !== size)
        : [...prev, size]
    )
  }

  // Reset form completely
  const resetForm = () => {
    setName('')
    setDescription('')
    setPrice('')
    setCategory('Men')
    setSubCategory('Topwear')
    setSizes([])
    setBestseller(false)
    setImage1(false)
    setImage2(false)
    setImage3(false)
    setImage4(false)
  }

  // Submit
  const onSubmitHandler = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const formData = new FormData()

      formData.append('name', name)
      formData.append('description', description)
      formData.append('price', price)
      formData.append('category', category)
      formData.append('subCategory', subCategory)
      formData.append('bestseller', bestseller)
      formData.append('sizes', JSON.stringify(sizes))

      image1 && formData.append('image1', image1)
      image2 && formData.append('image2', image2)
      image3 && formData.append('image3', image3)
      image4 && formData.append('image4', image4)

      const response = await axios.post(
        backendUrl + '/api/product/add',
        formData,
        { headers: { token } }
      )

      if (response.data.success) {
        toast.success('Product added successfully')
        resetForm()
      } else {
        toast.error(response.data.message)
      }

    } catch (error) {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto bg-white p-4 sm:p-6 rounded-xl shadow-sm">

      <h1 className="text-2xl font-semibold text-gray-700 mb-6">
        Add Product
      </h1>

      <form onSubmit={onSubmitHandler} className="space-y-8">

        {/* Upload Images */}
        <div>
          <p className="text-gray-700 mb-3 font-medium">Upload Images</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[image1, image2, image3, image4].map((img, index) => (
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
                  src={img ? URL.createObjectURL(img) : assets.upload_area}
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
                      if (index === 0) setImage1(false)
                      if (index === 1) setImage2(false)
                      if (index === 2) setImage3(false)
                      if (index === 3) setImage4(false)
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
                    if (!file) return
                    if (index === 0) setImage1(file)
                    if (index === 1) setImage2(file)
                    if (index === 2) setImage3(file)
                    if (index === 3) setImage4(file)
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

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="
            w-full sm:w-auto px-8 py-3
            bg-rose-600 text-white rounded-xl
            hover:bg-rose-700 active:scale-95
            transition font-medium shadow-md
            disabled:opacity-60 disabled:cursor-not-allowed
          "
        >
          {loading ? 'ADDING...' : 'ADD PRODUCT'}
        </button>

      </form>
    </div>
  )
}

export default Add
