/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, Grid, List, Check, RotateCcw, X, Eye, Star, ArrowUpDown } from 'lucide-react';
import { Product, Category, Brand } from '../types';
import ProductCard from './ProductCard';

interface PLPProps {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  wishlist: string[];
  onToggleWishlist: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  onAddToCart: (p: Product, qty: number, color?: string, size?: string) => void;
  searchQuery: string;
}

export default function PLP({
  products,
  categories,
  brands,
  wishlist,
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
  searchQuery
}: PLPProps) {
  // Filters State
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<number>(10000); // max price cap
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Quick view helper quantities
  const [quickQty, setQuickQty] = useState<number>(1);
  const [quickColor, setQuickColor] = useState<string>('');
  const [quickSize, setQuickSize] = useState<string>('');

  const itemsPerPage = 6;

  // Colors and sizes vocabulary gathered from pre-seeded listings
  const allColors = ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Anthracite Black', 'Heather Gray', 'Midnight Black', 'Platinum Silver', 'Carbon Black', 'Oystersteel Black'];
  const allSizes = ['128GB', '256GB', '512GB', '1TB', '8', '9', '10', '11', '12', 'S', 'M', 'L', 'XL', 'Standard 49mm', '41mm Case'];

  // Apply search query and filters
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        p => p.name.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(p => p.categoryId === selectedCategory);
    }

    // Brand filter
    if (selectedBrand !== 'all') {
      result = result.filter(p => p.brandId === selectedBrand);
    }

    // Price range
    result = result.filter(p => p.price <= priceRange);

    // Rating
    if (minRating > 0) {
      result = result.filter(p => p.rating >= minRating);
    }

    // Color
    if (selectedColor !== 'all') {
      result = result.filter(p => p.colors && p.colors.includes(selectedColor));
    }

    // Size
    if (selectedSize !== 'all') {
      result = result.filter(p => p.sizes && p.sizes.includes(selectedSize));
    }

    // Sort order
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, searchQuery, selectedCategory, selectedBrand, priceRange, minRating, selectedColor, selectedSize, sortBy]);

  // Paginated chunk
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage]);

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedBrand('all');
    setPriceRange(10000);
    setMinRating(0);
    setSelectedColor('all');
    setSelectedSize('all');
    setSortBy('featured');
    setCurrentPage(1);
  };

  const handleOpenQuickView = (p: Product) => {
    setQuickViewProduct(p);
    setQuickQty(1);
    setQuickColor(p.colors ? p.colors[0] : '');
    setQuickSize(p.sizes ? p.sizes[0] : '');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="plp-page-container">
      {/* Breadcrumbs & Header Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-400 mb-2">
            <span>Home</span>
            <span>/</span>
            <span>Store</span>
            {selectedCategory !== 'all' && (
              <>
                <span>/</span>
                <span className="text-slate-900 font-medium capitalize">{selectedCategory}</span>
              </>
            )}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {selectedCategory === 'all' ? 'All Collections' : categories.find(c => c.id === selectedCategory)?.name}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Showing {filteredProducts.length} premium products
          </p>
        </div>

        {/* Sorting and Grid view toggler */}
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <div className="flex items-center border border-slate-200 rounded-lg px-3 py-1.5 bg-white">
            <span className="text-xs font-semibold text-slate-400 mr-2 flex items-center space-x-1">
              <ArrowUpDown className="w-3 h-3" />
              <span>Sort:</span>
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs font-bold text-slate-900 bg-transparent border-none focus:outline-none focus:ring-0 cursor-pointer"
              id="sort-selector"
            >
              <option value="featured">Featured Picks</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="name">Alphabetical</option>
            </select>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-white">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md ${viewMode === 'grid' ? 'bg-slate-100 text-black' : 'text-slate-400 hover:text-black'}`}
              id="toggle-grid-btn"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md ${viewMode === 'list' ? 'bg-slate-100 text-black' : 'text-slate-400 hover:text-black'}`}
              id="toggle-list-btn"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filter Area */}
        <aside className="w-full lg:w-64 shrink-0 bg-white border border-slate-200 rounded-xl p-5 self-start shadow-sm" id="sidebar-filters">
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5 mr-2" />
              Filters
            </h3>
            <button
              onClick={clearFilters}
              className="text-[10px] font-bold text-slate-400 hover:text-black uppercase flex items-center space-x-1"
              id="clear-all-filters-btn"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Categories Filter list */}
          <div className="mb-6">
            <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Categories</h4>
            <div className="space-y-1.5">
              <button
                onClick={() => { setSelectedCategory('all'); setCurrentPage(1); }}
                className={`w-full text-left text-xs py-1.5 px-2.5 rounded-lg font-medium transition-colors flex items-center justify-between ${
                  selectedCategory === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>All Products</span>
                <span className="text-[10px] opacity-75">{products.length}</span>
              </button>
              {categories.map(cat => {
                const count = products.filter(p => p.categoryId === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => { setSelectedCategory(cat.id); setCurrentPage(1); }}
                    className={`w-full text-left text-xs py-1.5 px-2.5 rounded-lg font-medium transition-colors flex items-center justify-between ${
                      selectedCategory === cat.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-[10px] opacity-75">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brands Filter list */}
          <div className="mb-6">
            <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Brands</h4>
            <div className="space-y-1.5">
              <button
                onClick={() => { setSelectedBrand('all'); setCurrentPage(1); }}
                className={`w-full text-left text-xs py-1 px-2 rounded font-medium transition-colors flex items-center justify-between ${
                  selectedBrand === 'all' ? 'text-black font-bold' : 'text-slate-600 hover:text-black'
                }`}
              >
                <span>All Brands</span>
                {selectedBrand === 'all' && <Check className="w-3.5 h-3.5 text-black" />}
              </button>
              {brands.map(br => (
                <button
                  key={br.id}
                  onClick={() => { setSelectedBrand(br.id); setCurrentPage(1); }}
                  className={`w-full text-left text-xs py-1 px-2 rounded font-medium transition-colors flex items-center justify-between ${
                    selectedBrand === br.id ? 'text-black font-bold' : 'text-slate-600 hover:text-black'
                  }`}
                >
                  <span>{br.name}</span>
                  {selectedBrand === br.id && <Check className="w-3.5 h-3.5 text-black" />}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Cap */}
          <div className="mb-6">
            <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Max Price Range</h4>
            <input
              type="range"
              min="100"
              max="10000"
              step="100"
              value={priceRange}
              onChange={(e) => { setPriceRange(Number(e.target.value)); setCurrentPage(1); }}
              className="w-full accent-slate-950 bg-slate-200 h-1.5 rounded-full cursor-pointer"
            />
            <div className="flex justify-between items-center mt-2 text-[10px] font-mono text-slate-500">
              <span>Min: $100</span>
              <span className="font-bold text-slate-900">Max: ${priceRange}</span>
            </div>
          </div>

          {/* Rating filter */}
          <div className="mb-6">
            <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Minimum Rating</h4>
            <div className="flex flex-col gap-1.5">
              {[4, 3, 2, 0].map((starVal) => (
                <button
                  key={starVal}
                  onClick={() => { setMinRating(starVal); setCurrentPage(1); }}
                  className={`text-left text-xs py-1 px-2 rounded flex items-center justify-between transition-colors ${
                    minRating === starVal ? 'bg-slate-50 font-semibold' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center space-x-1 text-amber-500">
                    {starVal === 0 ? (
                      <span className="text-slate-500">All Ratings</span>
                    ) : (
                      <>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < starVal ? 'fill-current' : 'text-slate-200'}`} />
                        ))}
                        <span className="text-slate-600 text-[10px] ml-1.5">& Up</span>
                      </>
                    )}
                  </div>
                  {minRating === starVal && <Check className="w-3.5 h-3.5 text-slate-900" />}
                </button>
              ))}
            </div>
          </div>

          {/* Colors filter tag clouds */}
          <div className="mb-6">
            <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Color Finish</h4>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => { setSelectedColor('all'); setCurrentPage(1); }}
                className={`text-[10px] px-2 py-1 rounded border font-medium ${
                  selectedColor === 'all' ? 'bg-black text-white border-black' : 'border-slate-200 hover:border-slate-500 text-slate-600'
                }`}
              >
                All
              </button>
              {allColors.map(col => (
                <button
                  key={col}
                  onClick={() => { setSelectedColor(col); setCurrentPage(1); }}
                  className={`text-[10px] px-2 py-1 rounded border font-medium transition-all ${
                    selectedColor === col ? 'bg-black text-white border-black' : 'border-slate-200 hover:border-slate-500 text-slate-600'
                  }`}
                >
                  {col}
                </button>
              ))}
            </div>
          </div>

          {/* Sizes filter tags */}
          <div>
            <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Specification / Size</h4>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => { setSelectedSize('all'); setCurrentPage(1); }}
                className={`text-[10px] px-2 py-1 rounded border font-medium ${
                  selectedSize === 'all' ? 'bg-black text-white border-black' : 'border-slate-200 hover:border-slate-500 text-slate-600'
                }`}
              >
                All
              </button>
              {allSizes.map(sz => (
                <button
                  key={sz}
                  onClick={() => { setSelectedSize(sz); setCurrentPage(1); }}
                  className={`text-[10px] px-2 py-1 rounded border font-medium transition-all ${
                    selectedSize === sz ? 'bg-black text-white border-black' : 'border-slate-200 hover:border-slate-500 text-slate-600'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Products Display Section */}
        <div className="flex-1" id="products-grid-section">
          {filteredProducts.length > 0 ? (
            <>
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6" id="product-results-grid">
                  {paginatedProducts.map(prod => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      isWishlisted={wishlist.includes(prod.id)}
                      onToggleWishlist={onToggleWishlist}
                      onSelectProduct={onSelectProduct}
                      onQuickView={handleOpenQuickView}
                      onAddToCart={onAddToCart}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-4" id="product-results-list">
                  {paginatedProducts.map(prod => {
                    const isLowStock = prod.stock > 0 && prod.stock <= 5;
                    const isOutOfStock = prod.stock === 0;
                    return (
                      <div
                        key={prod.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-6 hover:shadow-md transition-shadow"
                      >
                        <div className="w-full sm:w-48 aspect-square bg-slate-50 rounded-lg flex items-center justify-center p-4 cursor-pointer relative" onClick={() => onSelectProduct(prod)}>
                          <img src={prod.images[0]} alt={prod.name} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                          {prod.oldPrice && (
                            <span className="absolute top-2 left-2 bg-rose-500 text-white font-bold text-[8px] px-2 py-0.5 rounded-full">SALE</span>
                          )}
                        </div>
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{prod.brandId}</span>
                              <div className="flex items-center space-x-1 text-xs text-slate-600">
                                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                <span className="font-bold">{prod.rating}</span>
                                <span className="text-[10px] text-slate-400">({prod.ratingCount})</span>
                              </div>
                            </div>
                            <h3 onClick={() => onSelectProduct(prod)} className="text-base font-bold text-slate-900 hover:underline cursor-pointer mb-2">{prod.name}</h3>
                            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">{prod.description}</p>
                            
                            {/* Specifications tags preview */}
                            <div className="flex flex-wrap gap-1.5 mb-4">
                              {prod.specs.slice(0, 3).map((spec, sIdx) => (
                                <span key={sIdx} className="text-[9px] font-mono text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                                  {spec.name}: {spec.value}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                            <div>
                              <span className="text-base font-extrabold text-slate-900">${prod.price.toFixed(2)}</span>
                              {prod.oldPrice && <span className="text-xs text-slate-400 line-through ml-2">${prod.oldPrice.toFixed(2)}</span>}
                            </div>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleOpenQuickView(prod)}
                                className="border border-slate-200 text-slate-700 hover:text-black hover:border-black p-2 rounded-lg transition-colors"
                                title="Quick View"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => onSelectProduct(prod)}
                                className="bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all"
                              >
                                View Configuration
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-8 pt-4 border-t border-slate-200" id="plp-pagination">
                  <span className="text-xs font-medium text-slate-400">
                    Page <strong className="text-slate-900 font-bold">{currentPage}</strong> of <strong className="text-slate-900 font-bold">{totalPages}</strong>
                  </span>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1.5 text-xs font-bold border border-slate-200 hover:border-black rounded-lg disabled:opacity-50 disabled:pointer-events-none transition-colors"
                      id="pagination-prev"
                    >
                      ← Previous
                    </button>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1.5 text-xs font-bold border border-slate-200 hover:border-black rounded-lg disabled:opacity-50 disabled:pointer-events-none transition-colors"
                      id="pagination-next"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center" id="empty-plp-search">
              <p className="text-base text-slate-500 italic mb-4">No matching products found within chosen filters.</p>
              <button
                onClick={clearFilters}
                className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 rounded-lg"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick View Modal Dialog */}
      {quickViewProduct && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4 overflow-y-auto" id="quick-view-modal">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 relative animate-in zoom-in-95 duration-200 shadow-2xl flex flex-col md:flex-row gap-6">
            <button
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-black focus:outline-none"
              id="close-quickview-btn"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Gallery left */}
            <div className="w-full md:w-1/2 aspect-square bg-slate-50 rounded-xl flex items-center justify-center p-6 border border-slate-100">
              <img
                src={quickViewProduct.images[0]}
                alt={quickViewProduct.name}
                className="max-h-full max-w-full object-contain mix-blend-multiply"
              />
            </div>

            {/* Options right */}
            <div className="w-full md:w-1/2 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{quickViewProduct.brandId}</span>
                <h2 className="text-lg font-bold text-slate-900 mt-1 mb-2">{quickViewProduct.name}</h2>
                <div className="flex items-center space-x-1.5 text-xs text-amber-500 mb-4">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="font-bold text-slate-800">{quickViewProduct.rating}</span>
                  <span className="text-slate-400">({quickViewProduct.ratingCount} reviews)</span>
                </div>

                <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed mb-4">
                  {quickViewProduct.description}
                </p>

                {/* Optional colors variant picker */}
                {quickViewProduct.colors && (
                  <div className="mb-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">Select Color Finish</span>
                    <div className="flex flex-wrap gap-1.5">
                      {quickViewProduct.colors.map(col => (
                        <button
                          key={col}
                          onClick={() => setQuickColor(col)}
                          className={`text-[10px] px-2 py-1 rounded border font-medium ${
                            quickColor === col ? 'bg-slate-900 text-white border-slate-900' : 'border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          {col}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Optional sizes variant picker */}
                {quickViewProduct.sizes && (
                  <div className="mb-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">Select Size / Spec</span>
                    <div className="flex flex-wrap gap-1.5">
                      {quickViewProduct.sizes.map(sz => (
                        <button
                          key={sz}
                          onClick={() => setQuickSize(sz)}
                          className={`text-[10px] px-2.5 py-1 rounded border font-semibold ${
                            quickSize === sz ? 'bg-slate-900 text-white border-slate-900' : 'border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-baseline space-x-2 mt-4 mb-4">
                  <span className="text-xl font-extrabold text-slate-900">${quickViewProduct.price.toFixed(2)}</span>
                  {quickViewProduct.oldPrice && (
                    <span className="text-sm text-slate-400 line-through">${quickViewProduct.oldPrice.toFixed(2)}</span>
                  )}
                </div>
              </div>

              {/* Instant Add and configure controls */}
              <div className="flex flex-col gap-2 pt-4 border-t border-slate-100">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-xs font-semibold text-slate-500">Qty:</span>
                  <div className="flex items-center border border-slate-200 rounded-lg">
                    <button
                      onClick={() => setQuickQty(q => Math.max(1, q - 1))}
                      className="px-2.5 py-1 text-slate-500 font-bold hover:bg-slate-50"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-xs font-bold font-mono">{quickQty}</span>
                    <button
                      onClick={() => setQuickQty(q => Math.min(quickViewProduct.stock, q + 1))}
                      className="px-2.5 py-1 text-slate-500 font-bold hover:bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-400">(Available: {quickViewProduct.stock} units)</span>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      onAddToCart(quickViewProduct, quickQty, quickColor || undefined, quickSize || undefined);
                      setQuickViewProduct(null);
                    }}
                    disabled={quickViewProduct.stock === 0}
                    className="flex-1 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-xs py-2.5 rounded-xl transition-colors"
                  >
                    ADD TO CART
                  </button>
                  <button
                    onClick={() => {
                      onSelectProduct(quickViewProduct);
                      setQuickViewProduct(null);
                    }}
                    className="border border-slate-200 text-slate-700 hover:text-black px-4 py-2.5 rounded-xl text-xs font-bold"
                  >
                    FULL DETAILS
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
