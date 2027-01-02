import React, { useMemo, useState } from 'react';
import { sanitizeSafeHref } from '../utils/safeUrl';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ExternalLink,
  Hospital,
  MapPin,
  Navigation,
  Phone,
  Search,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { PortalConfig } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';
import { copyShareLink } from '../utils/shareLink';
import { useToast } from './ToastProvider';
import { CSGT_IMAGES } from '../utils/csgtImages';

interface DaNangDirectoryPageProps {
  mode: 'medical' | 'exchangePoints';
  config?: PortalConfig;
  onBackHome: () => void;
  onSwitchMode: (mode: 'medical' | 'exchangePoints') => void;
  onSelectTab: (tab: string) => void;
  onSelectProcedure: (slug: string) => void;
}

export const DaNangDirectoryPage: React.FC<DaNangDirectoryPageProps> = ({
  mode,
  config = DEFAULT_PORTAL_CONFIG,
  onBackHome,
  onSwitchMode,
  onSelectTab,
  onSelectProcedure,
}) => {
  const { showToast } = useToast();
  const [query, setQuery] = useState('');

  const isMedical = mode === 'medical';
  const facilities = config.home.medicalFacilities || [];
  const gplxPoints = config.home.gplxPoints || [];

  const title = isMedical
    ? config.home.medicalFacilitiesTitle ||
      'Các cơ sở khám chữa bệnh trên địa bàn thành phố Đà Nẵng'
    : config.home.gplxPointsTitle ||
      'Các điểm cấp đổi, cấp lại GPLX trên địa bàn thành phố Đà Nẵng';

  const subtitle = isMedical
    ? config.home.medicalFacilitiesSubtitle ||
      'Danh sách các cơ sở y tế đủ điều kiện khám sức khỏe lái xe và liên thông dữ liệu Giấy khám sức khỏe điện tử lên Cổng DVC Bộ Công an / VNeID.'
    : config.home.gplxPointsSubtitle ||
      'Các địa điểm tiếp nhận hồ sơ cấp đổi, cấp lại Giấy phép lái xe trực tiếp trên địa bàn thành phố Đà Nẵng và kênh tiếp nhận trực tuyến.';

  const filteredFacilities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return facilities;
    return facilities.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.address.toLowerCase().includes(q) ||
        (f.phone || '').toLowerCase().includes(q) ||
        (f.note || '').toLowerCase().includes(q)
    );
  }, [facilities, query]);

  const filteredPoints = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return gplxPoints;
    return gplxPoints.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        (p.phone || '').toLowerCase().includes(q) ||
        (p.hours || '').toLowerCase().includes(q) ||
        (p.scope || '').toLowerCase().includes(q)
    );
  }, [gplxPoints, query]);

  const sharePath = isMedical ? '/co-so-kham-chua-benh' : '/diem-cap-doi-gplx';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 animate-fadeIn">
      {/* Top Action & Quick Switch Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-[#0f2b5c] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Quay lại trang chủ</span>
          </button>

          <div className="h-5 w-px bg-slate-200 hidden sm:block" />

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onSwitchMode('medical');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                isMedical
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-blue-50'
              }`}
            >
              <Hospital className="w-3.5 h-3.5 shrink-0" />
              <span>Cơ sở khám chữa bệnh ({facilities.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setQuery('');
                onSwitchMode('exchangePoints');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                !isMedical
                  ? 'bg-[#991b1b] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-red-50'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Điểm cấp đổi, cấp lại GPLX ({gplxPoints.length})</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => copyShareLink(sharePath, title, showToast)}
          className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-[#0f2b5c] border border-blue-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Share2 className="w-3.5 h-3.5 shrink-0" />
          <span>Sao chép link trang này</span>
        </button>
      </div>

      {/* Hero Page Banner */}
      <div className="relative overflow-hidden bg-[#0b1e3d] text-white p-6 sm:p-8 rounded-2xl shadow-xs border-b-4 border-amber-400">
        <img
          src={isMedical ? CSGT_IMAGES.adminDesk : CSGT_IMAGES.cardHandover}
          alt="Đội sát hạch cấp GPLX – Phòng CSGT Công an TP Đà Nẵng"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-30 pointer-events-none select-none"
          referrerPolicy="no-referrer"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0b1e3d]/92 via-[#0f2b5c]/85 to-[#8b151b]/80 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#991b1b] border border-amber-400/50 text-amber-300 rounded-full text-xs font-bold uppercase tracking-wider">
            {isMedical ? (
              <Hospital className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <MapPin className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {isMedical
                ? 'Liên thông Giấy khám sức khỏe điện tử – TP Đà Nẵng'
                : 'Mạng lưới tiếp nhận hồ sơ GPLX – TP Đà Nẵng'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-blue-50 leading-relaxed max-w-4xl">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isMedical
                ? 'Tìm theo tên bệnh viện, trung tâm y tế, phường/khu vực hoặc ghi chú...'
                : 'Tìm theo tên điểm tiếp nhận, địa chỉ, số điện thoại hoặc phạm vi giải quyết...'
            }
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0f2b5c]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Xóa từ khóa tìm kiếm"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="text-xs text-slate-600 font-medium shrink-0 px-1">
          Hiển thị{' '}
          <strong className="text-[#0f2b5c] font-bold">
            {isMedical ? filteredFacilities.length : filteredPoints.length}
          </strong>{' '}
          {isMedical ? 'cơ sở y tế' : 'điểm tiếp nhận'}
        </div>
      </div>

      {/* Directory Content Grid */}
      {isMedical ? (
        filteredFacilities.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <Hospital className="w-8 h-8 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-800">
              Không tìm thấy cơ sở khám chữa bệnh phù hợp
            </div>
            <p className="text-xs text-slate-500">
              Vui lòng thử từ khóa khác hoặc bấm xóa bộ lọc để xem toàn bộ danh sách.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {filteredFacilities.map((fac, idx) => (
              <div
                key={`${fac.name}-${idx}`}
                className="bg-white rounded-2xl border border-blue-200/80 hover:border-[#0f2b5c] p-5 shadow-xs transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-[#0f2b5c] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-sm sm:text-base font-bold text-[#0b1e3d] leading-snug">
                          {fac.name}
                        </h2>
                        {fac.note && (
                          <span className="inline-block mt-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                            {fac.note}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#991b1b] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{fac.address}</span>
                    </div>
                    {fac.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-[#0f2b5c] shrink-0" />
                        <span>
                          Điện thoại:{' '}
                          <a
                            href={`tel:${fac.phone.replace(/[^0-9+]/g, '')}`}
                            className="font-mono font-bold text-[#0f2b5c] hover:underline tabular-nums"
                          >
                            {fac.phone}
                          </a>
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${fac.name} ${fac.address}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2b5c] hover:text-[#991b1b] transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5 shrink-0" />
                    <span>Xem chỉ đường Google Maps</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => onSelectProcedure('doi-giay-phep-lai-xe')}
                    className="text-xs font-semibold text-[#991b1b] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Hướng dẫn đổi GPLX</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredPoints.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <MapPin className="w-8 h-8 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-slate-800">
            Không tìm thấy điểm cấp đổi, cấp lại GPLX phù hợp
          </div>
          <p className="text-xs text-slate-500">
            Vui lòng thử từ khóa khác hoặc xóa bộ lọc để xem toàn bộ điểm tiếp nhận.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredPoints.map((pt, idx) => {
            const isUrl = pt.address.trim().startsWith('http');
            return (
              <div
                key={`${pt.name}-${idx}`}
                className="bg-white rounded-2xl border border-blue-200/80 hover:border-[#0f2b5c] p-5 shadow-xs transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#991b1b] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-sm sm:text-base font-bold text-[#0b1e3d] leading-snug">
                        {pt.name}
                      </h2>
                      {pt.scope && (
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{pt.scope}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#991b1b] shrink-0 mt-0.5" />
                      <span className="font-medium leading-relaxed break-words">{pt.address}</span>
                    </div>
                    {pt.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-[#0f2b5c] shrink-0" />
                        <span>
                          Điện thoại hỗ trợ:{' '}
                          <a
                            href={`tel:${pt.phone.replace(/[^0-9+]/g, '')}`}
                            className="font-mono font-bold text-[#0f2b5c] hover:underline tabular-nums"
                          >
                            {pt.phone}
                          </a>
                        </span>
                      </div>
                    )}
                    {pt.hours && (
                      <div className="flex items-start gap-2">
                        <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span className="text-slate-600 tabular-nums">{pt.hours}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  {isUrl ? (
                    <a
                      href={sanitizeSafeHref(pt.address)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2b5c] hover:text-[#991b1b] transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>Mở Cổng Dịch vụ công trực tuyến</span>
                    </a>
                  ) : (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        pt.address
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2b5c] hover:text-[#991b1b] transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5 shrink-0" />
                      <span>Xem chỉ đường Google Maps</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectProcedure('cap-lai-giay-phep-lai-xe-bi-mat')}
                    className="text-xs font-semibold text-[#991b1b] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Xem thủ tục cấp lại</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Helpful Guidance Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
        <div className="flex items-start sm:items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-[#0f2b5c] shrink-0" />
          <div className="space-y-0.5">
            <strong className="text-sm font-bold text-[#0b1e3d] block">
              Cần tư vấn hồ sơ trực tiếp với Phòng CSGT Công an TP Đà Nẵng?
            </strong>
            <span className="text-slate-600 block">
              Đường dây nóng trực ban 24/7:{' '}
              <strong className="font-mono text-[#991b1b] tabular-nums">
                {config.header.hotline}
              </strong>{' '}
              · Nộp hồ sơ trực tuyến qua VNeID / Cổng DVC Bộ Công an (không cần đơn giấy theo Thông tư 108/2026/TT-BCA).
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!isMedical && (
            <a
              href="https://dvc-gplx.csgt.bocongan.gov.vn/p/home/dvc-trang-chu.html"
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-[#991b1b] border border-amber-300 font-semibold rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>Nộp trực tuyến Cổng DVC</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => onSelectTab('procedures')}
            className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl cursor-pointer transition-colors"
          >
            Xem 8 thủ tục GPLX
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('contact')}
            className="w-full sm:w-auto px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#991b1b] text-white font-semibold rounded-xl cursor-pointer transition-colors"
          >
            Trang Liên hệ & Trụ sở
          </button>
        </div>
      </div>
    </div>
  );
};
