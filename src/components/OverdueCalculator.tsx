import React, { useState } from 'react';
import { 
  Calculator, 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  FileCheck, 
  ArrowRight,
  ShieldCheck,
  Scale
} from 'lucide-react';

import type { PortalWizardConfig } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';

interface OverdueCalculatorProps {
  onSelectProcedure: (slug: string) => void;
  toolConfig?: PortalWizardConfig['overdueTool'];
}

export const OverdueCalculator: React.FC<OverdueCalculatorProps> = ({
  onSelectProcedure,
  toolConfig = DEFAULT_PORTAL_CONFIG.wizard.overdueTool,
}) => {
  const [licenseClass, setLicenseClass] = useState('B');
  // Default to a realistic recent date
  const [expiryDate, setExpiryDate] = useState('2026-08-15');
  const [checkDate, setCheckDate] = useState('2026-11-10');
  const [hasCalculated, setHasCalculated] = useState(true);

  // License classes under 2024 Law
  const licenseClasses = [
    { code: 'A1', name: 'Hạng A1 (Mô tô đến 125 cm3 hoặc điện đến 11 kW)' },
    { code: 'A', name: 'Hạng A (Mô tô trên 125 cm3 hoặc điện trên 11 kW)' },
    { code: 'B1', name: 'Hạng B1 (Mô tô 3 bánh và các loại xe A1)' },
    { code: 'B', name: 'Hạng B (Ô tô chở người đến 8 chỗ, ô tô tải đến 3.500 kg)' },
    { code: 'C1', name: 'Hạng C1 (Ô tô tải từ trên 3.500 kg đến 7.500 kg)' },
    { code: 'C', name: 'Hạng C (Ô tô tải trên 7.500 kg)' },
    { code: 'D1', name: 'Hạng D1 (Ô tô chở người từ trên 8 đến 16 chỗ)' },
    { code: 'D2', name: 'Hạng D2 (Ô tô chở người từ trên 16 đến 30 chỗ)' },
    { code: 'D', name: 'Hạng D (Ô tô chở người trên 30 chỗ)' },
  ];

  const calculateStatus = () => {
    if (!expiryDate || !checkDate) return null;

    const expiry = new Date(expiryDate);
    const check = new Date(checkDate);
    const diffTime = check.getTime() - expiry.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    const findTier = (key: 'valid' | 'under_30_days' | '30_days_to_1_year' | 'over_1_year') =>
      toolConfig.tiers.find((t) => t.key === key) ||
      DEFAULT_PORTAL_CONFIG.wizard.overdueTool.tiers.find((t) => t.key === key)!;

    if (diffDays <= 0) {
      const t = findTier('valid');
      return {
        type: 'valid',
        daysOverdue: 0,
        daysRemaining: Math.abs(diffDays),
        title: t.title,
        description: `${t.description} (Còn ${Math.abs(diffDays)} ngày hiệu lực tính đến ${checkDate}).`,
        requirement: t.requirement,
        examRequired: t.examRequired,
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        icon: CheckCircle,
        legalBase: t.legalBase,
        targetSlug: t.targetSlug,
        dossier: t.dossier,
        fee: t.fee,
      };
    } else if (diffDays < 30) {
      const t = findTier('under_30_days');
      return {
        type: 'under_30_days',
        daysOverdue: diffDays,
        title: `${t.title} (${diffDays} ngày)`,
        description: `GPLX của bạn đã quá hạn ${diffDays} ngày. ${t.description}`,
        requirement: t.requirement,
        examRequired: t.examRequired,
        badgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
        icon: FileCheck,
        legalBase: t.legalBase,
        targetSlug: t.targetSlug,
        dossier: t.dossier,
        fee: t.fee,
      };
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      const t = findTier('30_days_to_1_year');
      return {
        type: '30_days_to_1_year',
        daysOverdue: diffDays,
        title: `${t.title} (~${months} tháng, chính xác ${diffDays} ngày)`,
        description: t.description,
        requirement: t.requirement,
        examRequired: t.examRequired,
        badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
        icon: AlertTriangle,
        legalBase: t.legalBase,
        targetSlug: t.targetSlug,
        dossier: t.dossier,
        fee: t.fee,
      };
    } else {
      const years = (diffDays / 365).toFixed(1);
      const t = findTier('over_1_year');
      return {
        type: 'over_1_year',
        daysOverdue: diffDays,
        title: `${t.title} (~${years} năm, chính xác ${diffDays} ngày)`,
        description: t.description,
        requirement: t.requirement,
        examRequired: t.examRequired,
        badgeColor: 'bg-red-100 text-red-900 border-red-300',
        icon: AlertTriangle,
        legalBase: t.legalBase,
        targetSlug: t.targetSlug,
        dossier: t.dossier,
        fee: t.fee,
      };
    }
  };

  const result = calculateStatus();

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header of the Tool */}
      <div className="bg-gradient-to-r from-[#0b1e3d] via-[#0f2b5c] to-[#8b151b] text-white p-6 sm:p-8 border-b-4 border-amber-400">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#991b1b] border border-amber-400/50 text-amber-300 rounded-full text-xs font-bold uppercase tracking-wide">
            <Calculator className="w-3.5 h-3.5" />
            <span>{toolConfig.badge}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {toolConfig.title} <span className="text-amber-300">{toolConfig.titleHighlight}</span>
          </h2>
          <p className="text-xs sm:text-sm text-blue-50 leading-relaxed font-normal">
            {toolConfig.description}
          </p>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-8">
        {/* Calculator Form */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 p-6 rounded-xl border border-slate-200/80">
          {/* License Class */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              1. Hạng Giấy phép lái xe
            </label>
            <select
              value={licenseClass}
              onChange={(e) => setLicenseClass(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-[#0f2b5c] focus:outline-hidden"
            >
              {licenseClasses.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name}
                </option>
              ))}
            </select>
            <span className="text-[11px] text-slate-500 block">
              Xem tại mục &quot;Hạng / Class&quot; trên mặt trước GPLX.
            </span>
          </div>

          {/* Expiry Date */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              2. Ngày hết hạn ghi trên GPLX
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => {
                  setExpiryDate(e.target.value);
                  setHasCalculated(true);
                }}
                className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-[#0f2b5c] focus:outline-hidden font-medium"
              />
            </div>
            <span className="text-[11px] text-slate-500 block">
              Xem tại mục &quot;Có giá trị đến / Expires&quot;.
            </span>
          </div>

          {/* Calculation Reference Date */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              3. Ngày tra cứu (Hôm nay)
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="date"
                value={checkDate}
                onChange={(e) => setCheckDate(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-[#0f2b5c] focus:outline-hidden font-medium"
              />
            </div>
            <span className="text-[11px] text-slate-500 block">
              Mặc định là ngày hiện tại tính toán.
            </span>
          </div>
        </div>

        {/* Calculation Result Presentation */}
        {hasCalculated && result && (
          <div className="space-y-6 animate-fadeIn">
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              {/* Verdict Header */}
              <div className={`p-5 border-b flex items-start gap-3.5 ${result.badgeColor}`}>
                <result.icon className="w-6 h-6 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                    Kết quả xác định tình trạng pháp lý
                  </span>
                  <h3 className="text-lg font-bold">
                    {result.title}
                  </h3>
                  <p className="text-xs sm:text-sm opacity-90 leading-relaxed font-normal">
                    {result.description}
                  </p>
                </div>
              </div>

              {/* Specification Grid */}
              <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 bg-white text-xs">
                {/* Col 1: Requirement & Exam */}
                <div className="space-y-3">
                  <div>
                    <span className="text-slate-400 font-medium uppercase tracking-wider block">
                      Thủ tục cần thực hiện:
                    </span>
                    <strong className="text-sm font-semibold text-slate-900 block mt-0.5">
                      {result.requirement}
                    </strong>
                  </div>

                  <div>
                    <span className="text-slate-400 font-medium uppercase tracking-wider block">
                      Yêu cầu sát hạch:
                    </span>
                    <span className={`inline-block px-2.5 py-1 rounded-md font-semibold text-xs mt-1 ${
                      result.type === 'valid' || result.type === 'under_30_days'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : result.type === '30_days_to_1_year'
                        ? 'bg-amber-50 text-amber-900 border border-amber-200'
                        : 'bg-red-50 text-red-900 border border-red-200'
                    }`}>
                      {result.examRequired}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 font-medium uppercase tracking-wider block">
                      Lệ phí quy định:
                    </span>
                    <span className="text-slate-800 font-medium block mt-0.5">
                      {result.fee}
                    </span>
                  </div>
                </div>

                {/* Col 2: Dossier */}
                <div className="space-y-2 lg:border-l lg:border-slate-100 lg:pl-6">
                  <span className="text-slate-400 font-medium uppercase tracking-wider block">
                    Thành phần hồ sơ bắt buộc:
                  </span>
                  <ul className="space-y-1.5 text-slate-700">
                    {result.dossier.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-blue-700 font-bold shrink-0">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Col 3: Legal Basis & Action Button */}
                <div className="space-y-4 lg:border-l lg:border-slate-100 lg:pl-6 flex flex-col justify-between">
                  <div>
                    <span className="text-slate-400 font-medium uppercase tracking-wider block flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5" />
                      <span>Căn cứ pháp lý xác thực:</span>
                    </span>
                    <div className="text-slate-800 font-medium mt-1 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-200/60">
                      {result.legalBase}
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectProcedure(result.targetSlug)}
                    className="w-full px-4 py-3 bg-[#0f2b5c] hover:bg-[#163b7d] text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <span>Xem toàn bộ hướng dẫn thủ tục</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4-Mốc Classification Table Highlight required by Prompt */}
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-600" />
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              {toolConfig.tableTitle}
            </h3>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-xs">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-[#0f2b5c] text-white uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4 font-semibold border-r border-blue-900/60">Mốc thời gian</th>
                  <th className="py-3.5 px-4 font-semibold border-r border-blue-900/60">Tình trạng GPLX</th>
                  <th className="py-3.5 px-4 font-semibold border-r border-blue-900/60">Nội dung sát hạch</th>
                  <th className="py-3.5 px-4 font-semibold border-r border-blue-900/60">Thủ tục tương ứng</th>
                  <th className="py-3.5 px-4 font-semibold">Căn cứ pháp lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {toolConfig.tiers.map((tier) => (
                  <tr
                    key={tier.key}
                    className={`hover:bg-slate-50 ${
                      tier.key === 'under_30_days'
                        ? 'bg-blue-50/30'
                        : tier.key === '30_days_to_1_year'
                        ? 'bg-amber-50/30'
                        : tier.key === 'over_1_year'
                        ? 'bg-red-50/30'
                        : ''
                    }`}
                  >
                    <td className="py-3.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                      {tier.timeframe}
                    </td>
                    <td
                      className={`py-3.5 px-4 font-medium ${
                        tier.key === 'valid'
                          ? 'text-emerald-700'
                          : tier.key === 'under_30_days'
                          ? 'text-blue-700'
                          : tier.key === '30_days_to_1_year'
                          ? 'text-amber-800'
                          : 'text-red-700'
                      }`}
                    >
                      {tier.status}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-semibold">{tier.exam}</td>
                    <td className="py-3.5 px-4 font-medium text-[#0f2b5c]">{tier.procedureName}</td>
                    <td className="py-3.5 px-4 text-slate-500">{tier.legalBase}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Legal Disclaimer Box */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs text-slate-600 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#0f2b5c] shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-slate-800">Lưu ý nghiệp vụ Công an nhân dân:</strong>{' '}
            {toolConfig.legalDisclaimer}
          </div>
        </div>
      </div>
    </div>
  );
};
