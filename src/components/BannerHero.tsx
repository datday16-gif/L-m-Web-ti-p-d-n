import React, { useEffect, useMemo, useState } from 'react';
import { sanitizeSafeHref } from '../utils/safeUrl';
import {
  Search,
  Compass,
  CheckCircle2,
  ShieldAlert,
  Clock,
  ArrowRight,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import type { BannerHeroSlide, PortalConfig } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';
import { CSGT_DEFAULT_SLIDES, resolveCsgtImageUrl } from '../utils/csgtImages';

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
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isHoveringSlides, setIsHoveringSlides] = useState(false);
  const b = config.banner;

  const slides: BannerHeroSlide[] = useMemo(() => {
    const rawSlides = (b.heroSlides || []).filter((s) => s && s.url && s.url.trim());
    if (rawSlides.length > 0) {
      return rawSlides.map((s) => ({
        ...s,
        url: resolveCsgtImageUrl(s.url, 'drivingYard'),
      }));
    }
    return CSGT_DEFAULT_SLIDES.map((s) => ({
      ...s,
      url: resolveCsgtImageUrl(s.url, 'drivingYard'),
    }));
  }, [b.heroSlides]);

  useEffect(() => {
    if (activeSlideIndex >= slides.length) {
      setActiveSlideIndex(0);
    }
  }, [slides.length, activeSlideIndex]);

  useEffect(() => {
    if (slides.length <= 1 || isHoveringSlides) return;
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [slides.length, isHoveringSlides]);

  const currentSlide = slides[activeSlideIndex] || slides[0];

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearch(searchInput.trim());
    }
  };

  return (
    <div className="relative bg-[#0b1e3d] text-white overflow-hidden border-b-4 border-amber-500">
      {/* Da Nang Background Layer */}
      <img
        src={resolveCsgtImageUrl(b.backgroundImageUrl, 'drivingYard')}
        alt="Đội sát hạch cấp GPLX Phòng CSGT Đà Nẵng"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-45 pointer-events-none select-none"
        referrerPolicy="no-referrer"
      />
      {/* Directional High-Contrast Scrim (Deep Police Blue to Ceremonial Crimson) */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0b1e3d]/92 via-[#0f2b5c]/80 to-[#7f1d1d]/75 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Left Column: Official Heading, Description, and Search Form */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            {/* National Crest Kicker (Crimson & Gold) */}
            <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 bg-[#991b1b]/90 border border-amber-400/60 rounded-full text-[11px] sm:text-xs font-bold text-amber-300 tracking-wide uppercase shadow-sm">
              <span>{b.badgeText}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight drop-shadow-sm">
              {b.titlePrefix} <span className="text-amber-300">{b.titleHighlight}</span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-blue-50 leading-relaxed font-normal">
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
                    className="w-full pl-11 pr-4 py-3 sm:py-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-500 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#991b1b] font-normal"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 sm:py-3.5 bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 shrink-0 shadow-md cursor-pointer border border-amber-400/40"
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
            <div className="pt-1 sm:pt-2">
              <button
                onClick={onOpenWizard}
                className="inline-flex items-center gap-2 text-xs sm:text-sm text-amber-300 hover:text-amber-200 font-semibold group cursor-pointer text-left"
              >
                <Compass className="w-4 h-4 shrink-0 group-hover:rotate-45 transition-transform" />
                <span>{b.wizardCtaText}</span>
                <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right Column: Multi-Image Auto-Running Carousel & Highlights */}
          <div className="lg:col-span-5 space-y-4">
            <div
              className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-amber-400/40 group bg-[#07152b]"
              onMouseEnter={() => setIsHoveringSlides(true)}
              onMouseLeave={() => setIsHoveringSlides(false)}
              onTouchStart={() => setIsHoveringSlides(true)}
              onTouchEnd={() => setIsHoveringSlides(false)}
            >
              {/* Multi-slide stacked image container for smooth crossfade */}
              <div className="relative w-full h-56 sm:h-72 lg:h-80 overflow-hidden">
                {slides.map((slide, idx) => {
                  const isActive = idx === activeSlideIndex;
                  return (
                    <img
                      key={slide.id || `${slide.url}-${idx}`}
                      src={slide.url}
                      alt={slide.caption || b.heroPhotoCaption}
                      className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ${
                        isActive
                          ? 'opacity-100 scale-100 group-hover:scale-102'
                          : 'opacity-0 scale-105 pointer-events-none'
                      }`}
                      referrerPolicy="no-referrer"
                    />
                  );
                })}
              </div>

              {/* Gradient Caption & Multi-Image Indicators Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1e3d]/92 via-[#0b1e3d]/25 to-transparent flex flex-col justify-between p-4 sm:p-5 pointer-events-none">
                <div className="flex items-center justify-end">
                  {slides.length > 1 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#0b1e3d]/80 border border-amber-400/50 text-[11px] font-mono font-bold text-amber-300">
                      {activeSlideIndex + 1} / {slides.length}
                    </span>
                  )}
                </div>

                <div className="space-y-2.5">
                  <div className="text-white space-y-1">
                    {(currentSlide?.badge || b.heroPhotoBadge) && (
                      <div className="text-[11px] sm:text-xs uppercase tracking-wider font-semibold text-amber-300">
                        {currentSlide?.badge || b.heroPhotoBadge}
                      </div>
                    )}
                    <div className="text-xs sm:text-sm font-medium text-slate-100 line-clamp-2">
                      {currentSlide?.caption || b.heroPhotoCaption}
                    </div>
                  </div>

                  {/* Clickable Thumbnail Strip & Dots when Admin uploads multiple images */}
                  {slides.length > 1 && (
                    <div className="flex items-center justify-between gap-2 pt-1 pointer-events-auto">
                      <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5">
                        {slides.map((slide, idx) => (
                          <button
                            key={`thumb-${slide.id || idx}`}
                            type="button"
                            onClick={() => setActiveSlideIndex(idx)}
                            className={`relative rounded-lg overflow-hidden border transition-all shrink-0 cursor-pointer ${
                              idx === activeSlideIndex
                                ? 'w-12 h-8 sm:w-14 sm:h-9 border-amber-400 ring-2 ring-amber-400/50 opacity-100'
                                : 'w-10 h-7 sm:w-11 sm:h-8 border-white/30 opacity-65 hover:opacity-100'
                            }`}
                            aria-label={`Xem ảnh ${idx + 1}`}
                          >
                            <img
                              src={slide.url}
                              alt={slide.caption || `Ảnh ${idx + 1}`}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={handlePrevSlide}
                          className="p-1.5 rounded-full bg-[#0b1e3d]/80 hover:bg-[#991b1b] text-white border border-white/25 transition-colors cursor-pointer"
                          aria-label="Ảnh trước"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNextSlide}
                          className="p-1.5 rounded-full bg-[#0b1e3d]/80 hover:bg-[#991b1b] text-white border border-white/25 transition-colors cursor-pointer"
                          aria-label="Ảnh tiếp theo"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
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
                href={sanitizeSafeHref(b.vnetrafficCard.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="sm:col-span-2 bg-[#991b1b]/80 hover:bg-[#991b1b] border border-amber-400/50 p-3.5 rounded-xl transition-colors flex items-center justify-between gap-3 group"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wide">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{b.vnetrafficCard.title}</span>
                  </div>
                  <div className="text-xs text-blue-50">{b.vnetrafficCard.description}</div>
                </div>
                <ExternalLink className="w-4 h-4 text-amber-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>
          </div>
        </div>

        {/* Operational Statistics / Trust Ribbon */}
        <div className="mt-8 sm:mt-12 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs text-slate-300">
          {b.trustItems.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <strong className="text-white block font-semibold truncate">{item.title}</strong>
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
