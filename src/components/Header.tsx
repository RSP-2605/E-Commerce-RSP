/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, ShoppingBag, Heart, User, Check, SlidersHorizontal, Settings, Info, LogOut, HelpCircle, FileText, Globe } from 'lucide-react';
import { User as UserType, Product, CartItem, Category } from '../types';

interface HeaderProps {
  currentUser: UserType | null;
  onLogout: () => void;
  onNavigate: (view: string) => void;
  currentView: string;
  cart: CartItem[];
  wishlistCount: number;
  products: Product[];
  categories: Category[];
  onSelectProduct: (product: Product) => void;
  onToggleRole: (role: 'Guest' | 'Customer' | 'Admin' | 'Vendor') => void;
  activeSimulatedRole: 'Guest' | 'Customer' | 'Admin' | 'Vendor';
  onSearchQuery: (query: string) => void;
  searchQuery: string;
}

export default function Header({
  currentUser,
  onLogout,
  onNavigate,
  currentView,
  cart,
  wishlistCount,
  products,
  categories,
  onSelectProduct,
  onToggleRole,
  activeSimulatedRole,
  onSearchQuery,
  searchQuery
}: HeaderProps) {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [showRoleSelector, setShowRoleSelector] = useState(false);

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Filter products for search autocomplete suggestions
  const suggestions = searchQuery.trim()
    ? products.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 5)
    : [];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shrink-0 shadow-sm" id="nexcart-header">
      {/* Simulation Info Ribbon Bar */}
      <div className="bg-slate-900 text-white text-xs py-2 px-4 flex flex-wrap justify-between items-center tracking-wide" id="simulation-ribbon">
        <div className="flex items-center space-x-4">
          <span className="flex items-center text-[10px] font-bold uppercase text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
            ASP.NET Core 9 Active
          </span>
          <span className="hidden md:inline text-slate-400 text-[10px] uppercase">
            SOLID Architecture Pattern · SQL Server pre-seeded
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-[10px] uppercase font-bold text-slate-400">Simulation Target Role:</span>
          <div className="inline-flex rounded-md shadow-sm bg-slate-800 p-0.5">
            {(['Guest', 'Customer', 'Admin'] as const).map((role) => (
              <button
                key={role}
                onClick={() => onToggleRole(role)}
                className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded transition-all ${
                  activeSimulatedRole === role
                    ? 'bg-white text-slate-900 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
                id={`btn-role-${role.toLowerCase()}`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between" id="header-main-row">
        {/* Left: Brand Name */}
        <div className="flex items-center space-x-8">
          <button
            onClick={() => onNavigate('home')}
            className="text-2xl font-extrabold tracking-tighter text-slate-900 focus:outline-none hover:opacity-80 transition-opacity"
            id="brand-logo-btn"
          >
            NEXCART
          </button>
          
          <nav className="hidden lg:flex space-x-6 text-sm font-medium text-slate-600">
            <button
              onClick={() => onNavigate('plp')}
              className={`hover:text-black py-1 ${currentView === 'plp' ? 'text-black border-b-2 border-black font-semibold' : ''}`}
              id="nav-shop-btn"
            >
              Shop
            </button>
            <button
              onClick={() => onNavigate('blog')}
              className={`hover:text-black py-1 ${currentView === 'blog' ? 'text-black border-b-2 border-black font-semibold' : ''}`}
              id="nav-blog-btn"
            >
              Articles
            </button>
            <button
              onClick={() => onNavigate('contact')}
              className={`hover:text-black py-1 ${currentView === 'contact' ? 'text-black border-b-2 border-black font-semibold' : ''}`}
              id="nav-contact-btn"
            >
              Contact & FAQ
            </button>
            {activeSimulatedRole === 'Admin' && (
              <button
                onClick={() => onNavigate('admin')}
                className={`hover:text-black py-1 text-rose-600 flex items-center space-x-1 ${
                  currentView === 'admin' ? 'border-b-2 border-rose-600 font-bold' : 'font-medium'
                }`}
                id="nav-admin-btn"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Admin Suite</span>
              </button>
            )}
          </nav>
        </div>

        {/* Center: Search with Autocomplete suggestions */}
        <div className="flex-1 max-w-md mx-6 relative" id="header-search-container">
          <div className="relative">
            <input
              type="text"
              placeholder="Search premium collections (e.g. iPhone, Nike)..."
              value={searchQuery}
              onChange={(e) => {
                onSearchQuery(e.target.value);
                setShowSearchSuggestions(true);
              }}
              onFocus={() => setShowSearchSuggestions(true)}
              className="w-full bg-slate-100 hover:bg-slate-200/70 focus:bg-white text-xs text-slate-900 pl-9 pr-4 py-2 rounded-full border border-transparent focus:border-slate-300 focus:outline-none transition-all"
              id="search-input-field"
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            {searchQuery && (
              <button 
                onClick={() => { onSearchQuery(''); setShowSearchSuggestions(false); }}
                className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Autocomplete suggestions dropdown */}
          {showSearchSuggestions && searchQuery.trim() && (
            <div className="absolute top-11 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-2" id="search-dropdown">
              <p className="text-[10px] text-slate-400 uppercase font-bold px-3 py-1 tracking-wider">Product Suggestions</p>
              {suggestions.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {suggestions.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        onSelectProduct(p);
                        setShowSearchSuggestions(false);
                        onSearchQuery('');
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center justify-between rounded-lg transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <img src={p.images[0]} alt={p.name} className="w-8 h-8 rounded-md object-cover" />
                        <div>
                          <p className="text-xs font-semibold text-slate-800 line-clamp-1">{p.name}</p>
                          <p className="text-[10px] text-slate-400 uppercase font-medium">{p.categoryId}</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-slate-900">${p.price.toFixed(2)}</span>
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      onNavigate('plp');
                      setShowSearchSuggestions(false);
                    }}
                    className="w-full text-center py-2 text-xs font-bold text-slate-900 hover:underline"
                  >
                    View All Results
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-500 px-3 py-2 italic">No products found for "{searchQuery}"</p>
              )}
            </div>
          )}
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center space-x-4" id="header-action-icons">
          {/* Wishlist Icon */}
          <button
            onClick={() => onNavigate('profile')}
            className="p-1.5 text-slate-600 hover:text-black rounded-full hover:bg-slate-100 transition-colors relative"
            title="Wishlist / Profile"
            id="wishlist-header-btn"
          >
            <Heart className="w-5 h-5" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-black text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Cart Icon */}
          <button
            onClick={() => onNavigate('cart')}
            className="p-1.5 text-slate-600 hover:text-black rounded-full hover:bg-slate-100 transition-colors relative"
            title="View Cart"
            id="cart-header-btn"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-black text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {cartItemsCount}
              </span>
            )}
          </button>

          {/* User Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center space-x-2 focus:outline-none p-1 rounded-full hover:bg-slate-100 transition-all"
              id="profile-dropdown-trigger"
            >
              <div className="w-8 h-8 rounded-full bg-slate-950 text-white font-bold text-xs flex items-center justify-center border border-slate-300">
                {currentUser ? currentUser.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-[10px] text-slate-400 leading-none">Simulation Auth</p>
                <p className="text-xs font-semibold text-slate-800">
                  {currentUser ? currentUser.name : 'Sign In'}
                </p>
              </div>
            </button>

            {/* User drop down options */}
            {showUserDropdown && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-2 divide-y divide-slate-100 animate-in fade-in slide-in-from-top-3 duration-200" id="user-menu-dropdown">
                {currentUser ? (
                  <>
                    <div className="px-4 py-3">
                      <p className="text-xs text-slate-400">Signed in as</p>
                      <p className="text-xs font-bold text-slate-900 truncate">{currentUser.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 text-[9px] font-bold text-slate-700 bg-slate-100 rounded">
                        Role: {currentUser.role}
                      </span>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={() => { onNavigate('profile'); setShowUserDropdown(false); }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-black flex items-center space-x-2"
                      >
                        <User className="w-4 h-4 text-slate-400" />
                        <span>My Dashboard</span>
                      </button>
                      <button
                        onClick={() => { onNavigate('profile'); setShowUserDropdown(false); }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-black flex items-center space-x-2"
                      >
                        <Heart className="w-4 h-4 text-slate-400" />
                        <span>Wishlist & Saved</span>
                      </button>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={() => { onLogout(); setShowUserDropdown(false); }}
                        className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center space-x-2"
                        id="logout-dropdown-btn"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-3">
                    <p className="text-xs text-slate-500 mb-2">Simulate an account or sign up instantly:</p>
                    <button
                      onClick={() => { onNavigate('profile'); setShowUserDropdown(false); }}
                      className="w-full bg-slate-950 text-white py-1.5 text-xs font-bold rounded-lg hover:bg-slate-800 transition-colors"
                      id="signin-dropdown-btn"
                    >
                      Authenticate Now
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
