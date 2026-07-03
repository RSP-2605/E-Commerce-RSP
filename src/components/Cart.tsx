/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShoppingBag, Trash2, ArrowRight, Heart, Sparkles, Check } from 'lucide-react';
import { CartItem, Product, Coupon } from '../types';

interface CartProps {
  cart: CartItem[];
  products: Product[];
  onUpdateQty: (itemId: string, qty: number) => void;
  onRemoveItem: (itemId: string) => void;
  onNavigate: (view: string) => void;
  onApplyCoupon: (code: string) => Promise<Coupon>;
  coupon: Coupon | null;
  onRemoveCoupon: () => void;
  onMoveToWishlist: (p: Product) => void;
}

export default function Cart({
  cart,
  products,
  onUpdateQty,
  onRemoveItem,
  onNavigate,
  onApplyCoupon,
  coupon,
  onRemoveCoupon,
  onMoveToWishlist
}: CartProps) {
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Map cart items to full products
  const cartWithProducts = cart.map(item => {
    const prod = products.find(p => p.id === item.productId);
    return {
      ...item,
      product: prod
    };
  }).filter(item => item.product !== undefined) as (CartItem & { product: Product })[];

  // Subtotal Calculation
  const subtotal = cartWithProducts.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  // Discount Calculation based on Coupon
  let discount = 0;
  if (coupon) {
    if (coupon.discountType === 'percentage') {
      discount = (subtotal * coupon.value) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.value;
    }
  }

  // Tax and shipping simulation formulas
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const tax = discountedSubtotal * 0.0825; // 8.25% standard tax
  const shipping = subtotal > 300 || subtotal === 0 ? 0 : 15.00; // Free shipping over $300, otherwise $15
  const total = discountedSubtotal + tax + shipping;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!couponCode.trim()) return;

    onApplyCoupon(couponCode.trim())
      .then(cp => {
        setCouponSuccess(`Coupon code "${cp.code}" applied! Save $${discount.toFixed(2)}.`);
        setCouponCode('');
      })
      .catch(err => {
        setCouponError(err.message || 'Invalid coupon code.');
      });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="cart-page-container">
      <div className="flex items-center space-x-3 mb-8">
        <ShoppingBag className="w-8 h-8 text-slate-900" />
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Shopping Cart</h1>
          <p className="text-xs text-slate-400">Review your configured products, quantities, and apply vouchers</p>
        </div>
      </div>

      {cartWithProducts.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart items list left */}
          <div className="lg:col-span-2 space-y-4" id="cart-items-list">
            {cartWithProducts.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-6 shadow-sm hover:border-slate-300 transition-colors"
              >
                {/* Thumb */}
                <div className="w-24 h-24 bg-slate-50 p-2 rounded-lg flex items-center justify-center shrink-0 border border-slate-100">
                  <img src={item.product.images[0]} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" />
                </div>

                {/* Details */}
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-sm font-bold text-slate-900">{item.product.name}</h3>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">{item.product.brandId}</p>
                  
                  {/* Selected options parameters if any */}
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-1.5 text-[10px] text-slate-500 font-mono">
                    {item.selectedColor && (
                      <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-100">Color: {item.selectedColor}</span>
                    )}
                    {item.selectedSize && (
                      <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-100">Spec/Size: {item.selectedSize}</span>
                    )}
                  </div>
                </div>

                {/* Quantity adjuster and price row */}
                <div className="flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto shrink-0 justify-between sm:justify-end">
                  <div className="flex items-center border border-slate-200 rounded-lg bg-white">
                    <button
                      onClick={() => onUpdateQty(item.id, Math.max(1, item.quantity - 1))}
                      className="px-2.5 py-1 text-slate-500 hover:bg-slate-50 font-bold"
                    >
                      -
                    </button>
                    <span className="px-3.5 py-1 text-xs font-bold font-mono text-slate-900">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQty(item.id, Math.min(item.product.stock, item.quantity + 1))}
                      className="px-2.5 py-1 text-slate-500 hover:bg-slate-50 font-bold"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-center sm:text-right min-w-[80px]">
                    <p className="text-sm font-extrabold text-slate-900">${(item.product.price * item.quantity).toFixed(2)}</p>
                    <p className="text-[10px] text-slate-400 font-medium">${item.product.price.toFixed(2)} each</p>
                  </div>

                  {/* Actions column */}
                  <div className="flex sm:flex-col gap-2">
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-slate-50 transition-all"
                      title="Remove product"
                      id={`cart-remove-${item.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onMoveToWishlist(item.product)}
                      className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-slate-50 transition-all text-xs font-semibold uppercase flex items-center"
                      title="Save for Later / Wishlist"
                    >
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cart Summary Panel right */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm self-start" id="cart-summary-panel">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-6 pb-2 border-b border-slate-100">
              Order Breakdown
            </h3>

            {/* Calculations Breakdown */}
            <div className="space-y-3.5 text-xs text-slate-600 mb-6">
              <div className="flex justify-between items-center">
                <span>Cart Subtotal</span>
                <span className="font-bold text-slate-900">${subtotal.toFixed(2)}</span>
              </div>
              
              {coupon && (
                <div className="flex justify-between items-center text-emerald-600 font-semibold bg-emerald-50 p-2 rounded-lg">
                  <span className="flex items-center">
                    <Sparkles className="w-3.5 h-3.5 mr-1" />
                    Discount ({coupon.code})
                  </span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between items-center">
                <span>Tax Estimation (8.25%)</span>
                <span className="font-medium text-slate-900">${tax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center">
                <span>Shipping & Delivery Fee</span>
                {shipping === 0 ? (
                  <span className="text-emerald-600 font-bold uppercase">FREE SHIPPING</span>
                ) : (
                  <span className="font-bold text-slate-900">${shipping.toFixed(2)}</span>
                )}
              </div>

              {shipping > 0 && (
                <p className="text-[10px] text-slate-400 text-center leading-normal">
                  Add <strong className="text-slate-900 font-bold">${(300 - subtotal).toFixed(2)}</strong> more of items to unlock free shipping!
                </p>
              )}

              <div className="flex justify-between items-center pt-4 border-t border-slate-200 text-base font-extrabold text-slate-900">
                <span>Total Amount</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Coupons Input Form */}
            <div className="mb-6 pt-4 border-t border-slate-100">
              {coupon ? (
                <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
                  <div>
                    <span className="font-mono font-bold text-slate-800">{coupon.code}</span>
                    <p className="text-[10px] text-slate-400">Coupon Code Active</p>
                  </div>
                  <button
                    onClick={onRemoveCoupon}
                    className="text-[10px] font-bold text-red-500 hover:underline uppercase"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon}>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">Apply coupon code</label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="e.g. NEXWELCOME or SAVEMORE50"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 focus:border-black focus:bg-white p-2 rounded-lg text-xs uppercase font-mono tracking-wider focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs px-4 rounded-lg transition-colors"
                      id="apply-coupon-btn"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="text-[10px] text-red-600 mt-1 font-semibold">{couponError}</p>}
                  {couponSuccess && <p className="text-[10px] text-emerald-600 mt-1 font-semibold">{couponSuccess}</p>}
                </form>
              )}
            </div>

            {/* Next trigger: checkout */}
            <button
              onClick={() => onNavigate('checkout')}
              className="w-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition-all shadow flex items-center justify-center space-x-2"
              id="proceed-checkout-btn"
            >
              <span>PROCEED TO CHECKOUT</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center" id="empty-cart-view">
          <p className="text-base text-slate-500 italic mb-6">Your shopping cart is currently empty.</p>
          <button
            onClick={() => onNavigate('plp')}
            className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs px-8 py-3.5 rounded-xl shadow transition-colors"
          >
            EXPLORE THE STORE
          </button>
        </div>
      )}
    </div>
  );
}
