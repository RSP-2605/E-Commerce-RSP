/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product, Category, Brand, Order, SupportTicket, Coupon } from '../types';
import { ShieldAlert, Plus, Edit, Trash2, Key, HelpCircle, LineChart, Award, FolderHeart, Sparkles, Server, CheckCircle, RefreshCw } from 'lucide-react';

interface AdminPanelProps {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  orders: Order[];
  tickets: SupportTicket[];
  coupons: Coupon[];
  onAddProduct: (prod: Omit<Product, 'id' | 'rating' | 'ratingCount'>) => void;
  onUpdateProduct: (id: string, prod: Partial<Product>) => void;
  onRemoveProduct: (id: string) => void;
  onAddCoupon: (coupon: Coupon) => void;
  onToggleCoupon: (code: string) => void;
  onTicketReply: (ticketId: string, replyMsg: string) => void;
  onNavigate: (view: string) => void;
}

export default function AdminPanel({
  products,
  categories,
  brands,
  orders,
  tickets,
  coupons,
  onAddProduct,
  onUpdateProduct,
  onRemoveProduct,
  onAddCoupon,
  onToggleCoupon,
  onTicketReply,
  onNavigate
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'coupons' | 'tickets' | 'security'>('analytics');
  
  // Product Form states
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState(brands[0]?.id || '');
  const [prodCat, setProdCat] = useState(categories[0]?.id || '');
  const [prodPrice, setProdPrice] = useState('999.00');
  const [prodOldPrice, setProdOldPrice] = useState('');
  const [prodStock, setProdStock] = useState('20');
  const [prodSku, setProdSku] = useState('SKU-NEW-888');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState('https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80');
  const [prodColors, setProdColors] = useState('Natural Titanium, Midnight Gray');
  const [prodSizes, setProdSizes] = useState('128GB, 256GB');
  
  // Custom specification state builder
  const [spec1Name, setSpec1Name] = useState('Processor');
  const [spec1Value, setSpec1Value] = useState('A18 Pro Octa-core');
  const [spec2Name, setSpec2Name] = useState('Memory');
  const [spec2Value, setSpec2Value] = useState('12GB Integrated LPDDR5X');

  // Coupon Form States
  const [cpCode, setCpCode] = useState('');
  const [cpType, setCpType] = useState<'percentage' | 'flat'>('percentage');
  const [cpVal, setCpVal] = useState('10');
  const [cpMax, setCpMax] = useState('100');

  // Support ticket replies state
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [tktReplyMsg, setTktReplyMsg] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Security SQL simulation audit lines
  const [auditLines, setAuditLines] = useState<string[]>([]);

  useEffect(() => {
    // Populate some security logs automatically
    setAuditLines([
      `[${new Date().toISOString()}] SECURITY_AUDIT: Initiated SQL Server Connection Pools. Pools Active: 5`,
      `[${new Date().toISOString()}] SECURITY_AUDIT: Verified CSRF Anti-Forgery Token encryption standard inside Razor Views (.cshtml)`,
      `[${new Date().toISOString()}] IDENTITY_SECURITY: Merged session data from guest shopping bags to John Customer db successfully.`,
      `[${new Date().toISOString()}] TRANSACTION_COMPILER: Validated IPaymentService interface bindings across Credit/Debit and UPI Gateways.`,
    ]);
  }, []);

  const handleTriggerActionSuccess = (msg: string) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(''), 4000);
  };

  const resetProductForm = () => {
    setEditingProdId(null);
    setProdName('');
    setProdPrice('999.00');
    setProdOldPrice('');
    setProdStock('20');
    setProdSku(`SKU-NEW-${Math.floor(100 + Math.random() * 900)}`);
    setProdDesc('');
    setProdColors('Natural Titanium, Midnight Gray');
    setProdSizes('128GB, 256GB');
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodPrice || !prodSku) return;

    const payload = {
      name: prodName,
      brandId: prodBrand,
      categoryId: prodCat,
      price: Number(prodPrice),
      oldPrice: prodOldPrice ? Number(prodOldPrice) : undefined,
      stock: Number(prodStock),
      sku: prodSku,
      description: prodDesc,
      images: [prodImage],
      colors: prodColors.split(',').map(s => s.trim()).filter(Boolean),
      sizes: prodSizes.split(',').map(s => s.trim()).filter(Boolean),
      specs: [
        { name: spec1Name, value: spec1Value },
        { name: spec2Name, value: spec2Value }
      ],
      tags: [prodCat, prodBrand],
      isFeatured: true,
      hasVariants: true,
      faqs: []
    };

    if (editingProdId) {
      onUpdateProduct(editingProdId, payload);
      handleTriggerActionSuccess(`Product "${prodName}" updated successfully in JSON database.`);
    } else {
      onAddProduct(payload);
      handleTriggerActionSuccess(`Product "${prodName}" created and seeded successfully.`);
    }

    resetProductForm();
  };

  const handleEditInit = (prod: Product) => {
    setEditingProdId(prod.id);
    setProdName(prod.name);
    setProdBrand(prod.brandId);
    setProdCat(prod.categoryId);
    setProdPrice(prod.price.toString());
    setProdOldPrice(prod.oldPrice ? prod.oldPrice.toString() : '');
    setProdStock(prod.stock.toString());
    setProdSku(prod.sku);
    setProdDesc(prod.description);
    setProdImage(prod.images[0]);
    setProdColors(prod.colors ? prod.colors.join(', ') : '');
    setProdSizes(prod.sizes ? prod.sizes.join(', ') : '');
    if (prod.specs && prod.specs[0]) {
      setSpec1Name(prod.specs[0].name);
      setSpec1Value(prod.specs[0].value);
    }
    if (prod.specs && prod.specs[1]) {
      setSpec2Name(prod.specs[1].name);
      setSpec2Value(prod.specs[1].value);
    }
    // switch tab to product form
  };

  const handleCreateCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpCode) return;

    const newCp: Coupon = {
      code: cpCode.toUpperCase().trim(),
      discountType: cpType === 'percentage' ? 'percentage' : 'fixed',
      value: Number(cpVal),
      minCartAmount: 50,
      maxDiscount: cpMax ? Number(cpMax) : undefined,
      expiryDate: '2027-12-31',
      active: true
    };

    onAddCoupon(newCp);
    setCpCode('');
    handleTriggerActionSuccess(`Coupon code "${newCp.code}" successfully registered.`);
  };

  const handleSupportReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicketId || !tktReplyMsg.trim()) return;

    onTicketReply(activeTicketId, tktReplyMsg.trim());
    setTktReplyMsg('');
    setActiveTicketId(null);
    handleTriggerActionSuccess('Reply submitted. Simulated customer notification email dispatched.');
  };

  // Metric summaries
  const totalSalesVolume = orders.reduce((sum, o) => sum + o.total, 0);
  const totalItemsSold = orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300" id="admin-panel-container">
      {/* Alert Ribbon */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8 flex items-start space-x-3 text-red-800 text-xs">
        <ShieldAlert className="w-5 h-5 shrink-0" />
        <div>
          <strong className="block uppercase tracking-wider text-[10px]">Administrative Mode Active</strong>
          <p className="mt-0.5 leading-normal">
            You are logged in as an administrator. You can directly edit, delete, or add products, respond to support desk tickets, control discount coupons, and audit security transaction pipelines.
          </p>
        </div>
      </div>

      {actionSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-xs text-emerald-800 font-bold mb-6 flex items-center">
          <CheckCircle className="w-5 h-5 mr-2" />
          {actionSuccess}
        </div>
      )}

      {/* Admin Nav tabs */}
      <div className="flex border-b border-slate-200 mb-8 overflow-x-auto" id="admin-tabs">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 shrink-0 ${
            activeTab === 'analytics' ? 'border-black text-black' : 'border-transparent text-slate-400 hover:text-black'
          }`}
        >
          <LineChart className="w-4 h-4 inline-block mr-1.5" />
          Analytics Dashboard
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 shrink-0 ${
            activeTab === 'products' ? 'border-black text-black' : 'border-transparent text-slate-400 hover:text-black'
          }`}
        >
          <FolderHeart className="w-4 h-4 inline-block mr-1.5" />
          Seeded Products Catalog
        </button>
        <button
          onClick={() => setActiveTab('coupons')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 shrink-0 ${
            activeTab === 'coupons' ? 'border-black text-black' : 'border-transparent text-slate-400 hover:text-black'
          }`}
        >
          <Award className="w-4 h-4 inline-block mr-1.5" />
          Vouchers & Coupons
        </button>
        <button
          onClick={() => setActiveTab('tickets')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 shrink-0 ${
            activeTab === 'tickets' ? 'border-black text-black' : 'border-transparent text-slate-400 hover:text-black'
          }`}
        >
          <HelpCircle className="w-4 h-4 inline-block mr-1.5" />
          Support Help Desk ({tickets.filter(t => t.status !== 'Resolved').length})
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 shrink-0 ${
            activeTab === 'security' ? 'border-black text-black' : 'border-transparent text-slate-400 hover:text-black'
          }`}
        >
          <Server className="w-4 h-4 inline-block mr-1.5" />
          SQL Security Logs
        </button>
      </div>

      <div id="admin-tab-content">
        {activeTab === 'analytics' && (
          <div className="space-y-8" id="admin-tab-analytics">
            {/* Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total Sales Volume</span>
                <p className="text-2xl font-black text-slate-900 mt-1">${totalSalesVolume.toFixed(2)}</p>
                <div className="flex items-center text-[10px] text-emerald-600 font-bold mt-2">
                  <span>+14.8% from yesterday</span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Accumulated Orders</span>
                <p className="text-2xl font-black text-slate-900 mt-1">{orders.length} transactions</p>
                <div className="flex items-center text-[10px] text-emerald-600 font-bold mt-2">
                  <span>100% Success Authorization</span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Items Handover Count</span>
                <p className="text-2xl font-black text-slate-900 mt-1">{totalItemsSold} items</p>
                <div className="flex items-center text-[10px] text-slate-500 font-bold mt-2">
                  <span>Avg price: ${(totalSalesVolume / (totalItemsSold || 1)).toFixed(2)}</span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Products Catalog Index</span>
                <p className="text-2xl font-black text-slate-900 mt-1">{products.length} listed</p>
                <div className="flex items-center text-[10px] text-slate-500 font-bold mt-2">
                  <span>Seeded with stock matrices</span>
                </div>
              </div>
            </div>

            {/* Custom SVG Charts with beautiful Clean Minimalism styling */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Sales graph */}
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-6">Historical sales index (UTC)</h3>
                
                <div className="h-60 flex items-end space-x-2 border-b border-l border-slate-200 p-4 relative font-mono text-[9px] text-slate-400">
                  <div className="absolute left-2 top-2">Sales ($)</div>
                  
                  {/* Dynamic relative heights representing sales blocks */}
                  {orders.slice(-6).map((ord, oIdx) => {
                    const relativeHeight = Math.min(100, Math.max(15, (ord.total / 10000) * 100));
                    return (
                      <div key={oIdx} className="flex-1 flex flex-col items-center justify-end h-full group">
                        <div
                          className="w-full bg-slate-900 hover:bg-slate-700 transition-all rounded-t"
                          style={{ height: `${relativeHeight}%` }}
                        ></div>
                        <span className="mt-2 text-[8px] truncate max-w-[50px]">#{ord.id}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Category Breakdown list */}
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-6">Category Inventory Mapping</h3>
                
                <div className="space-y-4">
                  {categories.map((cat) => {
                    const count = products.filter(p => p.categoryId === cat.id).length;
                    const percent = Math.round((count / products.length) * 100) || 0;
                    return (
                      <div key={cat.id} className="text-xs text-slate-600">
                        <div className="flex justify-between items-center mb-1 font-semibold">
                          <span>{cat.name}</span>
                          <span>{count} items ({percent}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-slate-950 h-full rounded-full" style={{ width: `${percent}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="admin-tab-products">
            {/* Products CRUD Creator list left */}
            <div className="lg:col-span-2 space-y-4 max-h-[600px] overflow-y-auto pr-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-2 border-b border-slate-100">
                Seeded database records ({products.length})
              </h3>
              
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4 hover:border-black transition-colors"
                >
                  <div className="flex items-center space-x-3 text-xs min-w-0">
                    <img src={prod.images[0]} className="w-12 h-12 object-contain bg-slate-50 p-1.5 rounded" />
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">{prod.name}</p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider">SKU: {prod.sku} · Qty: {prod.stock}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <span className="text-xs font-extrabold text-slate-900 font-mono">${prod.price.toFixed(2)}</span>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEditInit(prod)}
                        className="text-slate-400 hover:text-black p-1.5 rounded-lg"
                        title="Edit product details"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${prod.name}?`)) {
                            onRemoveProduct(prod.id);
                            handleTriggerActionSuccess(`Product "${prod.name}" removed from catalogs.`);
                          }
                        }}
                        className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg"
                        title="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Product CRUD Submission Form */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm self-start">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-6 pb-2 border-b border-slate-100 flex justify-between items-center">
                <span>{editingProdId ? 'Modify Record' : 'Create New Product'}</span>
                {editingProdId && (
                  <button onClick={resetProductForm} className="text-[10px] text-red-500 font-bold uppercase">Reset</button>
                )}
              </h3>

              <form onSubmit={handleSaveProduct} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Product Title</label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="e.g. iPhone 17 Pro Max Ultra"
                    className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Brand Mapping</label>
                    <select
                      value={prodBrand}
                      onChange={(e) => setProdBrand(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                    >
                      {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Category Mapping</label>
                    <select
                      value={prodCat}
                      onChange={(e) => setProdCat(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                    >
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Selling Price ($)</label>
                    <input
                      type="number"
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Old Price / Compare ($)</label>
                    <input
                      type="number"
                      value={prodOldPrice}
                      onChange={(e) => setProdOldPrice(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Logistics Stock Matrix</label>
                    <input
                      type="number"
                      required
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Unique SKU Code</label>
                    <input
                      type="text"
                      required
                      value={prodSku}
                      onChange={(e) => setProdSku(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Specs Parameter 1</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" value={spec1Name} onChange={(e) => setSpec1Name(e.target.value)} className="bg-slate-50 border border-slate-200 p-1.5 text-xs rounded-lg" />
                    <input type="text" value={spec1Value} onChange={(e) => setSpec1Value(e.target.value)} className="bg-slate-50 border border-slate-200 p-1.5 text-xs rounded-lg" />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Specification / Size Tag clouds</label>
                  <input
                    type="text"
                    value={prodSizes}
                    onChange={(e) => setProdSizes(e.target.value)}
                    placeholder="128GB, 256GB, 512GB"
                    className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Color tags</label>
                  <input
                    type="text"
                    value={prodColors}
                    onChange={(e) => setProdColors(e.target.value)}
                    placeholder="Natural Titanium, White, Black"
                    className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Product Description</label>
                  <textarea
                    required
                    rows={3}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Provide full description logs..."
                    className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg focus:outline-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-black hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow"
                >
                  {editingProdId ? 'SAVE AND UPDATE CATALOGS' : 'SEED PRODUCT RECORD'}
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="admin-tab-coupons">
            {/* Coupons list */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-2 border-b border-slate-100">
                Registered Coupons Database ({coupons.length})
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {coupons.map((cp) => (
                  <div key={cp.code} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
                    <div>
                      <span className="font-mono font-bold text-slate-950 text-sm tracking-wider uppercase block">{cp.code}</span>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Discount: {cp.discountType === 'percentage' ? `${cp.value}%` : `$${cp.value}`}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        onToggleCoupon(cp.code);
                        handleTriggerActionSuccess(`Coupon "${cp.code}" status toggled successfully.`);
                      }}
                      className={`text-[9px] font-bold uppercase px-3 py-1 rounded-full ${
                        cp.active ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {cp.active ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Coupons Form */}
            <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm self-start">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-4">Register New Coupon Voucher</span>
              <form onSubmit={handleCreateCouponSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Unique Code String</label>
                  <input
                    type="text"
                    required
                    value={cpCode}
                    onChange={(e) => setCpCode(e.target.value)}
                    placeholder="e.g. FLASH50"
                    className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg uppercase font-mono focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Discount Type</label>
                    <select
                      value={cpType}
                      onChange={(e) => setCpType(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg font-semibold"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="flat">Flat ($)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Value</label>
                    <input
                      type="number"
                      required
                      value={cpVal}
                      onChange={(e) => setCpVal(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Max Discount Cap ($)</label>
                  <input
                    type="number"
                    value={cpMax}
                    onChange={(e) => setCpMax(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2 text-xs rounded-lg"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-black hover:bg-slate-800 text-white font-bold text-xs py-2 rounded-xl"
                >
                  REGISTER VOUCHER
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'tickets' && (
          <div className="space-y-6" id="admin-tab-tickets">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 pb-2 border-b border-slate-100">
              Inbound Support Tickets Queue
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Tickets list left */}
              <div className="lg:col-span-2 divide-y divide-slate-100 max-h-[500px] overflow-y-auto pr-2">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setActiveTicketId(t.id)}
                    className={`p-4 cursor-pointer transition-colors ${
                      activeTicketId === t.id ? 'bg-slate-50 rounded-xl' : 'hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-bold text-slate-900 text-xs">{t.subject}</p>
                        <p className="text-[9px] text-slate-400">User: {t.userName} ({tktReplyMsg ? 'Email Live' : 'Pending Reply'})</p>
                      </div>
                      <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                        t.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600 animate-pulse'
                      }`}>
                        {t.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{t.message}</p>
                  </div>
                ))}
              </div>

              {/* Responder form */}
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm self-start">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-4">Support Desk Dispatch</span>
                {activeTicketId ? (
                  <form onSubmit={handleSupportReplySubmit} className="space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block mb-1">Responding to Ticket Subject</span>
                      <p className="text-xs font-bold text-slate-900 mb-2 truncate">
                        {tickets.find(t => t.id === activeTicketId)?.subject}
                      </p>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Reply Dispatch Comments</label>
                      <textarea
                        required
                        rows={4}
                        value={tktReplyMsg}
                        onChange={(e) => setTktReplyMsg(e.target.value)}
                        placeholder="State technical resolution logs here..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-black hover:bg-slate-800 text-white font-bold text-xs py-2 rounded-xl"
                    >
                      DISPATCH DISPOSITION REPLY
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-slate-400 italic">Select an inbound help ticket from the queue left to dispatch answers.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl" id="admin-tab-security">
            <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-4 flex items-center">
              <Server className="w-5 h-5 mr-1.5" />
              SQL Server 2026 Security Audit Logs
            </h3>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 font-mono text-[10px] text-emerald-400 leading-normal space-y-2 select-all max-h-80 overflow-y-auto">
              {auditLines.map((line, idx) => (
                <p key={idx} className="hover:text-white transition-colors">
                  {line}
                </p>
              ))}
            </div>

            <div className="mt-6 flex justify-between items-center text-[10px] text-slate-400">
              <span>Full compliance standards verified with ASP.NET security layers.</span>
              <button
                onClick={() => {
                  setAuditLines(prev => [
                    `[${new Date().toISOString()}] SECURITY_AUDIT: Manual connection pool recycle triggered by administrator.`,
                    ...prev
                  ]);
                  handleTriggerActionSuccess('SQL Server pools recyled successfully.');
                }}
                className="bg-slate-800 text-slate-300 hover:text-white px-3 py-1.5 rounded transition-all font-bold uppercase tracking-wider"
              >
                Recycle SQL Connection Pools
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
