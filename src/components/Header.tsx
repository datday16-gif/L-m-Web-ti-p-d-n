import React, { useState } from 'react';
import { sanitizeSafeHref } from '../utils/safeUrl';
import { 
  Shield, 
  Search, 
  FileText, 
  HelpCircle, 
  Phone, 
  Home, 
  Compass, 
  Scale, 
  Menu, 
  X,
  ExternalLink,
  Newspaper
} from 'lucide-react';

import type { PortalConfig } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';

interface HeaderProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onOpenSearch: () => void;
  isAdminLoggedIn: boolean;
  onOpenAdmin: () => void;
  config?: PortalConfig;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  onOpenSearch,
  isAdminLoggedIn,
  onOpenAdmin,
  config = DEFAULT_PORTAL_CONFIG,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerCfg = config.header;

  const navItems = [
    { id: 'home', label: headerCfg.navLabels.home, icon: Home },
    { id: 'procedures', label: headerCfg.navLabels.procedures, icon: FileText },
    { id: 'wizard', label: headerCfg.navLabels.wizard, icon: Compass },
    { id: 'articles', label: headerCfg.navLabels.articles, icon: Newspaper },
    { id: 'legal', label: headerCfg.navLabels.legal, icon: Scale },
    { id: 'faqs', label: headerCfg.navLabels.faqs, icon: HelpCircle },
    { id: 'contact', label: headerCfg.navLabels.contact, icon: Phone },
  ];

  const handleNavClick = (tabId: string) => {
    onSelectTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-blue-200/80 shadow-xs">
      {/* Top National Police Header Bar (Ceremonial Crimson & Gold) */}
      <div className="bg-gradient-to-r from-[#8b151b] via-[#991b1b] to-[#7f1d1d] text-white border-b-2 border-amber-400">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-medium">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="flex items-center gap-1.5 text-amber-300 font-bold tracking-wide uppercase truncate">
              <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0" />
              <span className="truncate">{headerCfg.orgName}</span>
            </div>
            <span className="hidden sm:inline text-red-200/70">|</span>
            <span className="hidden sm:inline text-white font-medium truncate">{headerCfg.unitName}</span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-red-100 shrink-0">
            <span className="hidden sm:flex items-center gap-1 text-red-100">
              <span className="text-red-200">Đường dây nóng:</span>
              <strong className="text-amber-300 font-mono tabular-nums">{headerCfg.hotline}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar (Clean 3-Zone Contract) */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-4 h-16 sm:h-20">
          {/* Zone 1: Brand Wordmark with Official CSGT Emblem */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 sm:gap-2.5 text-left min-w-0 flex-1 lg:flex-initial lg:shrink-0 group focus:outline-hidden cursor-pointer"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-white p-0.5 flex items-center justify-center shrink-0">
              <img
                src={headerCfg.logoUrl}
                alt="Phù hiệu Cảnh sát giao thông"
                className="w-full h-full object-contain drop-shadow-xs"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs sm:text-sm xl:text-base font-bold text-[#0f2b5c] tracking-tight leading-snug uppercase group-hover:text-[#991b1b] transition-colors truncate sm:whitespace-normal">
                {headerCfg.brandTitle}
              </span>
              <span className="text-[11px] text-slate-600 font-medium tracking-normal hidden sm:block truncate">
                {headerCfg.brandSubtitle}
              </span>
            </div>
          </button>

          {/* Zone 2: Navigation Links (Single-line, unboxed, hover underline) */}
          <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-xs xl:text-[13px] font-medium text-slate-700 shrink-0">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer ${
                    isActive 
                      ? 'text-[#991b1b] font-bold' 
                      : 'text-slate-700 hover:text-[#0f2b5c]'
                  }`}
                >
                  <item.icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#991b1b] to-amber-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Actions (Mobile menu toggle) */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Mobile menu toggle button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 focus:outline-hidden"
              aria-label="Mở menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-1 shadow-lg animate-fadeIn">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors border ${
                  isActive
                    ? 'bg-blue-50 text-[#0f2b5c] font-semibold border-blue-200'
                    : 'text-slate-700 hover:bg-slate-100 border-transparent'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-amber-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-red-50/70 border border-red-200 text-xs">
              <span className="text-slate-600 font-medium">Đường dây nóng trực ban:</span>
              <strong className="text-[#991b1b] font-mono tabular-nums">{headerCfg.hotline}</strong>
            </div>
            <a
              href={sanitizeSafeHref(config.banner.vnetrafficCard.url || 'https://congdan.vnetraffic.gov.vn/auth')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 border border-amber-300 bg-amber-50 rounded-lg text-xs font-semibold text-[#991b1b]"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span>{config.banner.vnetrafficCard.title || 'Kiểm tra thông tin vi phạm & điểm GPLX'}</span>
            </a>
            <button
              onClick={() => {
                onOpenSearch();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 bg-slate-50"
            >
              <Search className="w-4 h-4" />
              <span>Tìm kiếm toàn website</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
