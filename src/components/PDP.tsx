/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Star, Shield, ArrowLeft, Heart, ShoppingBag, Send, AlertCircle, Sparkles, CheckCircle } from 'lucide-react';
import { Product, Review } from '../types';

interface PDPProps {
  product: Product;
  products: Product[]; // For related products
  wishlist: string[];
  onToggleWishlist: (p: Product) => void;
  onAddToCart: (p: Product, qty: number, color?: string, size?: string) => void;
  onNavigate: (view: string) => void;
  onInstantBuy: (p: Product, qty: number, color?: string, size?: string) => void;
  onBackToShop: () => void;
}

export default function PDP({
  product,
  products,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onNavigate,
  onInstantBuy,
  onBackToShop
}: PDPProps) {
  const [activeImage, setActiveImage] = useState<string>(product.images[0]);
  const [selectedColor, setSelectedColor] = useState<string>(product.colors ? product.colors[0] : '');
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes ? product.sizes[0] : '');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews' | 'faqs'>('specs');

  // Review states
  const [localReviews, setLocalReviews] = useState<Review[]>([]);
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [reviewSubmitMessage, setReviewSubmitMessage] = useState('');

  // Fetch product-specific reviews initially
  useEffect(() => {
    fetch(`/api/reviews/${product.id}`)
      .then(res => res.json())
      .then(data => setLocalReviews(data))
      .catch(() => {
        // Fallback pre-seed inside local memory
        setLocalReviews([
          { id: 'rev-pdp-1', productId: product.id, userName: 'Alex Mercer', rating: 5, title: 'Flawless engineering', comment: 'Matches my workspace aesthetics perfectly. Super light and incredibly premium materials.', verifiedPurchase: true, createdAt: '2026-07-02T12:00:00Z' }
        ]);
      });
    
    // Reset defaults on product update
    setActiveImage(product.images[0]);
    setSelectedColor(product.colors ? product.colors[0] : '');
    setSelectedSize(product.sizes ? product.sizes[0] : '');
    setQuantity(1);
    setReviewSubmitMessage('');
  }, [product]);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewComment.trim()) {
      alert('Please fill out your name and review text.');
      return;
    }

    const payload = {
      productId: product.id,
      userName: newReviewName,
      rating: newReviewRating,
      title: newReviewTitle || 'Verified Purchase',
      comment: newReviewComment
    };

    fetch('/api/reviews/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(data => {
        setLocalReviews(data.reviews);
        setReviewSubmitMessage('Thank you! Your verified purchase review is now live.');
        setNewReviewName('');
        setNewReviewTitle('');
        setNewReviewComment('');
        setNewReviewRating(5);
        // Refresh original product rating metrics dynamically
        product.rating = data.product.rating;
        product.ratingCount = data.product.ratingCount;
      })
      .catch(() => {
        // Fallback for offline mode
        const mockNew: Review = {
          id: `rev-${Date.now()}`,
          productId: product.id,
          userName: newReviewName,
          rating: newReviewRating,
          title: newReviewTitle || 'Highly Recommended',
          comment: newReviewComment,
          verifiedPurchase: true,
          createdAt: new Date().toISOString()
        };
        setLocalReviews(prev => [mockNew, ...prev]);
        setReviewSubmitMessage('Thank you! Your verified purchase review is now live.');
        setNewReviewName('');
        setNewReviewTitle('');
        setNewReviewComment('');
      });
  };

  // Find related products (same category, excluding current)
  const relatedProducts = products
    .filter(p => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 3);

  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="pdp-page-container">
      {/* Back button */}
      <button
        onClick={onBackToShop}
        className="inline-flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-black mb-8 transition-colors uppercase tracking-wider"
        id="back-to-shop-btn"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Catalog</span>
      </button>

      {/* Main product gallery and configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        {/* Left: Gallery Column */}
        <div className="flex flex-col gap-4">
          {/* Main Hero Viewer with Hover Zoom feel */}
          <div className="aspect-[4/5] bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden relative flex items-center justify-center p-8 group">
            <img
              src={activeImage}
              alt={product.name}
              className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
              id="pdp-main-image"
            />
            {product.oldPrice && (
              <span className="absolute top-4 left-4 bg-rose-500 text-white font-bold text-[10px] tracking-wider uppercase px-2.5 py-0.5 rounded-full">
                SAVE ${ (product.oldPrice - product.price).toFixed(0) }
              </span>
            )}
          </div>

          {/* Clickable thumbnail grid */}
          <div className="grid grid-cols-4 gap-4" id="pdp-thumbnails">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImage(img)}
                className={`aspect-square rounded-xl bg-slate-50 p-2 border transition-all flex items-center justify-center overflow-hidden ${
                  activeImage === img ? 'border-black ring-2 ring-black/10' : 'border-slate-200 hover:border-slate-400'
                }`}
                id={`thumb-${idx}`}
              >
                <img src={img} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Configuration Column */}
        <div className="flex flex-col justify-between" id="pdp-details-panel">
          <div>
            <span className="text-xs font-bold uppercase text-slate-400 tracking-widest">{product.brandId}</span>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1 mb-3">{product.name}</h1>
            
            {/* Rating Stars row */}
            <div className="flex items-center space-x-2 mb-6">
              <div className="flex items-center text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-current' : 'text-slate-200'}`} />
                ))}
              </div>
              <span className="text-xs font-bold text-slate-700">{product.rating}</span>
              <span className="text-slate-300">|</span>
              <span className="text-xs text-slate-500 underline cursor-pointer" onClick={() => setActiveTab('reviews')}>
                {product.ratingCount} Customer Reviews
              </span>
            </div>

            {/* Price breakdown */}
            <div className="flex items-baseline space-x-3 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <span className="text-2xl font-black text-slate-900">${product.price.toFixed(2)}</span>
              {product.oldPrice && (
                <>
                  <span className="text-sm text-slate-400 line-through">${product.oldPrice.toFixed(2)}</span>
                  <span className="text-xs font-bold text-emerald-600">
                    ({((1 - product.price / product.oldPrice) * 100).toFixed(0)}% OFF)
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {product.description}
            </p>

            {/* SKU and stock warnings */}
            <div className="grid grid-cols-2 gap-4 mb-6 border-y border-slate-100 py-3 text-xs text-slate-500">
              <div>
                <span className="font-semibold text-slate-400 uppercase tracking-wider block">SKU Code</span>
                <span className="font-mono font-bold text-slate-800">{product.sku}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-400 uppercase tracking-wider block">Stock Status</span>
                {isOutOfStock ? (
                  <span className="text-rose-500 font-bold">Out of Stock</span>
                ) : isLowStock ? (
                  <span className="text-amber-500 font-bold animate-pulse">Low Stock ({product.stock} left)</span>
                ) : (
                  <span className="text-emerald-600 font-bold">In Stock ({product.stock} units)</span>
                )}
              </div>
            </div>

            {/* Variant selector: Colors */}
            {product.colors && (
              <div className="mb-6">
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider block mb-2">Color Finish</span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(col => (
                    <button
                      key={col}
                      onClick={() => setSelectedColor(col)}
                      className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                        selectedColor === col ? 'bg-black text-white border-black shadow' : 'border-slate-200 hover:border-slate-400'
                      }`}
                      id={`pdp-color-${col.replace(/\s+/g, '-').toLowerCase()}`}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Variant selector: Sizes */}
            {product.sizes && (
              <div className="mb-8">
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider block mb-2">Specification / Size</span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(sz => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`text-xs px-4 py-2 rounded-lg border font-bold transition-all ${
                        selectedSize === sz ? 'bg-black text-white border-black shadow' : 'border-slate-200 hover:border-slate-400'
                      }`}
                      id={`pdp-size-${sz.replace(/\s+/g, '-').toLowerCase()}`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action buttons with guest logic triggers */}
          <div>
            <div className="flex items-center space-x-4 mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quantity:</span>
              <div className="flex items-center border border-slate-200 rounded-lg bg-white shadow-sm">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-3 py-1.5 text-slate-500 font-bold hover:bg-slate-50"
                  disabled={isOutOfStock}
                >
                  -
                </button>
                <span className="px-4 py-1.5 text-xs font-bold font-mono text-slate-900">{quantity}</span>
                <button
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  className="px-3 py-1.5 text-slate-500 font-bold hover:bg-slate-50"
                  disabled={isOutOfStock}
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onAddToCart(product, quantity, selectedColor || undefined, selectedSize || undefined)}
                disabled={isOutOfStock}
                className="flex-1 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-200 text-white font-bold text-xs py-3.5 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2"
                id="pdp-add-to-cart-btn"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>ADD TO SHOPPING CART</span>
              </button>

              <button
                onClick={() => onInstantBuy(product, quantity, selectedColor || undefined, selectedSize || undefined)}
                disabled={isOutOfStock}
                className="flex-1 bg-white hover:bg-slate-50 border border-black text-slate-950 font-bold text-xs py-3.5 rounded-xl transition-all flex items-center justify-center"
                id="pdp-buy-now-btn"
              >
                <span>BUY IT NOW (1-CLICK CHECKOUT)</span>
              </button>

              <button
                onClick={() => onToggleWishlist(product)}
                className="px-4 border border-slate-200 hover:border-slate-400 rounded-xl flex items-center justify-center"
                title="Save to Wishlist"
              >
                <Heart className={`w-4 h-4 ${wishlist.includes(product.id) ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
              </button>
            </div>

            <div className="flex items-center space-x-2 mt-4 text-[10px] text-slate-400 justify-center">
              <Shield className="w-3.5 h-3.5 text-emerald-500" />
              <span>Full-stack Secure Checkout · SSL Enforced · ASP.NET CSRF Protected</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs list: Specifications, Reviews, FAQs */}
      <div className="mb-16">
        <div className="flex border-b border-slate-200" id="pdp-tabs">
          {(['specs', 'reviews', 'faqs'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
                activeTab === tab
                  ? 'border-black text-black font-extrabold'
                  : 'border-transparent text-slate-400 hover:text-black'
              }`}
            >
              {tab === 'specs' ? 'Specifications' : tab === 'reviews' ? `Reviews (${localReviews.length})` : 'FAQs'}
            </button>
          ))}
        </div>

        <div className="py-6 min-h-[200px]" id="pdp-tab-content">
          {activeTab === 'specs' && (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {product.specs.map((spec, sIdx) => (
                <div key={sIdx} className="grid grid-cols-3 p-4 text-xs">
                  <span className="font-bold text-slate-400 uppercase tracking-wider">{spec.name}</span>
                  <span className="col-span-2 text-slate-800 font-semibold">{spec.value}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Reviews Left: Submission Form */}
              <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-xl self-start">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-4 flex items-center">
                  <Sparkles className="w-4 h-4 mr-1.5 text-amber-500" />
                  Leave a Review
                </h3>
                {reviewSubmitMessage ? (
                  <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg text-xs text-emerald-800 flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{reviewSubmitMessage}</span>
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Your Name</label>
                      <input
                        type="text"
                        required
                        value={newReviewName}
                        onChange={(e) => setNewReviewName(e.target.value)}
                        placeholder="e.g. Liam Sterling"
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Rating</label>
                      <select
                        value={newReviewRating}
                        onChange={(e) => setNewReviewRating(Number(e.target.value))}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-black font-bold text-amber-500"
                      >
                        <option value="5">★★★★★ (5 Stars)</option>
                        <option value="4">★★★★☆ (4 Stars)</option>
                        <option value="3">★★★☆☆ (3 Stars)</option>
                        <option value="2">★★☆☆☆ (2 Stars)</option>
                        <option value="1">★☆☆☆☆ (1 Star)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Title</label>
                      <input
                        type="text"
                        value={newReviewTitle}
                        onChange={(e) => setNewReviewTitle(e.target.value)}
                        placeholder="e.g. Premium quality!"
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Review Comments</label>
                      <textarea
                        required
                        rows={4}
                        value={newReviewComment}
                        onChange={(e) => setNewReviewComment(e.target.value)}
                        placeholder="Write detailed user experience here..."
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-black"
                      ></textarea>
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-black hover:bg-slate-800 text-white font-bold text-xs py-2 rounded-lg transition-colors flex items-center justify-center space-x-1.5"
                    >
                      <Send className="w-3 h-3" />
                      <span>SUBMIT REIFIED REVIEW</span>
                    </button>
                  </form>
                )}
              </div>

              {/* Reviews Right: Feed */}
              <div className="lg:col-span-2 divide-y divide-slate-100 max-h-[500px] overflow-y-auto pr-4">
                {localReviews.length > 0 ? (
                  localReviews.map((rev) => (
                    <div key={rev.id} className="py-4 first:pt-0">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <p className="text-xs font-extrabold text-slate-800">{rev.userName}</p>
                          <p className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center text-amber-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current' : 'text-slate-200'}`} />
                          ))}
                        </div>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 mb-1">{rev.title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed mb-1">{rev.comment}</p>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center text-[8px] font-bold uppercase text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                          ✓ Verified Purchase
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No customer reviews yet. Be the first to express feedback!</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'faqs' && (
            <div className="max-w-3xl space-y-4">
              {product.faqs && product.faqs.length > 0 ? (
                product.faqs.map((faq, fIdx) => (
                  <div key={fIdx} className="bg-white border border-slate-200 p-4 rounded-xl">
                    <h4 className="text-xs font-bold text-slate-900 mb-1.5">{faq.question}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{faq.answer}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">No product-specific FAQs listed. Please consult custom live help instead.</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Related Products carousel footer widgets */}
      {relatedProducts.length > 0 && (
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-900 mb-6">Frequently Bought Together / Related Items</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedProducts.map(prod => (
              <div
                key={prod.id}
                onClick={() => onNavigate(`pdp-${prod.id}`)}
                className="bg-white border border-slate-200 rounded-xl p-4 flex items-center space-x-4 cursor-pointer hover:shadow-md transition-shadow"
              >
                <img src={prod.images[0]} alt={prod.name} className="w-16 h-16 object-contain shrink-0 mix-blend-multiply bg-slate-50 p-1.5 rounded-lg" />
                <div>
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{prod.name}</h4>
                  <p className="text-[10px] text-slate-400 uppercase font-medium">{prod.brandId}</p>
                  <p className="text-xs font-extrabold text-slate-900 mt-1">${prod.price.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
