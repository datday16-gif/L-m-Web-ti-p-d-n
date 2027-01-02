import React from 'react';
import { Shield, Phone, Mail, MapPin, Clock, ExternalLink } from 'lucide-react';

import type { PortalConfig } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';
import { resolveCsgtImageUrl } from '../utils/csgtImages';
import { sanitizeSafeHref } from '../utils/safeUrl';

interface FooterProps {
  onSelectTab: (tab: string) => void;
  onOpenOverdueCalculator?: () => void;
  onOpenAdmin: () => void;
  config?: PortalConfig;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectTab,
  onOpenOverdueCalculator,
  onOpenAdmin,
  config = DEFAULT_PORTAL_CONFIG,
}) => {
  const f = config.footer;
  const logoUrl = config.header.logoUrl;

  return (
    <footer className="relative bg-[#0b1e3d] text-slate-200 border-t-4 border-[#991b1b] text-sm no-print overflow-hidden">
      {/* Da Nang Dragon Bridge Background Layer */}
      <img
        src={resolveCsgtImageUrl(f.backgroundImageUrl, 'danangCivic')}
        alt="Cầu Rồng thành phố Đà Nẵng"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-25 pointer-events-none select-none"
        referrerPolicy="no-referrer"
      />
      {/* High-Contrast Gradient Overlay */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#071428]/95 via-[#0b1e3d]/88 to-[#7f1d1d]/65 pointer-events-none"
        aria-hidden="true"
      />
      {/* Thin Gold Ceremonial Strip under Crimson Border */}
      <div className="relative h-0.5 bg-gradient-to-r from-amber-500 via-amber-300 to-amber-500" />

      {/* Upper Footer: Official Information & Contact Channels */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Institutional Authority */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/95 border border-amber-400/70 p-1 flex items-center justify-center shrink-0 shadow-sm">
                <img
                  src={logoUrl}
                  alt="Phù hiệu Cảnh sát giao thông"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  {f.orgName}
                </div>
                <div className="text-sm font-bold text-white">
                  {f.unitName}
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              {f.description}
            </p>
            <div className="pt-2 text-xs text-slate-300 space-y-1">
              <div>Số giấy phép thiết lập: {f.licenseNumber}</div>
              <div>Chịu trách nhiệm nội dung: {f.contentOwner}</div>
            </div>
          </div>

          {/* Column 2: Reception Addresses in Da Nang */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider border-b border-slate-700/60 pb-2">
              {f.addressesTitle}
            </h3>
            <ul className="space-y-3 text-xs text-slate-300">
              {f.addresses.map((addr, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white block font-medium">{addr.label}</strong>
                    {addr.address}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Working Hours & Hotline */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider border-b border-slate-700/60 pb-2">
              {f.hoursTitle}
            </h3>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-white font-medium">{f.weekdaysLabel}</span>
                  <div className="text-slate-400 tabular-nums">{f.morningHours}</div>
                  <div className="text-slate-400 tabular-nums">{f.afternoonHours}</div>
                  <span className="text-white font-medium mt-1 block">{f.saturdayLabel}</span>
                  <div className="text-slate-400 tabular-nums">{f.saturdayHours}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Trực ban CSGT: <strong className="text-amber-300 font-mono tabular-nums text-sm">{f.hotline}</strong></span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Email: <span className="text-slate-300">{f.email}</span></span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 4: Quick Navigation & Portals */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider border-b border-slate-700/60 pb-2">
              {f.linksTitle}
            </h3>
            <ul className="space-y-2 text-xs">
              {f.externalLinks.map((lnk, idx) => (
                <li key={idx}>
                  <a 
                    href={sanitizeSafeHref(lnk.url)} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={`flex items-center justify-between py-1 transition-colors ${
                      lnk.isHighlighted
                        ? 'text-amber-300 hover:text-amber-200 font-semibold'
                        : 'text-slate-300 hover:text-amber-400'
                    }`}
                  >
                    <span>{lnk.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </li>
              ))}
              <li>
                <button 
                  onClick={() => (onOpenOverdueCalculator ? onOpenOverdueCalculator() : onSelectTab('wizard'))}
                  className="text-left w-full py-1 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Công cụ tính thời gian GPLX quá hạn
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectTab('legal')}
                  className="text-left w-full py-1 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Kho văn bản pháp luật về GPLX
                </button>
              </li>
              <li className="pt-2">
                <button 
                  onClick={onOpenAdmin}
                  className="text-xs text-amber-400 hover:text-amber-300 underline font-medium cursor-pointer"
                >
                  Khu vực dành cho Cán bộ quản trị CSGT
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Copyright & Compliance */}
      <div className="relative bg-[#071428]/95 border-t border-amber-500/30 py-4 text-xs text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            © 2026 Bản quyền thuộc <strong className="text-amber-300 font-semibold">{f.copyrightUnit}</strong>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <span>{f.complianceLeft}</span>
            <span>·</span>
            <span>{f.complianceRight}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
