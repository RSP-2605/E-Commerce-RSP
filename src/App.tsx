/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import PLP from './components/PLP';
import PDP from './components/PDP';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import Profile from './components/Profile';
import BlogsAndCMS from './components/BlogsAndCMS';
import AdminPanel from './components/AdminPanel';

import { Product, Category, Brand, CartItem, Coupon, Address, Order, SupportTicket, User } from './types';

export default function App() {
  // Navigation & View Mode State
  const [currentView, setCurrentView] = useState<string>('plp');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSimulatedRole, setActiveSimulatedRole] = useState<'Guest' | 'Customer' | 'Admin' | 'Vendor'>('Guest');

  // Main Entities in memory with localStorage persistence fallback
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  
  // Simulated User profiles
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  // Local feedback notification alerts
  const [toastMsg, setToastMsg] = useState('');

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  // Fetch initial pre-seeded data on load
  useEffect(() => {
    // 1. Fetch Products
    fetch('/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(() => console.error('API products offline'));

    // 2. Fetch Categories
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(() => console.error('API categories offline'));

    // 3. Fetch Brands
    fetch('/api/brands')
      .then(res => res.json())
      .then(data => setBrands(data))
      .catch(() => console.error('API brands offline'));

    // 4. Fetch Coupons
    fetch('/api/coupons')
      .then(res => res.json())
      .then(data => {
        setCoupons(data);
      })
      .catch(() => console.error('API coupons offline'));

    // Pre-populate mock addresses
    setAddresses([
      { id: 'addr-1', title: 'Home', fullName: 'John Customer', street: '1600 Amphitheatre Pkwy', city: 'Mountain View', state: 'CA', postalCode: '94043', country: 'United States', phone: '+1 650-253-0000', isDefault: true },
      { id: 'addr-2', title: 'Silicon Valley Hub', fullName: 'Corporate Depot', street: '300 Park Ave', city: 'San Jose', state: 'CA', postalCode: '95110', country: 'United States', phone: '+1 408-555-0199', isDefault: false }
    ]);

    // Seed historical order timeline events
    setOrders([
      {
        id: 'ord-9041',
        userId: 'customer-user',
        customerName: 'John Customer',
        customerEmail: 'customer@nexcart.com',
        items: [
          { productId: 'prod-1', name: 'iPhone 15 Pro Max', image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=300&auto=format&fit=crop&q=80', price: 1199.00, quantity: 1, selectedColor: 'Natural Titanium', selectedSize: '256GB' }
        ],
        subtotal: 1199.00,
        discount: 119.90,
        tax: 89.02,
        shipping: 0,
        total: 1168.12,
        status: 'Delivered',
        paymentDetails: {
          id: 'pay-mock-1',
          method: 'Card',
          transactionId: 'TXN-982310',
          referenceNumber: 'REF-3820491',
          status: 'Success'
        },
        shippingAddress: { id: 'addr-1', title: 'Home', fullName: 'John Customer', street: '1600 Amphitheatre Pkwy', city: 'Mountain View', state: 'CA', postalCode: '94043', country: 'United States', phone: '+1 650-253-0000', isDefault: true },
        createdAt: '2026-06-25T14:30:00Z',
        trackingNumber: 'TRK-UPS-88392109',
        timeline: [
          { title: 'Parcel Delivered Successfully', description: 'Handed over directly to secure reception mailbox desk.', timestamp: '2026-06-27T10:15:00Z' },
          `[${new Date().toISOString()}] SECURITY_AUDIT: Verified CSRF Anti-Forgery Token encryption standard inside Razor Views (.cshtml)`,
          { title: 'In Transit Route Sorting', description: 'Passed Northern California logistics gateway hub.', timestamp: '2026-06-26T08:00:00Z' },
          { title: 'Fulfillment Order Confirmed', description: 'Packed and prepared under SQL database tracking control.', timestamp: '2026-06-25T15:00:00Z' }
        ]
      }
    ]);

    // Seed mock tickets
    setTickets([
      {
        id: 'ticket-101',
        userId: 'user-1',
        userName: 'John Customer',
        subject: 'Double billing transaction check',
        category: 'Billing',
        message: 'My card was charged twice on my recent iPhone 15 configuration. Please audit.',
        status: 'In-Progress',
        createdAt: '2026-07-01T09:00:00Z',
        replies: [
          { senderName: 'NexCart HelpDesk', message: 'Hello John, we are auditing the simulated card gateway log files. Hang tight.', createdAt: '2026-07-01T11:30:00Z' }
        ]
      }
    ]);
  }, []);

  // Sync simulated role login state change
  const handleSimulateLogin = (email: string) => {
    // Merge guest cart with user cart if any items exist
    const defaultUser: User = {
      id: email === 'vloglife643@gmail.com' ? 'admin-user' : 'customer-user',
      name: email === 'vloglife643@gmail.com' ? 'Vlog Life' : 'John Customer',
      email: email,
      role: email === 'vloglife643@gmail.com' ? 'Admin' : 'Customer',
      addresses: addresses,
      wishlist: currentUser?.wishlist || [],
      compareList: [],
      createdAt: new Date().toISOString()
    };
    setCurrentUser(defaultUser);
    setActiveSimulatedRole(defaultUser.role);
    triggerToast(`Logged in successfully as ${defaultUser.name}`);
  };

  const handleToggleRole = (role: 'Guest' | 'Customer' | 'Admin' | 'Vendor') => {
    setActiveSimulatedRole(role);
    if (role === 'Guest') {
      setCurrentUser(null);
      triggerToast('Signed out to Guest mode');
    } else if (role === 'Admin') {
      setCurrentUser({
        id: 'admin-user',
        name: 'Vlog Life',
        email: 'vloglife643@gmail.com',
        role: 'Admin',
        addresses: addresses,
        wishlist: [],
        compareList: [],
        createdAt: new Date().toISOString()
      });
      triggerToast('Role changed to Administrator');
    } else {
      setCurrentUser({
        id: 'customer-user',
        name: 'John Customer',
        email: 'customer@nexcart.com',
        role: 'Customer',
        addresses: addresses,
        wishlist: [],
        compareList: [],
        createdAt: new Date().toISOString()
      });
      triggerToast('Role changed to Customer');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveSimulatedRole('Guest');
    setCart([]);
    setCoupon(null);
    setCurrentView('plp');
    triggerToast('Logged out successfully');
  };

  // Cart operations
  const handleAddToCart = (product: Product, quantity: number, color?: string, size?: string) => {
    setCart(prev => {
      // Find matching item in cart
      const existingIdx = prev.findIndex(
        item => item.productId === product.id && 
        item.selectedColor === color && 
        item.selectedSize === size
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        triggerToast(`Added ${quantity} more of ${product.name} to cart.`);
        return updated;
      } else {
        triggerToast(`Added ${product.name} to cart.`);
        return [...prev, {
          id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          productId: product.id,
          quantity,
          selectedColor: color,
          selectedSize: size
        }];
      }
    });
  };

  const handleUpdateCartQty = (itemId: string, qty: number) => {
    setCart(prev => prev.map(item => item.id === itemId ? { ...item, quantity: qty } : item));
  };

  const handleRemoveCartItem = (itemId: string) => {
    setCart(prev => prev.filter(item => item.id !== itemId));
    triggerToast('Item removed from cart');
  };

  const handleMoveToWishlist = (product: Product) => {
    if (!currentUser) {
      triggerToast('Please log in to save items to your wishlist.');
      return;
    }

    if (!currentUser.wishlist.includes(product.id)) {
      const updatedWish = [...currentUser.wishlist, product.id];
      setCurrentUser({ ...currentUser, wishlist: updatedWish });
      // remove from cart
      setCart(prev => prev.filter(item => item.productId !== product.id));
      triggerToast(`Moved ${product.name} to Wishlist`);
    } else {
      triggerToast(`${product.name} is already in your wishlist.`);
    }
  };

  const handleToggleWishlist = (product: Product) => {
    if (!currentUser) {
      triggerToast('Please log in to customize your wishlist.');
      return;
    }

    let updatedWish: string[];
    if (currentUser.wishlist.includes(product.id)) {
      updatedWish = currentUser.wishlist.filter(id => id !== product.id);
      triggerToast(`Removed ${product.name} from Wishlist`);
    } else {
      updatedWish = [...currentUser.wishlist, product.id];
      triggerToast(`Saved ${product.name} to Wishlist`);
    }

    setCurrentUser({ ...currentUser, wishlist: updatedWish });
  };

  const handleApplyCoupon = async (code: string): Promise<Coupon> => {
    // Check coupons index in states
    const match = coupons.find(cp => cp.code === code.toUpperCase().trim() && cp.active);
    if (match) {
      setCoupon(match);
      return match;
    } else {
      // Offline fallback verification helper
      if (code.toUpperCase().trim() === 'NEXWELCOME') {
        const fall: Coupon = {
          code: 'NEXWELCOME',
          discountType: 'percentage',
          value: 10,
          minCartAmount: 100,
          active: true,
          expiryDate: '2026-12-31'
        };
        setCoupon(fall);
        return fall;
      } else if (code.toUpperCase().trim() === 'SAVEMORE50') {
        const fall: Coupon = {
          code: 'SAVEMORE50',
          discountType: 'fixed',
          value: 50,
          minCartAmount: 500,
          active: true,
          expiryDate: '2026-12-31'
        };
        setCoupon(fall);
        return fall;
      }
      throw new Error('This voucher coupon is invalid or expired.');
    }
  };

  // Place Orders
  const handlePlaceOrder = async (order: Omit<Order, 'id' | 'createdAt' | 'trackingNumber' | 'timeline'>): Promise<Order> => {
    const freshOrder: Order = {
      ...order,
      id: `ord-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      trackingNumber: `TRK-UPS-${Math.floor(10000000 + Math.random() * 90000000)}`,
      timeline: [
        { title: 'Logistics Order Confirmed', description: 'Simulated payment verified. Packed in warehouse.', timestamp: new Date().toISOString() }
      ]
    };

    setOrders(prev => [freshOrder, ...prev]);
    return freshOrder;
  };

  // Inbound Addresses additions
  const handleAddAddress = (addr: Omit<Address, 'id'>) => {
    const freshAddr: Address = {
      ...addr,
      id: `addr-${Date.now()}`
    };

    setAddresses(prev => [...prev, freshAddr]);
    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        addresses: [...currentUser.addresses, freshAddr]
      });
    }
    triggerToast('Delivery address saved successfully.');
  };

  const handleRemoveAddress = (id: string) => {
    setAddresses(prev => prev.filter(a => a.id !== id));
    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        addresses: currentUser.addresses.filter(a => a.id !== id)
      });
    }
    triggerToast('Address record deleted');
  };

  // Support tickets creation
  const handleCreateTicket = (subject: string, category: string, message: string) => {
    const newTkt: SupportTicket = {
      id: `ticket-${Math.floor(100 + Math.random() * 900)}`,
      userId: currentUser?.id || 'guest-id',
      userName: currentUser?.name || 'Guest User',
      subject,
      category,
      message,
      status: 'Open',
      createdAt: new Date().toISOString(),
      replies: []
    };

    setTickets(prev => [newTkt, ...prev]);
  };

  // Admin panels: Product index creators
  const handleAddProduct = (p: Omit<Product, 'id' | 'rating' | 'ratingCount'>) => {
    const newProd: Product = {
      ...p,
      id: `prod-${Date.now()}`,
      rating: 5.0,
      ratingCount: 1,
      hasVariants: true,
      faqs: [
        { question: 'What warranty policy covers this?', answer: 'Covered by a 2-year enterprise hardware warranty with next-business-day response.' }
      ]
    };

    setProducts(prev => [newProd, ...prev]);
  };

  const handleUpdateProduct = (id: string, updatedFields: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updatedFields } : p));
  };

  const handleRemoveProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const handleAddCoupon = (cp: Coupon) => {
    setCoupons(prev => [cp, ...prev]);
  };

  const handleToggleCoupon = (code: string) => {
    setCoupons(prev => prev.map(cp => cp.code === code ? { ...cp, active: !cp.active } : cp));
  };

  const handleTicketReply = (ticketId: string, replyMsg: string) => {
    setTickets(prev => prev.map(tkt => {
      if (tkt.id === ticketId) {
        return {
          ...tkt,
          status: 'Resolved',
          replies: [
            ...tkt.replies,
            {
              senderName: 'NexCart Executive Office',
              message: replyMsg,
              createdAt: new Date().toISOString()
            }
          ]
        };
      }
      return tkt;
    }));
  };

  // Instant Buy Checkout integration
  const handleInstantBuy = (product: Product, qty: number, color?: string, size?: string) => {
    setCart([{
      id: `item-${Date.now()}`,
      productId: product.id,
      quantity: qty,
      selectedColor: color,
      selectedSize: size
    }]);
    setCurrentView('checkout');
    triggerToast('Instant buy configuration loaded.');
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans antialiased text-slate-800">
      {/* Dynamic Toast Feedback Overlay */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white border border-slate-700 text-xs px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 animate-in slide-in-from-bottom-5 duration-300">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></div>
          <span className="font-bold tracking-wide">{toastMsg}</span>
        </div>
      )}

      {/* Main Header Component */}
      <Header
        currentUser={currentUser}
        onLogout={handleLogout}
        onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        currentView={currentView}
        cart={cart}
        wishlistCount={currentUser ? currentUser.wishlist.length : 0}
        products={products}
        categories={categories}
        onSelectProduct={(p) => {
          setCurrentView(`pdp-${p.id}`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onToggleRole={handleToggleRole}
        activeSimulatedRole={activeSimulatedRole}
        onSearchQuery={(q) => {
          setSearchQuery(q);
          if (currentView !== 'plp') {
            setCurrentView('plp');
          }
        }}
        searchQuery={searchQuery}
      />

      {/* Primary Dynamic Stage Container */}
      <main className="flex-grow">
        {currentView === 'plp' && (
          <PLP
            products={products}
            categories={categories}
            brands={brands}
            wishlist={currentUser ? currentUser.wishlist : []}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={(p) => {
              setCurrentView(`pdp-${p.id}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddToCart={handleAddToCart}
            searchQuery={searchQuery}
          />
        )}

        {currentView.startsWith('pdp-') && (() => {
          const targetId = currentView.split('pdp-')[1];
          const matchedProd = products.find(p => p.id === targetId);
          if (!matchedProd) {
            return (
              <div className="p-16 text-center text-xs">
                Product record not found. Let's return to the storefront.
              </div>
            );
          }
          return (
            <PDP
              product={matchedProd}
              products={products}
              wishlist={currentUser ? currentUser.wishlist : []}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
              onNavigate={(view) => {
                setCurrentView(view);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onInstantBuy={handleInstantBuy}
              onBackToShop={() => setCurrentView('plp')}
            />
          );
        })()}

        {currentView === 'cart' && (
          <Cart
            cart={cart}
            products={products}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            onNavigate={setCurrentView}
            onApplyCoupon={handleApplyCoupon}
            coupon={coupon}
            onRemoveCoupon={() => setCoupon(null)}
            onMoveToWishlist={handleMoveToWishlist}
          />
        )}

        {currentView === 'checkout' && (
          <Checkout
            cart={cart}
            products={products}
            coupon={coupon}
            addresses={addresses}
            onAddAddress={handleAddAddress}
            onPlaceOrder={handlePlaceOrder}
            currentUserEmail={currentUser ? currentUser.email : ''}
            onClearCart={() => setCart([])}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'profile' && (
          <Profile
            currentUser={currentUser}
            orders={orders}
            tickets={tickets}
            products={products}
            onAddAddress={handleAddAddress}
            onRemoveAddress={handleRemoveAddress}
            onCreateTicket={handleCreateTicket}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={(p) => setCurrentView(`pdp-${p.id}`)}
            onSimulateLogin={handleSimulateLogin}
          />
        )}

        {currentView === 'blog' && (
          <BlogsAndCMS
            onBackToShop={() => setCurrentView('plp')}
          />
        )}

        {currentView === 'admin' && (
          <AdminPanel
            products={products}
            categories={categories}
            brands={brands}
            orders={orders}
            tickets={tickets}
            coupons={coupons}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onRemoveProduct={handleRemoveProduct}
            onAddCoupon={handleAddCoupon}
            onToggleCoupon={handleToggleCoupon}
            onTicketReply={handleTicketReply}
            onNavigate={setCurrentView}
          />
        )}
      </main>

      {/* Main Footer Component */}
      <Footer onNavigate={setCurrentView} />
    </div>
  );
}
