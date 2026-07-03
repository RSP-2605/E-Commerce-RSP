/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CreditCard, Truck, Shield, Sparkles, CheckCircle, AlertTriangle, ArrowRight, Printer, RefreshCw } from 'lucide-react';
import { CartItem, Product, Coupon, Address, Order, OrderItem } from '../types';

interface CheckoutProps {
  cart: CartItem[];
  products: Product[];
  coupon: Coupon | null;
  addresses: Address[];
  onAddAddress: (addr: Omit<Address, 'id'>) => void;
  onPlaceOrder: (order: Omit<Order, 'id' | 'createdAt' | 'trackingNumber' | 'timeline'>) => Promise<Order>;
  currentUserEmail: string;
  onClearCart: () => void;
  onNavigate: (view: string) => void;
}

export default function Checkout({
  cart,
  products,
  coupon,
  addresses,
  onAddAddress,
  onPlaceOrder,
  currentUserEmail,
  onClearCart,
  onNavigate
}: CheckoutProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Shipping, 2: Payment, 3: Outcome Success/Failure
  
  // Addresses selection states
  const [selectedAddressId, setSelectedAddressId] = useState<string>(addresses[0]?.id || '');
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  
  // New Address form states
  const [addrTitle, setAddrTitle] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrZip, setAddrZip] = useState('');
  const [addrPhone, setAddrPhone] = useState('');

  // Payment simulator states
  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'UPI' | 'Wallet' | 'NetBanking' | 'COD'>('Card');
  const [simulationMode, setSimulationMode] = useState<'Success' | 'Failed' | 'Cancelled'>('Success');
  const [loadingPayment, setLoadingPayment] = useState(false);
  
  // Card input states
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 0000'); // pre-filled with success card ending
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCVV, setCardCVV] = useState('382');
  const [upiId, setUpiId] = useState('john@okaxis');

  // Final Placed Order Ref
  const [finalOrder, setFinalOrder] = useState<Order | null>(null);
  const [paymentLog, setPaymentLog] = useState('');

  // Map products
  const cartWithProducts = cart.map(item => {
    const prod = products.find(p => p.id === item.productId);
    return { ...item, product: prod };
  }).filter(item => item.product !== undefined) as (CartItem & { product: Product })[];

  // Subtotal Calculation
  const subtotal = cartWithProducts.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  // Discount Calculation
  let discount = 0;
  if (coupon) {
    if (coupon.discountType === 'percentage') {
      discount = (subtotal * coupon.value) / 100;
    } else {
      discount = coupon.value;
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discount);
  const tax = discountedSubtotal * 0.0825;
  const shipping = subtotal > 300 || subtotal === 0 ? 0 : 15.00;
  const total = discountedSubtotal + tax + shipping;

  const handleAddNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrName || !addrStreet || !addrCity || !addrState || !addrZip) return;

    const newAddr: Omit<Address, 'id'> = {
      title: addrTitle,
      fullName: addrName,
      street: addrStreet,
      city: addrCity,
      state: addrState,
      postalCode: addrZip,
      country: 'United States',
      phone: addrPhone,
      isDefault: false
    };

    onAddAddress(newAddr);
    setShowNewAddressForm(false);
    // Address list updates in props, we will automatically pick up the newest in state effect if needed or let the user choose.
  };

  const handleProcessPaymentSimulate = async () => {
    setLoadingPayment(true);
    
    // Simulate API network ping
    setTimeout(async () => {
      try {
        const response = await fetch('/api/payments/charge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: total,
            method: paymentMethod,
            cardNumber,
            upiId,
            simulationMode
          })
        });

        const chargeResult = await response.json();
        setPaymentLog(chargeResult.log);

        if (chargeResult.status === 'Success') {
          // Construct orders items
          const orderItems: OrderItem[] = cartWithProducts.map(item => ({
            productId: item.productId,
            name: item.product.name,
            image: item.product.images[0],
            price: item.product.price,
            quantity: item.quantity,
            selectedColor: item.selectedColor,
            selectedSize: item.selectedSize
          }));

          const addressToShip = addresses.find(a => a.id === selectedAddressId) || addresses[0] || {
            id: 'addr-fallback',
            title: 'Shipping Address',
            fullName: 'Guest User',
            street: '123 Test Blvd',
            city: 'Silicon Valley',
            state: 'CA',
            postalCode: '94043',
            country: 'United States',
            phone: '+15550000',
            isDefault: true
          };

          const orderPayload = {
            userId: currentUserEmail ? 'customer-user' : 'guest-user',
            customerName: addressToShip.fullName,
            customerEmail: currentUserEmail || 'guest@nexcart.com',
            items: orderItems,
            subtotal,
            discount,
            tax,
            shipping,
            total,
            status: 'Pending' as const,
            paymentDetails: {
              id: `pay-${Date.now()}`,
              method: paymentMethod,
              transactionId: chargeResult.transactionId,
              referenceNumber: chargeResult.referenceNumber,
              status: 'Success' as const,
              log: chargeResult.log
            },
            shippingAddress: addressToShip
          };

          const placed = await onPlaceOrder(orderPayload);
          setFinalOrder(placed);
          onClearCart();
          setStep(3); // success view
        } else {
          // Failed or Cancelled
          setStep(3); // failure outcome view to display response log
        }
      } catch (err) {
        setPaymentLog('Error: Server side payment simulation connection timeout.');
        setStep(3);
      } finally {
        setLoadingPayment(false);
      }
    }, 2000); // 2 second mock load to enjoy the animation!
  };

  const printInvoice = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="checkout-page-container">
      {/* Step Indicators Header */}
      <div className="flex justify-between items-center max-w-lg mx-auto mb-12 border-b border-slate-200 pb-4" id="checkout-progress">
        <div className={`flex flex-col items-center ${step >= 1 ? 'text-black font-extrabold' : 'text-slate-400'}`}>
          <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center mb-1">1</span>
          <span className="text-[10px] uppercase tracking-wider">Shipping</span>
        </div>
        <div className="w-16 h-0.5 bg-slate-200"></div>
        <div className={`flex flex-col items-center ${step >= 2 ? 'text-black font-extrabold' : 'text-slate-400'}`}>
          <span className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center mb-1 ${step >= 2 ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-500'}`}>2</span>
          <span className="text-[10px] uppercase tracking-wider">Secure Payment</span>
        </div>
        <div className="w-16 h-0.5 bg-slate-200"></div>
        <div className={`flex flex-col items-center ${step >= 3 ? 'text-black font-extrabold' : 'text-slate-400'}`}>
          <span className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center mb-1 ${step >= 3 ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-500'}`}>3</span>
          <span className="text-[10px] uppercase tracking-wider">Order Status</span>
        </div>
      </div>

      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12" id="checkout-step-1">
          {/* Left Columns: Address Book selection */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center">
                <Truck className="w-5 h-5 mr-2 text-slate-600" />
                Select Delivery Address
              </h2>

              {addresses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedAddressId === addr.id
                          ? 'border-black bg-slate-50'
                          : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold uppercase text-slate-400 font-mono tracking-wider">{addr.title}</span>
                        {selectedAddressId === addr.id && (
                          <span className="bg-black text-white text-[8px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Selected</span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-900 mt-2">{addr.fullName}</p>
                      <p className="text-xs text-slate-600 mt-1">{addr.street}</p>
                      <p className="text-xs text-slate-600">{addr.city}, {addr.state} {addr.postalCode}</p>
                      <p className="text-xs text-slate-400 mt-1.5">{addr.phone}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic mb-6">No saved shipping addresses found. Please enter details below.</p>
              )}

              {/* Toggle Add Address Form button */}
              {!showNewAddressForm && (
                <button
                  onClick={() => setShowNewAddressForm(true)}
                  className="bg-slate-50 text-slate-900 border border-slate-200 hover:border-black text-xs font-bold px-4 py-2 rounded-lg transition-colors"
                  id="add-address-trigger-btn"
                >
                  + Add New Shipping Address
                </button>
              )}

              {/* Sub-form: Add Address */}
              {showNewAddressForm && (
                <form onSubmit={handleAddNewAddress} className="border-t border-slate-100 pt-6 mt-6 space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-2">New Address Parameters</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Address Label (e.g. Home, Office)</label>
                      <input
                        type="text"
                        required
                        value={addrTitle}
                        onChange={(e) => setAddrTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={addrName}
                        onChange={(e) => setAddrName(e.target.value)}
                        placeholder="e.g. Liam Mercer"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Street Address</label>
                    <input
                      type="text"
                      required
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      placeholder="e.g. 500 Titanium Way, Suite A"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">City</label>
                      <input
                        type="text"
                        required
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">State / Province</label>
                      <input
                        type="text"
                        required
                        value={addrState}
                        onChange={(e) => setAddrState(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">ZIP / Postal Code</label>
                      <input
                        type="text"
                        required
                        value={addrZip}
                        onChange={(e) => setAddrZip(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <button
                      type="submit"
                      className="bg-black hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-lg"
                    >
                      Save Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNewAddressForm(false)}
                      className="border border-slate-200 hover:border-black text-slate-700 font-bold text-xs px-4 py-2 rounded-lg"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Address chosen confirmation block */}
            <div className="flex justify-end">
              <button
                onClick={() => setStep(2)}
                disabled={addresses.length === 0 && !selectedAddressId}
                className="bg-slate-950 hover:bg-slate-800 disabled:bg-slate-200 text-white font-bold text-xs px-8 py-3 rounded-xl transition-all shadow flex items-center space-x-2"
                id="shipping-next-btn"
              >
                <span>PROCEED TO SECURE PAYMENT</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Mini Orders summary items info panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm self-start">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-4 pb-2 border-b border-slate-100">
              Checkout Bag Items
            </h3>
            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto mb-6 pr-2">
              {cartWithProducts.map(item => (
                <div key={item.id} className="py-2.5 flex items-center space-x-3 text-xs">
                  <img src={item.product.images[0]} className="w-10 h-10 object-contain bg-slate-50 rounded" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 truncate">{item.product.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono">Qty: {item.quantity} · ${item.product.price.toFixed(2)} each</p>
                  </div>
                  <span className="font-bold text-slate-900">${(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Cart Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {coupon && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount ({coupon.code})</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax Estimation (8.25%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span>${shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-3 border-t border-slate-100">
                <span>Total Charge</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12" id="checkout-step-2">
          {/* Payment Method forms & Simulated Outcome controls */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider mb-6 flex items-center">
                <CreditCard className="w-5 h-5 mr-2 text-slate-600" />
                Select Payment Simulation Gateway
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6" id="payment-methods-grid">
                {(['Card', 'UPI', 'NetBanking', 'COD'] as const).map((method) => (
                  <button
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`p-3 rounded-xl border-2 font-bold text-xs text-center transition-all ${
                      paymentMethod === method
                        ? 'border-black bg-slate-50 text-black'
                        : 'border-slate-200 text-slate-500 hover:border-slate-400'
                    }`}
                  >
                    {method === 'Card' ? 'Credit/Debit Card' : method}
                  </button>
                ))}
              </div>

              {/* Simulation Result Controller toggles to meet instructions perfectly */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
                <span className="text-[10px] font-bold uppercase text-amber-800 block mb-1.5 flex items-center">
                  <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-600" />
                  Simulation Controller (Configure Result)
                </span>
                <p className="text-[11px] text-amber-700 leading-normal mb-3">
                  This e-commerce engine utilizes an <code>IPaymentService</code> interface. You can simulate success, decline, or user cancellation below.
                </p>
                <div className="flex gap-2">
                  {(['Success', 'Failed', 'Cancelled'] as const).map((outcome) => (
                    <button
                      key={outcome}
                      onClick={() => setSimulationMode(outcome)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                        simulationMode === outcome
                          ? 'bg-amber-800 text-white shadow'
                          : 'bg-white text-amber-800 border border-amber-300 hover:bg-amber-100'
                      }`}
                      id={`simulate-outcome-${outcome.toLowerCase()}`}
                    >
                      {outcome} Outcome
                    </button>
                  ))}
                </div>
              </div>

              {/* Display specific payment type forms */}
              {paymentMethod === 'Card' && (
                <div className="space-y-4" id="card-form">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Dummy Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4111 1111 1111 0000"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-black rounded-lg p-2.5 text-xs font-mono"
                    />
                    <p className="text-[9px] text-slate-400 mt-1">Hint: End card with '0000' for Success, '1111' for Decline, '2222' for Cancelled.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Expiration Date</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">CVV / CVN</label>
                      <input
                        type="text"
                        value={cardCVV}
                        onChange={(e) => setCardCVV(e.target.value)}
                        placeholder="3-digit security code"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'UPI' && (
                <div className="space-y-4" id="upi-form">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">UPI Address (VPA)</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. name@upi"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-mono focus:border-black"
                    />
                    <p className="text-[9px] text-slate-400 mt-1">Hint: Type 'fail' or 'cancel' inside the VPA string to simulate those outcomes instantly.</p>
                  </div>
                </div>
              )}

              {paymentMethod === 'NetBanking' && (
                <div className="space-y-2 text-xs text-slate-600">
                  <p>Choose your bank from the simulated list below:</p>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:outline-none">
                    <option>Chase bank Premium Checking</option>
                    <option>Bank of America Elite</option>
                    <option>Wells Fargo Corporate</option>
                    <option>Citibank Access</option>
                  </select>
                </div>
              )}

              {paymentMethod === 'COD' && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  <strong>Cash on Delivery selected:</strong> No instant credit cards or online credentials needed. You will hand off cash upon secure physical packet handover at the shipping address destination.
                </div>
              )}
            </div>

            {/* Back to Step 1 or charge simulation trigger */}
            <div className="flex justify-between items-center">
              <button
                onClick={() => setStep(1)}
                className="text-xs font-bold text-slate-500 hover:text-black uppercase tracking-wider"
              >
                ← Back to Shipping
              </button>

              {loadingPayment ? (
                <button
                  disabled
                  className="bg-slate-900 text-white font-bold text-xs px-8 py-3 rounded-xl flex items-center space-x-2"
                >
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Processing Secure Dummy Charge...</span>
                </button>
              ) : (
                <button
                  onClick={handleProcessPaymentSimulate}
                  className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs px-8 py-3 rounded-xl shadow flex items-center space-x-2"
                  id="submit-payment-btn"
                >
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>PAY ${total.toFixed(2)} SECURELY</span>
                </button>
              )}
            </div>
          </div>

          {/* Right column Summary review */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm self-start">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-4 pb-2 border-b border-slate-100">
              Billing Verification
            </h3>
            <div className="text-xs text-slate-600 space-y-3">
              <div className="flex justify-between">
                <span>Total Items</span>
                <span className="font-bold text-slate-900">{cart.reduce((sum, item) => sum + item.quantity, 0)} units</span>
              </div>
              <div className="flex justify-between">
                <span>Method Chosen</span>
                <span className="font-mono text-slate-900 font-bold uppercase">{paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>Simulation Outcome</span>
                <span className="font-bold text-amber-600 uppercase">{simulationMode} Mode</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-3 border-t border-slate-100">
                <span>Final Billing</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="max-w-2xl mx-auto" id="checkout-step-3">
          {finalOrder ? (
            /* Success screen with printer friendly invoice rendering */
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-md" id="checkout-success-panel">
              <div className="text-center mb-8">
                <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Order Confirmed Successfully!</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Thank you for shopping. Your invoice and logistics tracking codes have been updated.
                </p>
              </div>

              {/* Live Invoice Container */}
              <div className="border border-slate-200 rounded-xl p-6 bg-slate-50 text-xs text-slate-800 mb-8" id="invoice-receipt">
                <div className="flex justify-between border-b border-slate-200 pb-4 mb-4">
                  <div>
                    <h2 className="text-sm font-black tracking-tighter text-slate-900">NEXCART E-COMMERCE CORP</h2>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">Premium reference engine</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">INVOICE #{finalOrder.id}</p>
                    <p className="text-[10px] text-slate-400">Date: {new Date(finalOrder.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 pb-4 mb-4 border-b border-slate-200">
                  <div>
                    <span className="font-bold text-slate-400 uppercase text-[9px]">Shipped To</span>
                    <p className="font-bold mt-1">{finalOrder.shippingAddress.fullName}</p>
                    <p>{finalOrder.shippingAddress.street}</p>
                    <p>{finalOrder.shippingAddress.city}, {finalOrder.shippingAddress.state} {finalOrder.shippingAddress.postalCode}</p>
                    <p>Phone: {finalOrder.shippingAddress.phone}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-400 uppercase text-[9px]">Logistics Tracking</span>
                    <p className="font-mono font-bold text-slate-800 mt-1">{finalOrder.trackingNumber}</p>
                    <span className="inline-block mt-1 bg-slate-900 text-white text-[9px] px-2 py-0.5 rounded uppercase font-bold">
                      Carrier Status: {finalOrder.status}
                    </span>
                  </div>
                </div>

                {/* Items grid */}
                <div className="divide-y divide-slate-100 mb-4">
                  {finalOrder.items.map((item, idx) => (
                    <div key={idx} className="py-2.5 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-slate-900">{item.name}</p>
                        {item.selectedColor && <span className="text-[9px] text-slate-400 mr-2">Color: {item.selectedColor}</span>}
                        {item.selectedSize && <span className="text-[9px] text-slate-400">Spec: {item.selectedSize}</span>}
                      </div>
                      <span className="font-mono text-slate-700 font-semibold">
                        {item.quantity} x ${item.price.toFixed(2)} = ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Totals table */}
                <div className="border-t border-slate-200 pt-3 space-y-1.5 text-right font-medium">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span>${finalOrder.subtotal.toFixed(2)}</span>
                  </div>
                  {finalOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-bold">
                      <span>Voucher Discount</span>
                      <span>-${finalOrder.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-500">
                    <span>Tax Estimation (8.25%)</span>
                    <span>${finalOrder.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Shipping Fee</span>
                    <span>${finalOrder.shipping === 0 ? 'FREE' : `$${finalOrder.shipping.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-200">
                    <span>Final Amount Charged</span>
                    <span>${finalOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Secure payload audit logs */}
                <div className="mt-6 pt-4 border-t border-slate-200 text-[10px] text-slate-400 font-mono">
                  <p className="font-bold uppercase mb-1">Secure SQL Server Payment Log Reference</p>
                  <p className="bg-slate-900 p-2.5 rounded text-slate-300 leading-normal select-all">
                    {finalOrder.paymentDetails.log}
                  </p>
                </div>
              </div>

              {/* Action bar triggers */}
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={printInvoice}
                  className="flex-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs py-2.5 rounded-lg flex items-center justify-center space-x-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>PRINT / SAVE PDF INVOICE</span>
                </button>
                <button
                  onClick={() => onNavigate('plp')}
                  className="flex-1 bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-lg text-center"
                >
                  CONTINUE SHOPPING
                </button>
              </div>
            </div>
          ) : (
            /* Decline or cancel simulation outcome screen */
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-md" id="checkout-failure-panel">
              <div className="text-center mb-6">
                <AlertTriangle className="w-16 h-16 text-rose-500 mx-auto mb-4" />
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  {simulationMode === 'Failed' ? 'Payment Transaction Declined' : 'Checkout Flow Cancelled'}
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  The simulated payment gateway returned a non-success response state.
                </p>
              </div>

              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-800 font-mono mb-8">
                <strong className="block mb-1.5 uppercase tracking-wider text-[10px]">Payment Decline Log:</strong>
                <p>{paymentLog || 'The transaction session was cancelled by user requests.'}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-lg"
                >
                  RETRY SIMULATED CHECKOUT
                </button>
                <button
                  onClick={() => onNavigate('cart')}
                  className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs py-2.5 rounded-lg"
                >
                  RETURN TO SHOPPING CART
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
