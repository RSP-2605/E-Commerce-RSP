/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Heart, ShoppingCart, Eye, Star } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: string | number;
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  onQuickView: (p: Product) => void;
  onAddToCart: (p: Product, qty: number, color?: string, size?: string) => void;
}

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelectProduct,
  onQuickView,
  onAddToCart
}: ProductCardProps) {
  // Determine badges
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  return (
    <div className="group bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full" id={`prod-card-${product.id}`}>
      {/* Thumbnail Container */}
      <div className="aspect-[4/5] bg-slate-100 relative overflow-hidden shrink-0 group-hover:opacity-95 transition-opacity">
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.oldPrice && (
            <span className="bg-rose-500 text-white font-bold text-[9px] px-2 py-0.5 rounded-full tracking-wider uppercase">
              SALE
            </span>
          )}
          {product.isFeatured && (
            <span className="bg-slate-900 text-white font-bold text-[9px] px-2 py-0.5 rounded-full tracking-wider uppercase">
              SPOTLIGHT
            </span>
          )}
          {isOutOfStock ? (
            <span className="bg-slate-500 text-white font-bold text-[9px] px-2 py-0.5 rounded-full tracking-wider uppercase">
              OUT OF STOCK
            </span>
          ) : isLowStock ? (
            <span className="bg-amber-500 text-white font-bold text-[9px] px-2 py-0.5 rounded-full tracking-wider uppercase animate-pulse">
              ONLY {product.stock} LEFT
            </span>
          ) : null}
        </div>

        {/* Floating Quick Action Tools */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product);
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-colors ${
              isWishlisted ? 'bg-rose-500 text-white' : 'bg-white text-slate-700 hover:text-rose-500'
            }`}
            title="Add to Wishlist"
            id={`wishlist-toggle-${product.id}`}
          >
            <Heart className="w-4 h-4 fill-current" />
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="w-8 h-8 bg-white text-slate-700 hover:text-black rounded-full flex items-center justify-center shadow-md transition-colors"
            title="Quick View"
            id={`quickview-${product.id}`}
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Product Image */}
        <div 
          onClick={() => onSelectProduct(product)}
          className="w-full h-full cursor-pointer flex items-center justify-center p-4 bg-slate-50 group-hover:scale-105 transition-transform duration-500"
        >
          <img
            src={product.images[0]}
            alt={product.name}
            className="max-h-full max-w-full object-contain mix-blend-multiply"
          />
        </div>

        {/* Quick Add Overlay */}
        {!isOutOfStock && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              // Trigger instant AJAX add to cart with default options if variant exists
              onAddToCart(
                product, 
                1, 
                product.colors ? product.colors[0] : undefined,
                product.sizes ? product.sizes[0] : undefined
              );
            }}
            className="absolute bottom-0 left-0 right-0 bg-slate-950 text-white hover:bg-slate-800 text-xs font-bold py-3 text-center transition-all translate-y-full group-hover:translate-y-0 duration-300"
            id={`quick-add-${product.id}`}
          >
            QUICK ADD TO CART
          </button>
        )}
      </div>

      {/* Info Container */}
      <div className="p-4 flex flex-col flex-1 bg-white">
        <div className="flex justify-between items-start mb-1">
          <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">{product.brandId}</p>
          <div className="flex items-center space-x-1">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span className="text-[10px] font-bold text-slate-700">{product.rating}</span>
            <span className="text-[9px] text-slate-400">({product.ratingCount})</span>
          </div>
        </div>

        <h3 
          onClick={() => onSelectProduct(product)}
          className="text-sm font-semibold text-slate-800 hover:underline cursor-pointer line-clamp-1 mb-2"
        >
          {product.name}
        </h3>

        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4 flex-1">
          {product.description}
        </p>

        {/* Price & Cart button row */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-baseline space-x-2">
            <span className="text-sm font-extrabold text-slate-900">${product.price.toFixed(2)}</span>
            {product.oldPrice && (
              <span className="text-xs text-slate-400 line-through">${product.oldPrice.toFixed(2)}</span>
            )}
          </div>
          
          <button
            onClick={() => onSelectProduct(product)}
            className="text-xs font-bold text-slate-900 hover:text-slate-600 flex items-center space-x-1"
          >
            <span>Configure</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
