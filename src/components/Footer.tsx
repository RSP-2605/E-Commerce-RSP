/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, Database, Server, RefreshCw } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-slate-900 text-white shrink-0 mt-auto" id="nexcart-footer">
      {/* Top Footer Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-b border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-sm font-bold tracking-widest uppercase mb-4 text-white">NEXCART</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            The premium ASP.NET Core 9 reference architecture showcase. Designed for peak responsiveness, full security, and Clean Architecture standards.
          </p>
          <div className="flex space-x-3 mt-4">
            <span className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-white hover:text-black cursor-pointer transition-colors text-xs font-bold">In</span>
            <span className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-white hover:text-black cursor-pointer transition-colors text-xs font-bold">X</span>
            <span className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-white hover:text-black cursor-pointer transition-colors text-xs font-bold">Yt</span>
          </div>
        </div>

        <div>
          <h4 className="text-[11px] font-bold tracking-widest uppercase text-slate-400 mb-4">Architecture</h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li className="flex items-center space-x-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
              <span>SOLID Principles Compliance</span>
            </li>
            <li className="flex items-center space-x-1.5">
              <Database className="w-3.5 h-3.5 text-slate-500" />
              <span>Entity Framework Core 9</span>
            </li>
            <li className="flex items-center space-x-1.5">
              <Server className="w-3.5 h-3.5 text-slate-500" />
              <span>SQL Server Database Engine</span>
            </li>
            <li className="flex items-center space-x-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              <span>Repository & Service Pattern</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-bold tracking-widest uppercase text-slate-400 mb-4">Customer Care</h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>
              <button onClick={() => onNavigate('contact')} className="hover:text-white transition-colors text-left focus:outline-none">
                Customer Support Hub
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('contact')} className="hover:text-white transition-colors text-left focus:outline-none">
                Frequently Asked Questions (FAQ)
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('blog')} className="hover:text-white transition-colors text-left focus:outline-none">
                Latest Articles & Tech Insights
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('plp')} className="hover:text-white transition-colors text-left focus:outline-none">
                Shipping & Returns Policy
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-bold tracking-widest uppercase text-slate-400 mb-4">Security Verification</h4>
          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700/50">
            <p className="text-[10px] text-slate-400 leading-normal uppercase font-bold tracking-wider mb-2">Anti-Forgery Token</p>
            <div className="bg-slate-900/80 px-2 py-1.5 rounded font-mono text-[9px] text-emerald-400 overflow-x-auto select-all">
              @Html.AntiForgeryToken()
            </div>
            <div className="flex items-center mt-3 text-[10px] text-slate-300">
              <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div>
              <span>XSS & SQLi Sanitizer Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal bar */}
      <div className="bg-black py-4 px-8 text-[10px] uppercase tracking-[0.2em] text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-center sm:text-left gap-2">
          <div>
            <span>© 2026 NEXCART CORPORATION. ALL RIGHTS RESERVED.</span>
          </div>
          <div className="flex items-center space-x-4">
            <span>V1.0.4 PRODUCTION READY</span>
            <div className="flex -space-x-1">
              <div className="w-4 h-4 rounded-full border border-black bg-slate-600"></div>
              <div className="w-4 h-4 rounded-full border border-black bg-slate-400"></div>
              <div className="w-4 h-4 rounded-full border border-black bg-slate-200"></div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
