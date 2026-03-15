// src/pages/Collection.jsx
import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/frontend_assets/assets';
import Title from '../components/Title';
import ProductItem from '../components/ProductItem';
import { useTranslation } from 'react-i18next';

const Collection = () => {

  const { products, search, showSearch, searchResultIds, isSearchLoading, getFilteredProducts } = useContext(ShopContext);
  const [showFilter, setShowFilter] = useState(false);
  const [filterProducts, setFilterProducts] = useState([]);
  const [filters, setFilters] = useState({
    category: [],
    subCategory: [],
    color: [],
    fitType: [],
    fabric: [],
    style: [],
    occasion: []
  });
  const [sortType, setSortType] = useState('relavent');
  const [loading, setLoading] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    categories: true,
    types: true,
    attributes: false,
    vibe: false
  });

  const { t } = useTranslation();

  const toggleFilter = (key, value) => {
    setFilters(prev => {
      const current = prev[key];
      if (current.includes(value)) {
        return { ...prev, [key]: current.filter(item => item !== value) };
      } else {
        return { ...prev, [key]: [...current, value] };
      }
    });
  }

  const clearFilters = () => {
    setFilters({
      category: [],
      subCategory: [],
      color: [],
      fitType: [],
      fabric: [],
      style: [],
      occasion: []
    });
  }

  const toggleGroup = (group) => {
    setOpenGroups(prev => ({ ...prev, [group]: !prev[group] }));
  }

  const fetchFilteredData = async () => {
    setLoading(true);
    const params = {
      category: filters.category.join(','),
      subCategory: filters.subCategory.join(','),
      baseColor: filters.color.join(','),
      fitType: filters.fitType.join(','),
      fabric: filters.fabric.join(','),
      style: filters.style.join(','),
      occasion: filters.occasion.join(','),
      sort: sortType,
      limit: 40
    };

    const data = await getFilteredProducts(params);
    if (data.success) {
      setFilterProducts(data.products);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchFilteredData();
  }, [filters, sortType]);

  // Handle AI search or text search
  useEffect(() => {
    if ((search || (searchResultIds && searchResultIds.length > 0)) && products.length > 0) {
      let filtered = [...products];

      if (searchResultIds && searchResultIds.length > 0) {
        filtered = filtered.filter(p => searchResultIds.includes(p._id));
      } else if (search) {
        filtered = filtered.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
      }

      setFilterProducts(filtered);
    }
  }, [search, searchResultIds, products]);

  // Active filter keys for display
  const activeFilterList = Object.entries(filters).flatMap(([key, values]) =>
    values.map(val => ({ key, val }))
  );

  return (
    <div className='flex flex-col sm:flex-row gap-4 sm:gap-12 pt-10 border-t px-4 sm:px-8 lg:px-16'>

      {/* Filter Sidebar (Sticky on Desktop) */}
      <div className='min-w-64 sm:sticky sm:top-24 h-fit animate-fadeIn'>
        <div
          onClick={() => setShowFilter(!showFilter)}
          className='my-4 flex items-center justify-between cursor-pointer sm:cursor-default'
        >
          <p className='text-lg uppercase font-bold tracking-[0.2em] text-black'>
            {t('filters')}
          </p>
          <img className={`h-3 sm:hidden transition-transform duration-300 ${showFilter ? 'rotate-180' : ''}`} src={assets.dropdown_icon} alt="" />
        </div>

        {/* Filter Groups Container */}
        <div className={`flex flex-col gap-3 mt-4 ${showFilter ? '' : 'hidden'} sm:block transition-all duration-300`}>

          {/* Category Filter */}
          <div className='border-b border-gray-100 py-4'>
            <div onClick={() => toggleGroup('categories')} className='flex justify-between items-center cursor-pointer group'>
              <p className='text-xs font-bold uppercase tracking-widest text-gray-800 group-hover:text-black transition-colors'>{t('categories')}</p>
              <span className={`text-lg leading-none transition-transform duration-300 ${openGroups.categories ? 'rotate-45' : ''}`}>+</span>
            </div>
            {openGroups.categories && (
              <div className='flex flex-col gap-2.5 mt-4 text-[13px] text-gray-600 animate-fadeInUp'>
                {['Men', 'Women', 'Kids'].map(item => (
                  <label key={item} className='flex gap-3 items-center cursor-pointer hover:text-black transition-colors'>
                    <div className='relative flex items-center'>
                      <input className='sr-only peer' type="checkbox" value={item} checked={filters.category.includes(item)} onChange={() => toggleFilter('category', item)} />
                      <div className='w-4 h-4 border border-gray-300 rounded peer-checked:bg-black peer-checked:border-black transition-all'></div>
                      <svg className='absolute w-3 h-3 text-white hidden peer-checked:block left-0.5' fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <span className={`${filters.category.includes(item) ? 'font-bold text-black' : ''}`}>{t(item.toLowerCase()) || item}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* SubCategory Filter */}
          <div className='border-b border-gray-100 py-4'>
            <div onClick={() => toggleGroup('types')} className='flex justify-between items-center cursor-pointer group'>
              <p className='text-xs font-bold uppercase tracking-widest text-gray-800 group-hover:text-black transition-colors'>{t('types')}</p>
              <span className={`text-lg leading-none transition-transform duration-300 ${openGroups.types ? 'rotate-45' : ''}`}>+</span>
            </div>
            {openGroups.types && (
              <div className='flex flex-col gap-2.5 mt-4 text-[13px] text-gray-600 animate-fadeInUp'>
                {['Topwear', 'Bottomwear', 'Winterwear'].map(item => (
                  <label key={item} className='flex gap-3 items-center cursor-pointer hover:text-black transition-colors'>
                    <div className='relative flex items-center'>
                      <input className='sr-only peer' type="checkbox" value={item} checked={filters.subCategory.includes(item)} onChange={() => toggleFilter('subCategory', item)} />
                      <div className='w-4 h-4 border border-gray-300 rounded peer-checked:bg-black peer-checked:border-black transition-all'></div>
                      <svg className='absolute w-3 h-3 text-white hidden peer-checked:block left-0.5' fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <span className={`${filters.subCategory.includes(item) ? 'font-bold text-black' : ''}`}>{t(item.toLowerCase()) || item}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Color & Fabric Group */}
          <div className='border-b border-gray-100 py-4'>
            <div onClick={() => toggleGroup('attributes')} className='flex justify-between items-center cursor-pointer group'>
              <p className='text-xs font-bold uppercase tracking-widest text-gray-800 group-hover:text-black transition-colors'>{t('attributes')}</p>
              <span className={`text-lg leading-none transition-transform duration-300 ${openGroups.attributes ? 'rotate-45' : ''}`}>+</span>
            </div>
            {openGroups.attributes && (
              <div className='flex flex-col gap-5 mt-4 animate-fadeInUp'>
                <div>
                  <p className='text-[10px] uppercase font-bold text-gray-400 mb-3 tracking-widest'>Color Palette</p>
                  <div className='flex flex-wrap gap-1.5'>
                    {['Black', 'White', 'Blue', 'Red', 'Green', 'Neutral'].map(color => (
                      <button
                        key={color}
                        onClick={() => toggleFilter('color', color)}
                        className={`px-3 py-1 text-[11px] rounded transition-all truncate min-w-[50px] ${filters.color.includes(color) ? 'bg-black text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className='text-[10px] uppercase font-bold text-gray-400 mb-3 tracking-widest'>Fabric</p>
                  <div className='grid grid-cols-2 gap-2'>
                    {['Cotton', 'Denim', 'Linen', 'Wool', 'Silk'].map(item => (
                      <button
                        key={item}
                        onClick={() => toggleFilter('fabric', item)}
                        className={`px-2 py-1.5 text-[11px] text-left border rounded transition-all ${filters.fabric.includes(item) ? 'bg-black text-white border-black' : 'bg-white text-gray-500 border-gray-100 hover:border-gray-300'}`}
                      >
                        {t(item.toLowerCase()) || item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Vibe Group */}
          <div className='border-b border-gray-100 py-4'>
            <div onClick={() => toggleGroup('vibe')} className='flex justify-between items-center cursor-pointer group'>
              <p className='text-xs font-bold uppercase tracking-widest text-gray-800 group-hover:text-black transition-colors'>{t('the_vibe')}</p>
              <span className={`text-lg leading-none transition-transform duration-300 ${openGroups.vibe ? 'rotate-45' : ''}`}>+</span>
            </div>
            {openGroups.vibe && (
              <div className='flex flex-col gap-4 mt-4 animate-fadeInUp'>
                <div className='flex flex-wrap gap-2'>
                  {['Streetwear', 'Casual', 'Formal', 'Ethnic'].map(item => (
                    <button
                      key={item}
                      onClick={() => toggleFilter('style', item)}
                      className={`px-3 py-1 text-[11px] border-b-2 transition-all ${filters.style.includes(item) ? 'border-black text-black font-bold' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                    >
                      {t(item.toLowerCase()) || item}
                    </button>
                  ))}
                </div>
                <div className='bg-gray-50 p-3 rounded-lg'>
                  <p className='text-[10px] uppercase font-bold text-gray-400 mb-2'>Occasion</p>
                  <div className='flex flex-col gap-2 text-[11px]'>
                    {['Office', 'Party', 'Gym', 'Daily'].map(item => (
                      <label key={item} className='flex gap-2 items-center cursor-pointer hover:font-bold transition-all'>
                        <input type="checkbox" className='accent-black' checked={filters.occasion.includes(item)} onChange={() => toggleFilter('occasion', item)} /> {t(item.toLowerCase()) || item}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={clearFilters}
            className='mt-6 text-[10px] uppercase font-bold text-rose-500 hover:text-rose-700 tracking-widest flex items-center gap-2 transition-colors'
          >
            <span className='w-4 h-px bg-rose-200'></span>
            {t('reset_all')}
          </button>

        </div>
      </div>

      {/* Main Content Area */}
      <div className='flex-1'>

        {/* Top Header Bar */}
        <div className='flex flex-col md:flex-row justify-between items-end md:items-center py-6 gap-4 border-b border-gray-50 mb-8 sticky top-0 bg-white z-10'>
          <div className='animate-fadeIn'>
            <div className='flex items-center gap-2'>
              <h1 className='text-3xl font-light text-gray-900 tracking-tight'>
                {t('all')} <span className='font-bold text-black'>{t('collections').toUpperCase()}</span>
              </h1>
              <div className='h-1 w-12 bg-black mt-2'></div>
            </div>
            <p className='text-xs text-gray-400 font-medium mt-2 flex items-center gap-1.5 uppercase tracking-widest'>
              <span className='w-2 h-2 rounded-full bg-green-400 animate-pulse'></span>
              {filterProducts.length} results found
            </p>
          </div>

          <div className='flex items-center gap-2 w-full md:w-auto overflow-hidden'>
            <div className='relative w-full md:w-72 group'>
              <select onChange={(e) => setSortType(e.target.value)} className='appearance-none w-full bg-white border border-gray-200 text-black text-xs font-bold px-5 py-3 rounded-full focus:ring-1 focus:ring-black focus:border-black outline-none transition-all cursor-pointer shadow-sm hover:shadow-md'>
                <option value="relavent">{t('sort_default').toUpperCase()}</option>
                <option value="low-high">{t('sort_low_high').toUpperCase()}</option>
                <option value="high-low">{t('sort_high_low').toUpperCase()}</option>
                <option value="trending">🔥 TRENDING NOW</option>
                <option value="popular">🤖 AI RECOMMENDATIONS</option>
              </select>
              <div className='absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none group-hover:translate-x-1 transition-transform'>
                <img src={assets.dropdown_icon} className='w-2 h-auto opacity-50' alt="" />
              </div>
            </div>
          </div>
        </div>

        {/* Active Filter Hub */}
        {activeFilterList.length > 0 && (
          <div className='flex flex-wrap items-center gap-2 mb-8 animate-fadeInUp'>
            <p className='text-[10px] font-bold text-gray-400 uppercase tracking-widest mr-2'>Active:</p>
            {activeFilterList.map(({ key, val }, index) => (
              <div key={index} className='flex items-center gap-2 bg-gray-900 text-white px-3 py-1.5 rounded-full text-[10px] font-bold tracking-tighter hover:bg-black transition-all group'>
                <span className='opacity-50'>{key}</span>
                <span>{val}</span>
                <button onClick={() => toggleFilter(key, val)} className='hover:scale-125 transition-transform'>
                  <img src={assets.cross_icon} className='w-1.5 invert' alt="" />
                </button>
              </div>
            ))}
            <button onClick={clearFilters} className='text-[10px] font-bold text-black border-b border-black ml-4 hover:opacity-50 transition-all'>RESET ALL</button>
          </div>
        )}

        {/* Product Grid System */}
        <div className='min-h-[60vh]'>
          {loading ? (
            <div className='grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12 animate-pulse'>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className='space-y-4'>
                  <div className='aspect-[4/5] bg-gray-50 rounded-2xl'></div>
                  <div className='h-4 w-3/4 bg-gray-50 rounded'></div>
                  <div className='h-4 w-1/4 bg-gray-50 rounded'></div>
                </div>
              ))}
            </div>
          ) : filterProducts.length > 0 ? (
            <div className='grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12 animate-fadeInUp'>
              {filterProducts.map((item, index) => (
                <ProductItem
                  key={index}
                  name={item.name}
                  id={item._id}
                  price={item.price}
                  image={item.images}
                />
              ))}
            </div>
          ) : (
            <div className='flex flex-col items-center justify-center py-32 text-center animate-fadeIn'>
              <div className='w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6'>
                <img src={assets.cart_icon} className='w-8 opacity-10' alt="" />
              </div>
              <h3 className='text-2xl font-light text-gray-800'>Silence In The Collection</h3>
              <p className='text-gray-400 text-sm mt-3 font-medium tracking-wide'>We couldn't find any premium pieces matching your criteria.</p>
              <button onClick={clearFilters} className='mt-10 bg-black text-white px-10 py-4 text-xs font-bold uppercase tracking-[0.2em] rounded-full hover:scale-105 active:scale-95 transition-all shadow-xl shadow-black/10'>
                Discover Everything
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Collection;
