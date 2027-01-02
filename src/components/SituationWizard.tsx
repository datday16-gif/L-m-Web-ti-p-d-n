import React, { useEffect, useRef, useState } from 'react';
import { 
  Award, 
  RefreshCw, 
  Clock, 
  FileQuestion, 
  ShieldAlert, 
  Globe, 
  CheckCircle2, 
  ArrowRight, 
  RotateCcw,
  Compass,
  FileCheck,
  Share2,
} from 'lucide-react';
import { OverdueCalculator } from './OverdueCalculator';
import type { PageBannerCopy, PortalWizardConfig } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';
import { copyShareLink } from '../utils/shareLink';
import { useToast } from './ToastProvider';
import { CSGT_IMAGES } from '../utils/csgtImages';

interface SituationWizardProps {
  onSelectProcedure: (slug: string) => void;
  bannerConfig?: PageBannerCopy;
  wizardConfig?: PortalWizardConfig;
  initialOpenOverdue?: boolean;
  overdueTriggerNonce?: number;
  onSelectOverdueMode?: (active: boolean) => void;
}

function resolveSituationIcon(id: string) {
  switch (id) {
    case 'cap_moi':
      return Award;
    case 'sap_het_han':
      return RefreshCw;
    case 'da_het_han':
      return Clock;
    case 'bi_mat':
      return FileQuestion;
    case 'bi_hong':
      return FileCheck;
    case 'tru_het_diem':
      return ShieldAlert;
    case 'gplx_quoc_te':
      return Globe;
    case 'doi_quoc_te':
      return RotateCcw;
    default:
      return Compass;
  }
}

