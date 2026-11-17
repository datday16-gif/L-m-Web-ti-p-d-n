import React from 'react';
import {
  Award,
  RefreshCw,
  FileQuestion,
  RotateCcw,
  Clock,
  Globe,
  BookOpen,
  ArrowRight,
  ExternalLink,
  CreditCard,
  FileText,
} from 'lucide-react';
import type { Procedure } from '../types';

interface ProcedureCardProps {
  procedure: Procedure;
  onSelect: (slug: string) => void;
  onOpenOnline: (url: string) => void;
  actionLabel?: string;
}

export const ProcedureCard: React.FC<ProcedureCardProps> = ({
  procedure,
  onSelect,
  onOpenOnline,
  actionLabel = 'Xem hướng dẫn',
}) => {
  const getProcedureIcon = () => {
    switch (procedure.slug) {
      case 'cap-giay-phep-lai-xe-lan-dau':
        return Award;
      case 'doi-giay-phep-lai-xe':
        return RefreshCw;
      case 'cap-lai-giay-phep-lai-xe-bi-mat':
        return FileQuestion;
      case 'dang-ky-kiem-tra-phuc-hoi-diem-gplx':
        return RotateCcw;
      case 'dang-ky-sat-hach-khi-gplx-qua-han':
        return Clock;
      case 'cap-giay-phep-lai-xe-quoc-te':
        return Globe;
      case 'doi-giay-phep-lai-xe-quoc-te':
        return RefreshCw;
      case 'su-dung-giay-phep-lai-xe-quoc-te':
        return BookOpen;
      default:
        return Award;
    }
  };

  const IconComponent = getProcedureIcon();

  return (
    <div className="bg-white rounded-xl border border-blue-200/80 hover:border-[#0f2b5c]/60 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group">
      <div className="p-5 sm:p-6 space-y-4">
        {/* Top Header Row: Crisp Icon & Quiet Category Metadata */}
        <div className="flex items-start justify-between gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#0f2b5c] group-hover:bg-[#991b1b] group-hover:text-amber-300 border border-blue-200/70 flex items-center justify-center transition-colors shrink-0">
            <IconComponent className="w-5 h-5" />
          </div>

          <div className="text-right space-y-0.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0f2b5c] block">
              {procedure.categoryLabel}
            </span>
            {procedure.statusBadge && (
              <span className="text-[11px] font-medium text-[#991b1b] block">
                {procedure.statusBadge}
              </span>
            )}
          </div>
        </div>

        {/* Title & Concise Summary */}
        <div className="space-y-2">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#0f2b5c] transition-colors leading-snug">
            {procedure.title}
          </h3>
          <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
            {procedure.shortDescription}
          </p>
        </div>

        {/* Scientific 2-Row Key Metadata Strip */}
        <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
          <div className="flex items-start gap-2 text-slate-600">
            <CreditCard className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span className="leading-snug">
              Lệ phí:{' '}
              <strong className="text-slate-900 font-semibold tabular-nums">
                {procedure.fee.amount}
              </strong>
            </span>
          </div>
          <div className="flex items-start gap-2 text-slate-600">
            <FileText className="w-3.5 h-3.5 text-[#0f2b5c] shrink-0 mt-0.5" />
            <span className="leading-snug truncate">
              Hồ sơ: <strong className="text-slate-800 font-medium">{procedure.dossierCount}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="p-4 bg-blue-50/40 border-t border-blue-100 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelect(procedure.slug)}
          className="flex-1 px-3.5 py-2.5 bg-[#0f2b5c] hover:bg-[#991b1b] text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        </button>

        {procedure.onlineServiceUrl && (
          <button
            type="button"
            onClick={() => onOpenOnline(procedure.onlineServiceUrl)}
            className="p-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg transition-colors text-xs font-medium flex items-center justify-center shrink-0 cursor-pointer"
            title="Nộp hồ sơ trực tuyến qua Cổng DVC Bộ Công an"
            aria-label="Nộp hồ sơ trực tuyến"
          >
            <ExternalLink className="w-4 h-4 text-[#0f2b5c]" />
          </button>
        )}
      </div>
    </div>
  );
};
