// src/components/SearchBar.jsx
import React, { useContext, useRef, useEffect } from "react";
import { ShopContext } from "../context/ShopContext";
import { useNavigate } from "react-router-dom";
import { assets } from "../assets/frontend_assets/assets";

const SearchBar = () => {
  const { search, setSearch, setShowSearch } = useContext(ShopContext);
  const navigate = useNavigate();
  const barRef = useRef();

  // Close the search bar when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (barRef.current && !barRef.current.contains(e.target)) {
        setShowSearch(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [setShowSearch]);

  // Handle submit on Enter
  const handleSubmit = (e) => {
    e.preventDefault();
    if (search.trim().length > 0) {
      navigate(`/collection?search=${search.trim()}`);
    }
    setShowSearch(false);
  };

  return (
    <div className="w-full mb-6 px-0 sm:px-0">
      <form
        onSubmit={handleSubmit}
        ref={barRef}
        className="max-w-4xl mx-auto flex items-center bg-white rounded-xl shadow-md border border-gray-200 px-4 py-3
                   hover:shadow-pink-200/50 transition-shadow duration-300"
      >
        {/* Search Icon */}
        <img
          src={assets.search_icon}
          alt="Search"
          className="w-5 h-5 mr-3 text-gray-400"
        />

        {/* Input Field */}
            <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
                placeholder="Search products..."
                className="w-full text-gray-700 placeholder-gray-400 text-sm outline-none
                            focus:border-rose-500 focus:ring-rose-500 focus:ring-[0.5px] 
                            rounded-lg px-3 py-2 transition"
        />



        {/* Clear Button */}
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="ml-3 text-gray-400 hover:text-rose-600 transition-colors"
          >
            ✕
          </button>
        )}
      </form>
    </div>
  );
};

export default SearchBar;
