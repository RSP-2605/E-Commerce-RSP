/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Globe, Sparkles, Send, CheckCircle, ChevronDown, ChevronUp, BookOpen, Clock } from 'lucide-react';
import { Blog } from '../types';

interface BlogsAndCMSProps {
  onBackToShop: () => void;
}

export default function BlogsAndCMS({ onBackToShop }: BlogsAndCMSProps) {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);

  // FAQ Accordion toggler states
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Contact form states
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSuccess, setContactSuccess] = useState('');

  useEffect(() => {
    fetch('/api/blogs')
      .then(res => res.json())
      .then(data => setBlogs(data))
      .catch(() => {
        // offline preseed fallback
        setBlogs([
          {
            id: 'blog-fb-1',
            title: 'The Titanium Era: Inside the Craftsmanship of Modern Flagships',
            excerpt: 'Why smartphone makers are shifting away from stainless steel towards aerospace titanium alloys, and what it means for your daily tech usage.',
            content: 'For years, smartphone manufacturers have relied on aluminum and stainless steel for chassis design. But with recent announcements, the industry is entering the Titanium Era. In this post, we explore how aerospace alloys are treated, machined, and optimized. Titanium offers double the strength-to-weight ratio compared to stainless steel. However, crafting it requires high-precision vacuum smelting and nano-coating layers. The result is a lighter, more tactile device that feels incredibly premium in the palm of your hand, while easily absorbing shock drops.',
            author: 'Marcus Vance',
            image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
            category: 'Tech Insights',
            createdAt: '2026-06-29',
            readTime: '4 min'
          }
        ]);
      });
  }, []);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMsg) return;

    setContactSuccess('Thank you for your message! Our core corporate desk has recorded your inquiry.');
    setContactName('');
    setContactEmail('');
    setContactMsg('');
    setTimeout(() => setContactSuccess(''), 5000);
  };

  const FAQS = [
    { q: "Is NexCart a production-ready shopping application?", a: "Yes. NexCart Premium represents a high-fidelity full-stack demo showcasing modern Clean Architecture, ASP.NET Core 9 modular structures, pre-seeded local JSON databases, simulated instant payment gateways, and comprehensive CRUD capabilities." },
    { q: "What card endings can I use to simulate payment outcomes?", a: "In the secure checkout simulator, you can configure card endings to change the simulation outcome: use card ending '0000' for a successful transaction authorization, '1111' to simulate a credit card decline, or '2222' to cancel the transaction." },
    { q: "Does the guest cart automatically merge with user accounts?", a: "Absolutely. Guest shopping bags are fully tracked in the localized browser state and are gracefully consolidated with your authenticated user profile database upon sign in." },
    { q: "How can I toggle between customer and administrator views?", a: "Utilize the premium Target Role Selector ribbon at the top of the viewport. Toggling 'Admin' immediately unlocks the Administrative Analytics dashboard, product list CRUD creators, voucher triggers, and support desk controls." }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300" id="cms-page-container">
      {/* Blog & Contact Section split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-16">
        {/* Left/Center Column: Blogs feed */}
        <div className="lg:col-span-2 space-y-8" id="blogs-section">
          {selectedBlog ? (
            /* Selected Blog detail */
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm" id="blog-detail-view">
              <button
                onClick={() => setSelectedBlog(null)}
                className="text-xs font-bold text-slate-500 hover:text-black mb-6 uppercase tracking-wider"
              >
                ← Return to Articles List
              </button>
              
              <img src={selectedBlog.image} alt="" className="w-full h-64 object-cover rounded-xl mb-6" />
              
              <div className="flex items-center space-x-3 text-xs text-slate-400 mb-4">
                <span className="bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded uppercase">{selectedBlog.category}</span>
                <span>·</span>
                <span>By {selectedBlog.author}</span>
                <span>·</span>
                <span className="flex items-center"><Clock className="w-3 h-3 mr-1" />{selectedBlog.readTime} read</span>
              </div>

              <h1 className="text-2xl font-black text-slate-900 mb-4">{selectedBlog.title}</h1>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{selectedBlog.content}</p>
            </div>
          ) : (
            /* Blogs List */
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight mb-6 flex items-center">
                <BookOpen className="w-5 h-5 mr-2 text-slate-600" />
                Latest Tech & Lifestyle Insights
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="blogs-grid">
                {blogs.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col justify-between"
                  >
                    <img src={b.image} alt="" className="w-full h-40 object-cover" />
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded tracking-wider uppercase">{b.category}</span>
                        <h3 className="text-sm font-bold text-slate-900 mt-2 mb-2 line-clamp-1">{b.title}</h3>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">{b.excerpt}</p>
                      </div>
                      <button
                        onClick={() => setSelectedBlog(b)}
                        className="text-xs font-bold text-slate-900 hover:underline text-left"
                      >
                        Read Full Article →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Contact Us info & Form */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm self-start" id="contact-panel">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-4 flex items-center">
            <Mail className="w-4 h-4 mr-1.5 text-slate-600" />
            Core Corporate Desk
          </h3>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            Have inquiries regarding the reference architecture, or corporate accounts? Message the desk directly:
          </p>

          {contactSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-xs text-emerald-800 font-bold mb-4 flex items-start space-x-1.5">
              <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{contactSuccess}</span>
            </div>
          )}

          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Your Full Name</label>
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="e.g. Liam Mercer"
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-black rounded-lg p-2 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Email Address</label>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-black rounded-lg p-2 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Inquiry Details</label>
              <textarea
                required
                rows={4}
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="Provide explicit transaction references or API logs here..."
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-black rounded-lg p-2 text-xs focus:outline-none"
              ></textarea>
            </div>
            <button
              type="submit"
              className="w-full bg-black hover:bg-slate-800 text-white font-bold text-xs py-2 rounded-lg transition-colors flex items-center justify-center space-x-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Message Desk</span>
            </button>
          </form>

          {/* Corporate details list */}
          <div className="mt-8 pt-6 border-t border-slate-100 space-y-3.5 text-xs text-slate-600">
            <div className="flex items-center space-x-2">
              <Phone className="w-4 h-4 text-slate-400" />
              <span>+1 (408) 555-0190</span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>100 Infinite Loop, Building 3, Cupertino, CA</span>
            </div>
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-slate-400" />
              <span>www.nexcart.microsoft.net</span>
            </div>
          </div>
        </div>
      </div>

      {/* Accordion list: General Frequently Asked Questions (FAQ) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm mb-8" id="faqs-accordion-section">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-900 mb-6 flex items-center">
          <Sparkles className="w-4 h-4 mr-2 text-amber-500" />
          General Frequently Asked Questions
        </h2>

        <div className="divide-y divide-slate-100" id="faqs-list">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="py-4">
              <button
                onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                className="w-full text-left flex items-center justify-between focus:outline-none py-1"
              >
                <span className="text-xs font-extrabold text-slate-800">{faq.q}</span>
                {openFaqIdx === idx ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              
              {openFaqIdx === idx && (
                <div className="mt-2 text-xs text-slate-600 leading-relaxed pr-8 animate-in slide-in-from-top-2 duration-200">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