export const SituationWizard: React.FC<SituationWizardProps> = ({
  onSelectProcedure,
  bannerConfig = DEFAULT_PORTAL_CONFIG.pageBanners.wizard,
  wizardConfig = DEFAULT_PORTAL_CONFIG.wizard,
  initialOpenOverdue = false,
  overdueTriggerNonce = 0,
  onSelectOverdueMode,
}) => {
  const { showToast } = useToast();
  const situationalCases = wizardConfig.cases;
  const overdueCaseId =
    situationalCases.find((c) => c.isOverdueCalculator)?.id || 'da_het_han';

  const [selectedCase, setSelectedCase] = useState<string | null>(
    initialOpenOverdue ? overdueCaseId : null
  );
  const overdueSectionRef = useRef<HTMLDivElement>(null);
  const lastHandledNonceRef = useRef<number>(0);
  const prevInitialOpenOverdueRef = useRef<boolean>(initialOpenOverdue);

  const activeCase = situationalCases.find((c) => c.id === selectedCase);

  useEffect(() => {
    let scrollTimer: number | undefined;

    if (initialOpenOverdue && overdueTriggerNonce > 0 && overdueTriggerNonce !== lastHandledNonceRef.current) {
      lastHandledNonceRef.current = overdueTriggerNonce;
      setSelectedCase(overdueCaseId);
      scrollTimer = window.setTimeout(() => {
        overdueSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else if (prevInitialOpenOverdueRef.current && !initialOpenOverdue) {
      setSelectedCase(null);
    }

    prevInitialOpenOverdueRef.current = initialOpenOverdue;

    return () => {
      if (scrollTimer !== undefined) {
        window.clearTimeout(scrollTimer);
      }
    };
  }, [initialOpenOverdue, overdueTriggerNonce, overdueCaseId]);

  const handleChooseCase = (itemId: string, isOverdue?: boolean) => {
    setSelectedCase(itemId);
    onSelectOverdueMode?.(Boolean(isOverdue));
  };

  const handleResetCase = () => {
    setSelectedCase(null);
    onSelectOverdueMode?.(false);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Introduction Card */}
      <div className="relative overflow-hidden bg-[#0b1e3d] text-white rounded-2xl p-6 sm:p-8 shadow-xs border-b-4 border-amber-400">
        <img
          src={CSGT_IMAGES.theoryRoom}
          alt="Phòng sát hạch lý thuyết – Đội sát hạch cấp GPLX Phòng CSGT Đà Nẵng"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-30 pointer-events-none select-none"
          referrerPolicy="no-referrer"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0b1e3d]/92 via-[#0f2b5c]/85 to-[#8b151b]/80 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#991b1b] border border-amber-400/50 text-amber-300 rounded-full text-xs font-bold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5" />
              <span>{bannerConfig.badge}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {bannerConfig.title} <span className="text-amber-300">{bannerConfig.titleHighlight}</span>
            </h2>
            <p className="text-blue-50 text-xs sm:text-sm leading-relaxed">
              {bannerConfig.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyShareLink('/tra-cuu', 'mục Tra cứu theo tình huống', showToast)}
            className="self-start md:self-auto px-3.5 py-2 bg-white/10 hover:bg-white/20 text-amber-200 border border-amber-300/40 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Sao chép link tra cứu</span>
          </button>
        </div>
      </div>

      {/* Grid of Situation Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {situationalCases.map((item) => {
          const isSelected = selectedCase === item.id;
          const Icon = resolveSituationIcon(item.id);

          return (
            <button
              key={item.id}
              onClick={() => handleChooseCase(item.id, item.isOverdueCalculator)}
              className={`p-5 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between group cursor-pointer ${
                isSelected
                  ? 'bg-blue-50/60 border-blue-800 ring-2 ring-blue-800 shadow-md'
                  : 'bg-white border-slate-200/80 hover:border-blue-400 hover:shadow-xs'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                    isSelected 
                      ? 'bg-[#0f2b5c] text-amber-400' 
                      : 'bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-900'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {item.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                <span className={isSelected ? 'text-[#0f2b5c]' : 'text-slate-500 group-hover:text-blue-900'}>
                  {isSelected ? 'Đang chọn' : 'Chọn trường hợp này'}
                </span>
                <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'translate-x-1 text-[#0f2b5c]' : 'text-slate-400 group-hover:translate-x-1'}`} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Detail Action Container Based on Selection */}
      {selectedCase && activeCase && (
        <div
          ref={overdueSectionRef}
          id={activeCase.isOverdueCalculator ? 'tinh-gplx-qua-han' : undefined}
          className={`pt-2 animate-fadeIn ${activeCase.isOverdueCalculator ? 'scroll-mt-28' : ''}`}
        >
          {activeCase.isOverdueCalculator ? (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-300 p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                  <CheckCircle2 className="w-4 h-4 text-amber-700" />
                  <span>Trường hợp GPLX đã hết hạn: Hệ thống kích hoạt công cụ tính toán ngày chính xác dưới đây:</span>
                </div>
                <button
                  onClick={handleResetCase}
                  className="text-xs text-amber-800 hover:text-amber-950 underline font-medium cursor-pointer"
                >
                  Chọn trường hợp khác
                </button>
              </div>
              <OverdueCalculator
                onSelectProcedure={onSelectProcedure}
                toolConfig={wizardConfig.overdueTool}
              />
            </div>
          ) : (
            <div className="bg-white border-2 border-blue-900/30 rounded-2xl p-6 sm:p-8 shadow-md">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="text-xs font-semibold text-blue-800 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Đã tìm thấy thủ tục hành chính phù hợp</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {activeCase.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {activeCase.description}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  <button
                    onClick={handleResetCase}
                    className="px-4 py-3 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-medium rounded-xl transition-colors cursor-pointer text-center"
                  >
                    Chọn lại
                  </button>
                  <button
                    onClick={() => activeCase.targetSlug && onSelectProcedure(activeCase.targetSlug)}
                    className="px-6 py-3 bg-[#0f2b5c] hover:bg-[#163b7d] text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <span>Xem toàn bộ hướng dẫn thủ tục này</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
