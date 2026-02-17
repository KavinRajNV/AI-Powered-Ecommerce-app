import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import ProductItem from "../components/ProductItem";
import Title from "../components/Title";
import SearchBar from "../components/SearchBar";
import { useLocation } from "react-router-dom";

const Collection = () => {
  const { products, showSearch, setShowSearch, search, searchResultIds, isSearchLoading } = useContext(ShopContext);
  const location = useLocation();

  // Open popup search when coming from Navbar
  useEffect(() => {
    if (location.state?.openSearch) {
      setShowSearch(true);
    }
  }, [location, setShowSearch]);

  // MULTI FILTER STATES  
  const [categoryFilters, setCategoryFilters] = useState([]);
  const [typeFilters, setTypeFilters] = useState([]);
  const [sortOption, setSortOption] = useState("default");
  const [filteredProducts, setFilteredProducts] = useState([]);

  // CATEGORY OPTIONS
  const categories = ["Men", "Women", "Kids"];

  // TYPE OPTIONS
  const types = ["Topwear", "Bottomwear", "Winterwear"];

  // HANDLE CATEGORY CHECKBOX
  const toggleCategory = (value) => {
    setCategoryFilters((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  // HANDLE TYPE CHECKBOX
  const toggleType = (value) => {
    setTypeFilters((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  // LOAD MORE STATE
  const [visibleCount, setVisibleCount] = useState(20);

  // LOGIC TO RESET VISIBLE COUNT ON FILTER CHANGE
  useEffect(() => {
    setVisibleCount(20);
  }, [categoryFilters, typeFilters, sortOption, search, products]);

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 20);
    // Optional: Smooth scroll slightly down
    setTimeout(() => {
      window.scrollBy({ top: 200, behavior: 'smooth' });
    }, 100);
  };

  // FILTER + SORT LOGIC
  useEffect(() => {
    let list = [...products];

    // CATEGORY FILTER
    if (categoryFilters.length > 0) {
      list = list.filter((item) => categoryFilters.includes(item.category));
    }

    // TYPE FILTER
    if (typeFilters.length > 0) {
      list = list.filter((item) => typeFilters.includes(item.subCategory));
    }

    // SEARCH FILTER (AI or Text)
    if (searchResultIds && searchResultIds.length > 0) {
      // AI Search: Keep only products returned by API
      list = list.filter(item => searchResultIds.includes(item._id));

      // Optional: Preserve order from API (if list filter changes order)
      // Sorting by index in searchResultIds
      list.sort((a, b) => {
        return searchResultIds.indexOf(a._id) - searchResultIds.indexOf(b._id);
      });

    } else if (search.trim().length > 0) {
      // Text Fallback
      const query = search.trim().toLowerCase();
      list = list.filter((item) => item.name.toLowerCase().includes(query));
    }

    // SORTING (Only applying if not Default sort, or if we want to override AI sort)
    // If AI search is active and sort is default, we might want to keep AI relevance
    if (sortOption !== "default") {
      if (sortOption === "low-high") {
        list.sort((a, b) => a.price - b.price);
      } else if (sortOption === "high-low") {
        list.sort((a, b) => b.price - a.price);
      }
    }

    setFilteredProducts(list);
  }, [products, categoryFilters, typeFilters, sortOption, search, searchResultIds]);

  return (
    <div className="px-4 sm:px-8 lg:px-16 my-10">

      {/* ------------------ SEARCH BAR UNDER NAVBAR ------------------ */}
      {showSearch && <SearchBar />}

      <div className="grid grid-cols-1 lg:grid-cols-[250px_auto] gap-10">

        {/* ---------------- LEFT SIDEBAR FILTERS ---------------- */}
        <div className="space-y-8 h-fit">

          {/* CATEGORY FILTER */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Categories</h3>
            <div className="space-y-2">
              {categories.map((cat) => (
                <label key={cat} className="flex items-center gap-2 text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={categoryFilters.includes(cat)}
                    onChange={() => toggleCategory(cat)}
                    className="w-4 h-4 accent-rose-600"
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>
          </div>

          {/* TYPE FILTER */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Types</h3>
            <div className="space-y-2">
              {types.map((type) => (
                <label key={type} className="flex items-center gap-2 text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={typeFilters.includes(type)}
                    onChange={() => toggleType(type)}
                    className="w-4 h-4 accent-rose-600"
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </div>

        </div>

        {/* ---------------- RIGHT CONTENT AREA ---------------- */}
        <div>

          {/* TITLE + SORTING */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
            <div>
              <Title text1="ALL" text2="COLLECTIONS" />
              <p className="text-gray-600 text-sm mt-1">
                Explore our full range of premium products made just for you.
              </p>
            </div>

            {/* Sorting */}
            <select
              className="border border-gray-300 rounded-md px-3 py-2 text-sm mt-4 sm:mt-0 hover:border-rose-600 transition"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              <option value="default">Sort By: Default</option>
              <option value="low-high">Price: Low → High</option>
              <option value="high-low">Price: High → Low</option>
            </select>
          </div>

          {/* PRODUCTS GRID */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">

            {/* Loading Indicator */}
            {isSearchLoading ? (
              <div className="col-span-full flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500"></div>
                <p className="ml-4 text-gray-500">Searching with AI...</p>
              </div>
            ) : (
              filteredProducts.map((item) => (
                <ProductItem
                  key={item._id}
                  id={item._id}
                  image={item.images}
                  name={item.name}
                  price={item.price}
                />
              ))
            )}
          </div>
          {/* End Grid */}

        </div>
      </div>
    </div>
  );
};

export default Collection;
