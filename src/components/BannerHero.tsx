import React, { useState } from 'react';
import { Search, Compass, CheckCircle2, ShieldAlert, Clock, ArrowRight, ExternalLink } from 'lucide-react';

import type { PortalConfig } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';

interface BannerHeroProps {
  onSearch: (keyword: string) => void;
  onOpenWizard: () => void;
  onSelectProcedure: (slug: string) => void;
  config?: PortalConfig;
}

export const BannerHero: React.FC<BannerHeroProps> = ({
  onSearch,
  onOpenWizard,
  onSelectProcedure,
  config = DEFAULT_PORTAL_CONFIG,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const b = config.banner;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearch(searchInput.trim());
    }
  };

  return (
    <div className="relative bg-[#0b1e3d] text-white overflow-hidden border-b-4 border-amber-500">
      {/* Da Nang Dragon Bridge Background Layer */}
      <img
        src={b.backgroundImageUrl}
        alt="Cầu Rồng thành phố Đà Nẵng"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-45 pointer-events-none select-none"
        referrerPolicy="no-referrer"
      />
      {/* Directional High-Contrast Scrim (Deep Police Blue to Ceremonial Crimson) */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0b1e3d]/92 via-[#0f2b5c]/80 to-[#7f1d1d]/75 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Official Heading, Description, and Search Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* National Crest Kicker (Crimson & Gold) */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#991b1b]/90 border border-amber-400/60 rounded-full text-xs font-bold text-amber-300 tracking-wide uppercase shadow-sm">
              <span>{b.badgeText}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight drop-shadow-sm">
              {b.titlePrefix} <span className="text-amber-300">{b.titleHighlight}</span>
            </h1>

            <p className="text-base sm:text-lg text-blue-50 leading-relaxed font-normal">
              {b.description}
            </p>

            {/* Big Search Box */}
            <div className="bg-white/95 backdrop-blur-sm p-2 rounded-2xl shadow-xl border-2 border-amber-400/50">
              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1 flex items-center">
                  <Search className="w-5 h-5 text-[#0f2b5c] absolute left-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={b.searchPlaceholder}
                    className="w-full pl-11 pr-4 py-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-500 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#991b1b] font-normal"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3.5 bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 shrink-0 shadow-md cursor-pointer border border-amber-400/40"
                >
                  <Search className="w-4 h-4 text-amber-300" />
                  <span>Tìm kiếm</span>
                </button>
              </form>
            </div>

            {/* Quick Keyword Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="text-amber-200 font-semibold">Gợi ý tìm nhanh:</span>
              {b.quickSearchTags.map((tag, idx) => (
                <button
                  key={`${tag.query}-${idx}`}
                  onClick={() => onSearch(tag.query)}
                  className="px-2.5 py-1 bg-[#0b1e3d]/70 hover:bg-[#991b1b] text-white rounded-md border border-amber-400/35 transition-colors cursor-pointer"
                >
                  {tag.label}
                </button>
              ))}
            </div>

            {/* Direct Link to Smart Wizard */}
            <div className="pt-2">
              <button
                onClick={onOpenWizard}
                className="inline-flex items-center gap-2 text-sm text-amber-300 hover:text-amber-200 font-semibold group cursor-pointer"
              >
                <Compass className="w-4 h-4 group-hover:rotate-45 transition-transform" />
                <span>{b.wizardCtaText}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right Column: High Fidelity Police Administrative Desk Image & Highlights */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-amber-400/40 group">
              <img
                src={b.heroPhotoUrl}
                alt={b.heroPhotoCaption}
                className="w-full h-72 sm:h-80 object-cover object-center group-hover:scale-102 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1e3d]/90 via-[#0b1e3d]/30 to-transparent flex items-end p-5">
                <div className="text-white space-y-1">
                  <div className="text-xs uppercase tracking-wider font-semibold text-amber-300">
                    {b.heroPhotoBadge}
                  </div>
                  <div className="text-sm font-medium text-slate-100">
                    {b.heroPhotoCaption}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Highlight Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {b.highlightCards.map((card, idx) => (
                <div
                  key={idx}
                  onClick={() => onSelectProcedure(card.procedureSlug)}
                  className="bg-white/10 hover:bg-white/15 border border-white/15 p-3 rounded-xl cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold uppercase">
                    {idx === 0 ? (
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{card.title}</span>
                  </div>
                  <div className="text-xs text-slate-200 mt-1">{card.description}</div>
                </div>
              ))}

              <a
                href={b.vnetrafficCard.url}
                target="_blank"
                rel="noreferrer"
                className="sm:col-span-2 bg-[#991b1b]/80 hover:bg-[#991b1b] border border-amber-400/50 p-3.5 rounded-xl transition-colors flex items-center justify-between gap-3 group"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wide">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span>{b.vnetrafficCard.title}</span>
                  </div>
                  <div className="text-xs text-blue-50">{b.vnetrafficCard.description}</div>
                </div>
                <ExternalLink className="w-4 h-4 text-amber-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>
          </div>
        </div>

        {/* Operational Statistics / Trust Ribbon */}
        <div className="mt-12 pt-6 border-t border-white/15 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-slate-300">
          {b.trustItems.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <strong className="text-white block font-semibold">{item.title}</strong>
                <span className={idx === 3 ? 'font-mono text-amber-300 tabular-nums' : ''}>
                  {item.subtitle}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
