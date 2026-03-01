// src/components/SearchBar.jsx
import React, { useContext, useRef, useEffect } from "react";
import { ShopContext } from "../context/ShopContext";
import { useNavigate } from "react-router-dom";
import { assets } from "../assets/frontend_assets/assets";
import { useTranslation } from 'react-i18next';

import { semanticSearch } from '../utils/aiSearch';

const SearchBar = () => {
  const { search, setSearch, showSearch, setShowSearch, setSearchResultIds, setIsSearchLoading } = useContext(ShopContext);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const barRef = useRef();
  const inputRef = useRef();

  // Handle focus when shown
  useEffect(() => {
    if (showSearch) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [showSearch]);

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

  // Handle input change
  const handleInput = (e) => {
    setSearch(e.target.value);
    setSearchResultIds(null); // Reset AI search on typing
  };

  // Handle submit on Enter
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (search.trim().length > 0) {
      setShowSearch(false);
      navigate('/collection');

      setIsSearchLoading(true);
      const result = await semanticSearch(search.trim());
      console.log("AI Search Result:", result); // Debug

      if (result.success && result.products) {
        const ids = result.products.map(p => p._id);
        setSearchResultIds(ids);
      } else {
        console.log("Fallback to text search");
        setSearchResultIds(null);
      }
      setIsSearchLoading(false);
    }
  };

  return showSearch ? (
    <div className="w-full mb-6 px-4 sm:px-0 animate-fadeIn relative z-[999]">
      <form
        onSubmit={handleSubmit}
        ref={barRef}
        className="max-w-4xl mx-auto flex items-center bg-white rounded-xl shadow-md border border-gray-200 px-4 py-3
                   hover:shadow-pink-200/50 transition-shadow duration-300"
      >
        {/* Search Icon */}
        <img
          src={assets.search_icon}
          alt={t('search')}
          className="w-5 h-5 mr-3 text-gray-400"
        />

        {/* Input Field */}
        <input
          ref={inputRef}
          type="text"
          value={search}
          onChange={handleInput}
          placeholder={t('search_placeholder')}
          className="w-full text-gray-700 placeholder-gray-400 text-sm outline-none
                            focus:border-rose-500 focus:ring-rose-500 focus:ring-[0.5px] 
                            rounded-lg px-3 py-2 transition"
        />

        {/* Clear Button */}
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="ml-3 text-gray-400 hover:text-rose-600 transition-colors px-2"
          >
            ✕
          </button>
        )}
      </form>
    </div>
  ) : null;
};

export default SearchBar;
