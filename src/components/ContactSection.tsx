import React from 'react';
import { 
  Building, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  ShieldCheck, 
  Navigation,
  FileCheck2,
  ExternalLink
} from 'lucide-react';

import type { PortalConfig } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';

interface ContactSectionProps {
  config?: PortalConfig;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  config = DEFAULT_PORTAL_CONFIG,
}) => {
  const banner = config.pageBanners.contact;
  const c = config.contact;

  return (
    <div className="space-y-10 animate-fadeIn max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0b1e3d] via-[#0f2b5c] to-[#8b151b] text-white p-6 sm:p-8 rounded-2xl shadow-xs border-b-4 border-amber-400">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#991b1b] border border-amber-400/50 text-amber-300 rounded-full text-xs font-bold uppercase tracking-wider">
            <Building className="w-3.5 h-3.5" />
            <span>{banner.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {banner.title} <span className="text-amber-300">{banner.titleHighlight}</span>
          </h1>
          <p className="text-xs sm:text-sm text-blue-50 leading-relaxed font-normal">
            {banner.description}
          </p>
        </div>
      </div>

      {/* City Civic Photo & Key Trust Notice */}
      <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200">
        <img
          src={c.civicImageUrl}
          alt={c.civicCaption}
          className="w-full h-56 sm:h-72 object-cover object-center"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1e3d]/90 via-[#0b1e3d]/40 to-transparent flex items-end p-6">
          <div className="text-white space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              {c.civicKicker}
            </div>
            <div className="text-sm sm:text-base font-bold text-slate-100">
              {c.civicCaption}
            </div>
          </div>
        </div>
      </div>

      {/* Branches List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {c.branches.map((b, idx) => (
          <div
            key={idx}
            className={`p-6 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
              b.isMain
                ? 'bg-blue-50/50 border-blue-900/40 shadow-xs'
                : 'bg-white border-slate-200/90 shadow-xs hover:border-slate-300'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-900 bg-blue-100 px-2 py-0.5 rounded">
                  Cơ sở {idx + 1}
                </span>
                {b.isMain && (
                  <span className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                    Trụ sở chính
                  </span>
                )}
              </div>

              <h2 className="text-base font-bold text-slate-900 leading-snug">
                {b.title}
              </h2>

              <p className="text-xs text-slate-600 leading-relaxed">
                {b.role}
              </p>

              <div className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-200/60">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span className="font-medium leading-relaxed">{b.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-800 shrink-0" />
                  <span>Điện thoại: <strong className="font-mono tabular-nums text-slate-900">{b.phone}</strong></span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span className="text-slate-600 tabular-nums">{b.time}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2b5c] hover:text-blue-900 transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Xem chỉ đường Google Maps</span>
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Online Hotline Notice */}
      <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-[#0f2b5c] shrink-0" />
          <div className="space-y-0.5">
            <strong className="text-sm font-bold text-slate-900 block">
              {c.complaintTitle}
            </strong>
            <span className="text-slate-600">
              {c.complaintDesc}: <strong className="font-mono tabular-nums text-slate-900">{c.complaintHotline}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={c.vneTrafficUrl}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 bg-white hover:bg-amber-50 text-[#991b1b] border border-[#991b1b]/30 font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-xs"
          >
            <span>{c.vneTrafficLabel}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <a
            href={c.dvcUrl}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-xs"
          >
            <span>{c.dvcLabel}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
