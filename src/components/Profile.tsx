/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User as UserType, Order, SupportTicket, Address, Product } from '../types';
import { Heart, Key, MapPin, ClipboardList, HelpCircle, Send, CheckCircle, Clock, Compass, Truck } from 'lucide-react';

interface ProfileProps {
  currentUser: UserType | null;
  orders: Order[];
  tickets: SupportTicket[];
  products: Product[];
  onAddAddress: (addr: Omit<Address, 'id'>) => void;
  onRemoveAddress: (id: string) => void;
  onCreateTicket: (subject: string, category: string, msg: string) => void;
  onToggleWishlist: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  onSimulateLogin: (email: string) => void;
}

export default function Profile({
  currentUser,
  orders,
  tickets,
  products,
  onAddAddress,
  onRemoveAddress,
  onCreateTicket,
  onToggleWishlist,
  onSelectProduct,
  onSimulateLogin
}: ProfileProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist' | 'addresses' | 'tickets' | 'auth'>('auth');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Addresses addition form states
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrTitle, setAddrTitle] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrZip, setAddrZip] = useState('');
  const [addrPhone, setAddrPhone] = useState('');

  // Support ticket state
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Billing');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSuccess, setTicketSuccess] = useState('');

  // Auth/Simulate state
  const [loginEmail, setLoginEmail] = useState('customer@nexcart.com');
  const [customEmail, setCustomEmail] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  useEffect(() => {
    if (currentUser) {
      setActiveTab('orders');
    } else {
      setActiveTab('auth');
    }
  }, [currentUser]);

  const handleCreateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrName || !addrStreet || !addrCity || !addrState || !addrZip) return;

    onAddAddress({
      title: addrTitle,
      fullName: addrName,
      street: addrStreet,
      city: addrCity,
      state: addrState,
      postalCode: addrZip,
      country: 'United States',
      phone: addrPhone,
      isDefault: false
    });

    setAddrName('');
    setAddrStreet('');
    setAddrCity('');
    setAddrState('');
    setAddrZip('');
    setAddrPhone('');
    setShowAddressForm(false);
  };

  const handleTicketCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMessage) return;

    onCreateTicket(ticketSubject, ticketCategory, ticketMessage);
    setTicketSubject('');
    setTicketMessage('');
    setTicketSuccess('Support Ticket submitted successfully. Our team will resolve it soon!');
    setTimeout(() => setTicketSuccess(''), 4000);
  };

  const handleSimulateLoginSubmit = (emailStr: string) => {
    onSimulateLogin(emailStr);
    setAuthSuccess('Authenticated successfully as ' + emailStr);
    setTimeout(() => setAuthSuccess(''), 3000);
  };

  // Filter user specific orders and tickets
  const userOrders = currentUser ? orders.filter(o => o.customerEmail === currentUser.email) : [];
  const userTickets = currentUser ? tickets.filter(t => t.userId === currentUser.id || t.userName === currentUser.name) : [];
  const userWishlistedProducts = currentUser 
    ? products.filter(p => currentUser.wishlist.includes(p.id)) 
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300" id="profile-page-container">
      {/* Header section with credentials summary */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-full bg-slate-950 text-white flex items-center justify-center text-xl font-bold font-display">
            {currentUser ? currentUser.name.charAt(0).toUpperCase() : '?'}
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {currentUser ? currentUser.name : 'Simulated Customer Profile'}
            </h1>
            <p className="text-xs text-slate-400">
              {currentUser ? `Active Member since ${new Date(currentUser.createdAt).toLocaleDateString()}` : 'Sign in to access addresses, wishlists, and tickets.'}
            </p>
          </div>
        </div>

        {currentUser && (
          <span className="bg-slate-900 text-white font-mono text-[10px] uppercase font-bold px-3 py-1 rounded-full tracking-wider">
            ASP.NET Role: {currentUser.role}
          </span>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Navigation Sidebar */}
        <aside className="w-full lg:w-56 shrink-0 bg-white border border-slate-200 rounded-xl p-4 self-start shadow-sm" id="profile-sidebar-tabs">
          <div className="space-y-1">
            {currentUser ? (
              <>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full text-left text-xs py-2 px-3 rounded-lg font-bold flex items-center space-x-2.5 transition-colors ${
                    activeTab === 'orders' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                  id="tab-orders-trigger"
                >
                  <ClipboardList className="w-4 h-4" />
                  <span>My Orders ({userOrders.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('wishlist')}
                  className={`w-full text-left text-xs py-2 px-3 rounded-lg font-bold flex items-center space-x-2.5 transition-colors ${
                    activeTab === 'wishlist' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                  id="tab-wishlist-trigger"
                >
                  <Heart className="w-4 h-4" />
                  <span>Saved Wishlist ({userWishlistedProducts.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('addresses')}
                  className={`w-full text-left text-xs py-2 px-3 rounded-lg font-bold flex items-center space-x-2.5 transition-colors ${
                    activeTab === 'addresses' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                  id="tab-addresses-trigger"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Address Book ({currentUser.addresses.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('tickets')}
                  className={`w-full text-left text-xs py-2 px-3 rounded-lg font-bold flex items-center space-x-2.5 transition-colors ${
                    activeTab === 'tickets' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                  id="tab-tickets-trigger"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Support Tickets ({userTickets.length})</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setActiveTab('auth')}
                className={`w-full text-left text-xs py-2 px-3 rounded-lg font-bold flex items-center space-x-2.5 transition-colors ${
                  activeTab === 'auth' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Key className="w-4 h-4" />
                <span>Identity Simulator</span>
              </button>
            )}
          </div>
        </aside>

        {/* Dynamic content section */}
        <div className="flex-1 min-w-0" id="profile-tab-content">
          {activeTab === 'auth' && (
            <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm max-w-lg mx-auto">
              <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center">
                <Key className="w-5 h-5 mr-2 text-slate-700" />
                ASP.NET Identity Gateway
              </h2>
              <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                Log in using pre-seeded reference accounts instantly to test guest cart merging and role-based permissions views.
              </p>

              {authSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-xs text-emerald-800 font-bold mb-4 flex items-center">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {authSuccess}
                </div>
              )}

              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 text-xs">
                  <span className="font-bold text-slate-800">Pre-seeded Profiles:</span>
                  <div className="flex flex-col gap-2 mt-2">
                    <button
                      onClick={() => handleSimulateLoginSubmit('customer@nexcart.com')}
                      className="text-left bg-white border border-slate-200 hover:border-black p-2.5 rounded-lg text-xs font-semibold flex justify-between items-center transition-all"
                      id="btn-login-customer"
                    >
                      <div>
                        <p className="font-bold text-slate-900">John Customer</p>
                        <p className="text-[10px] text-slate-400">customer@nexcart.com</p>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-slate-500">Log In →</span>
                    </button>
                    
                    <button
                      onClick={() => handleSimulateLoginSubmit('vloglife643@gmail.com')}
                      className="text-left bg-white border border-slate-200 hover:border-rose-500 p-2.5 rounded-lg text-xs font-semibold flex justify-between items-center transition-all"
                      id="btn-login-admin"
                    >
                      <div>
                        <p className="font-bold text-rose-600">Vlog Life (Admin)</p>
                        <p className="text-[10px] text-slate-400">vloglife643@gmail.com</p>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-rose-500">Admin Log In →</span>
                    </button>
                  </div>
                </div>

                {/* Custom login trigger */}
                <div className="pt-4 border-t border-slate-100">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Enter Any Email to Sign In</label>
                  <div className="flex space-x-2">
                    <input
                      type="email"
                      placeholder="custom-user@domain.com"
                      value={customEmail}
                      onChange={(e) => setCustomEmail(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 focus:border-black rounded-lg p-2 text-xs focus:outline-none"
                    />
                    <button
                      onClick={() => {
                        if (customEmail.trim()) {
                          handleSimulateLoginSubmit(customEmail.trim());
                          setCustomEmail('');
                        }
                      }}
                      className="bg-black hover:bg-slate-800 text-white text-xs font-bold px-4 rounded-lg transition-colors"
                    >
                      Authenticate
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider mb-4">Your Purchase Logs</h2>
              
              {userOrders.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {userOrders.map((ord) => (
                    <div
                      key={ord.id}
                      onClick={() => setSelectedOrder(ord)}
                      className="bg-white border border-slate-200 hover:border-black rounded-xl p-5 cursor-pointer shadow-sm transition-all"
                      id={`order-card-${ord.id}`}
                    >
                      <div className="flex justify-between items-start pb-3 border-b border-slate-100 mb-3">
                        <div>
                          <p className="font-mono font-bold text-slate-900 text-xs">ORDER #{ord.id}</p>
                          <p className="text-[10px] text-slate-400">{new Date(ord.createdAt).toLocaleString()}</p>
                        </div>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          ord.status === 'Delivered' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-700 animate-pulse'
                        }`}>
                          {ord.status}
                        </span>
                      </div>

                      <div className="space-y-2 mb-4">
                        {ord.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs text-slate-600">
                            <span className="truncate max-w-[200px]">{item.name}</span>
                            <span className="font-bold">x{item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-slate-50 text-xs">
                        <span className="text-slate-400 font-medium">Tracking: <strong className="font-mono text-slate-800">{ord.trackingNumber}</strong></span>
                        <span className="font-bold text-slate-900">${ord.total.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-slate-200 p-8 text-center rounded-xl">
                  <p className="text-xs text-slate-500 italic">No previous purchase records found for this account.</p>
                </div>
              )}

              {/* Order Logistics Tracker Timeline Modal if chosen */}
              {selectedOrder && (
                <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4 overflow-y-auto" id="logistics-tracker-modal">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 relative shadow-2xl animate-in zoom-in-95 duration-200">
                    <button
                      onClick={() => setSelectedOrder(null)}
                      className="absolute top-4 right-4 text-slate-400 hover:text-black font-bold uppercase text-xs"
                      id="close-tracker-btn"
                    >
                      Close
                    </button>

                    <h2 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-2 flex items-center">
                      <Truck className="w-5 h-5 mr-1.5 text-slate-700" />
                      Live Logistics Tracker
                    </h2>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-4">ORDER REFERENCE: #{selectedOrder.id}</p>

                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs mb-6">
                      <div className="flex justify-between text-slate-500">
                        <span>Total Items</span>
                        <span className="font-bold text-slate-900">{selectedOrder.items.reduce((s, i) => s + i.quantity, 0)} units</span>
                      </div>
                      <div className="flex justify-between mt-1 text-slate-500">
                        <span>Total Paid</span>
                        <span className="font-bold text-slate-900">${selectedOrder.total.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Timeline Elements list */}
                    <div className="relative border-l-2 border-slate-200 ml-3 space-y-6 text-xs">
                      {selectedOrder.timeline.map((evt, idx) => (
                        <div key={idx} className="relative pl-6">
                          <span className="absolute -left-[7px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white bg-slate-950"></span>
                          <div>
                            <p className="font-bold text-slate-900">{evt.title}</p>
                            <p className="text-slate-500 leading-normal mt-0.5">{evt.description}</p>
                            <p className="text-[10px] text-slate-400 mt-1">{new Date(evt.timestamp).toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider mb-6">Saved in Wishlist</h2>
              
              {userWishlistedProducts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {userWishlistedProducts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => onSelectProduct(p)}
                      className="bg-white border border-slate-200 p-4 rounded-xl flex items-center gap-4 cursor-pointer hover:border-slate-400 transition-colors"
                    >
                      <img src={p.images[0]} className="w-16 h-16 object-contain bg-slate-50 p-2 rounded-lg" />
                      <div className="flex-1">
                        <p className="font-bold text-slate-800 text-xs line-clamp-1">{p.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-semibold">{p.brandId}</p>
                        <p className="text-xs font-extrabold text-slate-900 mt-1">${p.price.toFixed(2)}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(p);
                        }}
                        className="text-xs text-rose-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-slate-200 p-8 rounded-xl text-center">
                  <p className="text-xs text-slate-500 italic mb-4">Your saved items list is empty.</p>
                  <button
                    onClick={() => onSelectProduct(products[0])}
                    className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2 rounded-lg"
                  >
                    View Catalog
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider">Address Directory Book</h2>
                {!showAddressForm && (
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-lg"
                  >
                    + Add Address
                  </button>
                )}
              </div>

              {/* Saved Addresses display */}
              {currentUser && currentUser.addresses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentUser.addresses.map((addr) => (
                    <div key={addr.id} className="bg-white border border-slate-200 p-4 rounded-xl relative shadow-sm">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider font-mono">{addr.title}</span>
                        {addr.isDefault && (
                          <span className="bg-slate-100 text-slate-700 text-[8px] px-1.5 py-0.5 rounded font-bold uppercase">Default Address</span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-900">{addr.fullName}</p>
                      <p className="text-xs text-slate-600 mt-1">{addr.street}</p>
                      <p className="text-xs text-slate-600">{addr.city}, {addr.state} {addr.postalCode}</p>
                      <p className="text-xs text-slate-400 mt-1">{addr.phone}</p>
                      
                      <button
                        onClick={() => onRemoveAddress(addr.id)}
                        className="absolute bottom-4 right-4 text-slate-400 hover:text-red-500 text-xs font-semibold uppercase"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No saved addresses found.</p>
              )}

              {/* Add address sub form */}
              {showAddressForm && (
                <form onSubmit={handleCreateAddress} className="bg-white border border-slate-200 p-6 rounded-xl space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-2">Add New Record</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Label</label>
                      <input
                        type="text"
                        required
                        value={addrTitle}
                        onChange={(e) => setAddrTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={addrName}
                        onChange={(e) => setAddrName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Street address</label>
                    <input
                      type="text"
                      required
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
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
                        className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">State</label>
                      <input
                        type="text"
                        required
                        value={addrState}
                        onChange={(e) => setAddrState(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">ZIP</label>
                      <input
                        type="text"
                        required
                        value={addrZip}
                        onChange={(e) => setAddrZip(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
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
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                    />
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <button type="submit" className="bg-black text-white text-xs font-bold px-4 py-2 rounded-lg">Save</button>
                    <button type="button" onClick={() => setShowAddressForm(false)} className="border border-slate-200 px-4 py-2 text-xs rounded-lg">Cancel</button>
                  </div>
                </form>
              )}
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="space-y-6">
              <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider mb-4">Support Inquiries</h2>

              {ticketSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-xs text-emerald-800 font-bold flex items-center mb-4">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {ticketSuccess}
                </div>
              )}

              {/* Create ticket form */}
              <form onSubmit={handleTicketCreate} className="bg-slate-50 border border-slate-200 p-5 rounded-xl space-y-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Submit Support Request</span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Subject Title</label>
                    <input
                      type="text"
                      required
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      placeholder="e.g. Broken tracking link"
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Category</label>
                    <select
                      value={ticketCategory}
                      onChange={(e) => setTicketCategory(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-black font-semibold"
                    >
                      <option value="Billing">Billing & Refunds</option>
                      <option value="Delivery">Delivery & Logistics</option>
                      <option value="Technical">Technical Error</option>
                      <option value="Warranty">Product Warranty</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Detailed Message</label>
                  <textarea
                    required
                    rows={4}
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    placeholder="Describe your issue with exact details for the engineering desk..."
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-black"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="bg-black hover:bg-slate-800 text-white font-bold text-xs px-6 py-2 rounded-lg flex items-center space-x-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Ticket</span>
                </button>
              </form>

              {/* View active/resolved ticket list */}
              <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto pr-2">
                {userTickets.length > 0 ? (
                  userTickets.map((tkt) => (
                    <div key={tkt.id} className="py-4 first:pt-0">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-bold text-slate-900 text-xs">{tkt.subject}</p>
                          <p className="text-[9px] text-slate-400">{new Date(tkt.createdAt).toLocaleString()} · Category: {tkt.category}</p>
                        </div>
                        <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                          tkt.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600 animate-pulse'
                        }`}>
                          {tkt.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-normal bg-slate-50 p-2.5 rounded border border-slate-100">{tkt.message}</p>

                      {/* Ticket responses thread */}
                      {tkt.replies.length > 0 && (
                        <div className="mt-3.5 ml-4 space-y-2 border-l-2 border-slate-200 pl-4 text-[11px]">
                          {tkt.replies.map((rep, rIdx) => (
                            <div key={rIdx} className="bg-slate-50/50 p-2 rounded">
                              <span className="font-bold text-slate-900 block">{rep.senderName}</span>
                              <p className="text-slate-600 mt-0.5">{rep.message}</p>
                              <span className="text-[9px] text-slate-400">{new Date(rep.createdAt).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No previously submitted tickets found.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
