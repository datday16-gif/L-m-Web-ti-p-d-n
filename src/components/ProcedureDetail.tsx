import React, { useState } from 'react';
import {
  ArrowLeft,
  Printer,
  Download,
  ExternalLink,
  Scale,
  CheckCircle2,
  MapPin,
  FileText,
  HelpCircle,
  CreditCard,
  Calendar,
  Building,
  Eye,
  Share2,
  Users,
  ClipboardCheck,
  Clock,
  AlertTriangle,
  Bookmark,
} from 'lucide-react';
import type { PortalConfig, Procedure, ProcedureForm } from '../types';
import { DEFAULT_PORTAL_CONFIG } from '../data/portalConfigDefaults';

interface ProcedureDetailProps {
  procedure: Procedure;
  onBack: () => void;
  onOpenLegalDoc?: (docNumber: string) => void;
  onPreviewForm: (form: ProcedureForm) => void;
  config?: PortalConfig;
}

export const ProcedureDetail: React.FC<ProcedureDetailProps> = ({
  procedure,
  onBack,
  onOpenLegalDoc,
  onPreviewForm,
  config = DEFAULT_PORTAL_CONFIG,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'dossier' | 'steps' | 'legal'>('all');
  const sec = config.proceduresSection;

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const showDossierPillar = activeTab === 'all' || activeTab === 'dossier';
  const showStepsPillar = activeTab === 'all' || activeTab === 'steps';
  const showLegalPillar = activeTab === 'all' || activeTab === 'legal';

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto pb-16">
      {/* Top Action Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-[#0f2b5c] hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Quay lại danh mục thủ tục</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            title="Sao chép liên kết thủ tục"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span>{copiedLink ? 'Đã sao chép liên kết!' : 'Chia sẻ'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            title="In hướng dẫn thủ tục hành chính"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span>In hướng dẫn</span>
          </button>

          {procedure.onlineServiceUrl && (
            <a
              href={procedure.onlineServiceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0f2b5c] hover:bg-[#991b1b] text-white text-xs font-semibold rounded-lg transition-colors shadow-xs whitespace-nowrap cursor-pointer"
            >
              <span>Thực hiện trực tuyến</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          )}
        </div>
      </div>

      {/* Official Printable Header */}
      <div className="print-only hidden text-center border-b pb-4 mb-4">
        <div className="text-sm font-bold uppercase">{config.header.orgName}</div>
        <div className="text-base font-extrabold uppercase text-[#0f2b5c]">{config.header.unitName}</div>
        <div className="text-xs text-slate-600 mt-1">
          {config.footer.addresses.map((a) => `${a.label} ${a.address}`).join(' · ')}
        </div>
        <div className="text-xs text-slate-600">
          Đường dây nóng: {config.header.hotline} - Email: {config.footer.email}
        </div>
      </div>

      {/* Overview Header Card (Scientific 3-Fact Summary, Zero Mã TTHC / Thời hạn) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold uppercase tracking-wider text-[#0f2b5c]">
              {procedure.categoryLabel}
            </span>
            {procedure.statusBadge && (
              <>
                <span className="text-slate-300">·</span>
                <span className="font-semibold text-[#991b1b]">{procedure.statusBadge}</span>
              </>
            )}
          </div>

          <div className="text-slate-500 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Cập nhật: {procedure.lastUpdated}</span>
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1e3d] leading-tight tracking-tight">
            {procedure.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-3xl">
            {procedure.shortDescription}
          </p>
        </div>

        {/* Clean 3-Column Quick Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 border border-slate-200 rounded-xl bg-slate-50/70 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 text-xs">
          <div className="p-4 flex items-start gap-3">
            <CreditCard className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="text-slate-500 uppercase tracking-wider text-[11px] font-semibold block">
                Lệ phí quy định
              </span>
              <strong className="text-sm text-[#0f2b5c] font-bold tabular-nums block">
                {procedure.fee.amount}
              </strong>
            </div>
          </div>

          <div className="p-4 flex items-start gap-3">
            <FileText className="w-5 h-5 text-[#0f2b5c] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="text-slate-500 uppercase tracking-wider text-[11px] font-semibold block">
                Số lượng hồ sơ
              </span>
              <strong className="text-sm text-slate-900 font-semibold block">
                {procedure.dossierCount}
              </strong>
            </div>
          </div>

          <div className="p-4 flex items-start gap-3">
            <ClipboardCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="text-slate-500 uppercase tracking-wider text-[11px] font-semibold block">
                Kết quả nhận được
              </span>
              <strong className="text-xs sm:text-sm text-slate-900 font-semibold line-clamp-2 block">
                {procedure.result}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Scientific 4-Tab Navigation */}
      <div className="no-print bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex items-center gap-1.5 overflow-x-auto">
        {[
          { id: 'all', label: sec.detailTabAll },
          { id: 'dossier', label: sec.detailTabDossier },
          { id: 'steps', label: sec.detailTabSteps },
          { id: 'legal', label: sec.detailTabLegal },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#0f2b5c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* PILLAR 1: ĐỐI TƯỢNG, ĐIỀU KIỆN, HỒ SƠ & BIỂU MẪU */}
      {showDossierPillar && (
        <div className="space-y-8">
          {/* 01. Đối tượng & 02. Điều kiện */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <span className="w-7 h-7 rounded-lg bg-[#0f2b5c] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                  01
                </span>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#0f2b5c]" />
                  <h2 className="text-base font-bold text-[#0b1e3d]">Đối tượng thực hiện</h2>
                </div>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                {procedure.targetAudience.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0f2b5c] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <span className="w-7 h-7 rounded-lg bg-[#0f2b5c] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                  02
                </span>
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-emerald-700" />
                  <h2 className="text-base font-bold text-[#0b1e3d]">Điều kiện thực hiện</h2>
                </div>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                {procedure.conditions.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* 03. Thành phần hồ sơ cần chuẩn bị */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#0f2b5c] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                  03
                </span>
                <div>
                  <h2 className="text-lg font-bold text-[#0b1e3d]">
                    Thành phần hồ sơ cần chuẩn bị
                  </h2>
                  <p className="text-xs text-slate-500">
                    Chuẩn bị đầy đủ các giấy tờ bên dưới trước khi nộp trực tuyến hoặc tại quầy.
                  </p>
                </div>
              </div>

              <div className="text-xs bg-blue-50 border border-blue-200/80 px-3 py-1.5 rounded-lg text-[#0f2b5c] font-semibold">
                Số lượng: {procedure.dossierCount}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4 w-12 text-center">STT</th>
                    <th className="py-3.5 px-4">Tên giấy tờ, tài liệu</th>
                    <th className="py-3.5 px-4 w-28 text-center">Bản chính</th>
                    <th className="py-3.5 px-4 w-28 text-center">Bản sao</th>
                    <th className="py-3.5 px-4">Ghi chú hướng dẫn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {procedure.dossier.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 text-center font-semibold text-slate-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 leading-relaxed">
                        {item.name}
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {item.isOriginal ? (
                          <span className="text-emerald-700 font-bold">✓ (01 bản)</span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {item.isCopy ? (
                          <span className="text-blue-700 font-bold">✓ (01 bản)</span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 leading-relaxed">
                        {item.note || 'Theo mẫu quy định'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 04. Biểu mẫu hành chính tải về */}
          {procedure.forms.length > 0 && (
            <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-[#0f2b5c] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    04
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-[#0b1e3d]">Biểu mẫu hành chính tải về</h2>
                    <p className="text-xs text-slate-500">
                      Mẫu đơn chuẩn ban hành kèm Thông tư của Bộ Công an.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {procedure.forms.map((form) => (
                  <div
                    key={form.id}
                    className="p-4 sm:p-5 bg-slate-50/70 rounded-xl border border-slate-200 hover:border-[#0f2b5c]/50 transition-colors flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono font-semibold text-[#0f2b5c]">
                          {form.code}
                        </span>
                        <span className="font-semibold uppercase text-slate-500">
                          Định dạng {form.type}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug">
                        {form.name}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {form.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => onPreviewForm(form)}
                        className="flex-1 py-2 px-3 bg-white hover:bg-slate-100 text-slate-800 text-xs font-medium rounded-lg border border-slate-200 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-600" />
                        <span>Xem trước mẫu</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onPreviewForm(form)}
                        className="py-2 px-3.5 bg-[#0f2b5c] hover:bg-[#991b1b] text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer shadow-xs"
                        title="Tải biểu mẫu"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Tải về</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* PILLAR 2: CÁCH NỘP, ĐỊA ĐIỂM & QUY TRÌNH TỪNG BƯỚC */}
      {showStepsPillar && (
        <div className="space-y-8">
          {/* 05. Cách thức nộp & Địa điểm tiếp nhận */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <span className="w-7 h-7 rounded-lg bg-[#0f2b5c] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                05
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#0b1e3d]">
                  Cách thức nộp &amp; Địa điểm tiếp nhận tại Đà Nẵng
                </h2>
                <p className="text-xs text-slate-500">
                  Lựa chọn hình thức nộp hồ sơ trực tuyến hoặc nộp trực tiếp tại Bộ phận Một cửa.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left: Execution Methods */}
              <div className="space-y-3 text-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Hình thức thực hiện
                </div>

                <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 space-y-1">
                  <strong className="text-[#0f2b5c] font-bold flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Trực tuyến (Khuyến khích):</span>
                  </strong>
                  <p className="text-slate-700 leading-relaxed">
                    {procedure.executionMethod.online}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                  <strong className="text-slate-900 font-bold flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-slate-600" />
                    <span>Trực tiếp tại quầy:</span>
                  </strong>
                  <p className="text-slate-700 leading-relaxed">
                    {procedure.executionMethod.inPerson}
                  </p>
                </div>

                {procedure.executionMethod.postal && (
                  <div className="p-4 bg-amber-50/40 rounded-xl border border-amber-200/70 space-y-1">
                    <strong className="text-amber-900 font-bold block">
                      Qua dịch vụ bưu chính công ích:
                    </strong>
                    <p className="text-slate-700 leading-relaxed">
                      {procedure.executionMethod.postal}
                    </p>
                  </div>
                )}
              </div>

              {/* Right: Reception Places */}
              <div className="space-y-3 text-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Địa điểm tiếp nhận hồ sơ
                </div>

                <ul className="space-y-2.5 text-slate-700">
                  {procedure.receptionPlace.map((place, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-200/70"
                    >
                      <MapPin className="w-4 h-4 text-[#991b1b] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{place}</span>
                    </li>
                  ))}
                </ul>

                <div className="text-[11px] text-slate-600 bg-blue-50/40 p-3 rounded-xl border border-blue-100 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#0f2b5c] shrink-0" />
                  <span>{sec.detailHoursNote}</span>
                </div>
              </div>
            </div>
          </section>

          {/* 06. Trình tự thực hiện từng bước */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#0f2b5c] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                06
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#0b1e3d]">
                  Trình tự thực hiện từng bước
                </h2>
                <p className="text-xs text-slate-500">
                  Quy trình chuẩn hóa từ lúc nộp hồ sơ đến khi nhận kết quả.
                </p>
              </div>
            </div>

            <div className="relative pl-6 sm:pl-9 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-blue-200">
              {procedure.steps.map((st) => (
                <div key={st.step} className="relative group">
                  <div className="absolute -left-6 sm:-left-9 top-0.5 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#0f2b5c] text-amber-300 text-xs font-bold flex items-center justify-center ring-4 ring-white shadow-xs group-hover:bg-[#991b1b] transition-colors tabular-nums">
                    {st.step}
                  </div>

                  <div className="bg-slate-50/80 p-4 sm:p-5 rounded-xl border border-slate-200/80 group-hover:border-[#0f2b5c]/40 transition-colors space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#0b1e3d]">
                        Bước {st.step}: {st.title}
                      </h3>
                      <span className="text-[11px] font-medium text-slate-600 bg-white px-2.5 py-0.5 rounded border border-slate-200">
                        {st.department}
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {st.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* PILLAR 3: LỆ PHÍ, KẾT QUẢ, PHÁP LÝ & HỎI ĐÁP */}
      {showLegalPillar && (
        <div className="space-y-8">
          {/* 07. Lệ phí quy định & Kết quả thực hiện (Clean 2-Column Split) */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <span className="w-7 h-7 rounded-lg bg-[#0f2b5c] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                  07
                </span>
                <h2 className="text-base font-bold text-[#0b1e3d]">Lệ phí quy định</h2>
              </div>

              <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200/80 space-y-1.5">
                <div className="text-lg font-extrabold text-[#991b1b] tabular-nums">
                  {procedure.fee.amount}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {procedure.fee.note}
                </p>
              </div>

              <div className="text-[11px] text-slate-500">
                Căn cứ thu: <span className="font-medium text-slate-700">{procedure.fee.legalBasis}</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <span className="w-7 h-7 rounded-lg bg-emerald-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  ✓
                </span>
                <h2 className="text-base font-bold text-[#0b1e3d]">Kết quả thực hiện</h2>
              </div>

              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200/80 text-xs sm:text-[13px] text-emerald-950 font-medium leading-relaxed">
                {procedure.result}
              </div>

              <div className="text-[11px] text-slate-500">
                {sec.detailVneidNote}
              </div>
            </div>
          </section>

          {/* 08. Căn cứ pháp lý áp dụng */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#0f2b5c] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                  08
                </span>
                <h2 className="text-lg font-bold text-[#0b1e3d]">Căn cứ pháp lý áp dụng</h2>
              </div>
              <span className="text-xs text-slate-500 tabular-nums">
                {procedure.legalBases.length} văn bản
              </span>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              {procedure.legalBases.map((lb, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-white hover:bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-bold text-slate-900">
                      <Scale className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{lb.documentName}</span>
                    </div>
                    <div className="text-slate-600">
                      Số hiệu: <strong className="text-slate-800">{lb.documentNumber}</strong> ·{' '}
                      <span className="text-[#0f2b5c] font-medium">{lb.article}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-slate-500 font-mono text-[11px]">
                      Hiệu lực: {lb.effectiveDate}
                    </span>
                    {onOpenLegalDoc && (
                      <button
                        type="button"
                        onClick={() => onOpenLegalDoc(lb.documentNumber)}
                        className="px-3 py-1.5 text-xs text-[#0f2b5c] hover:bg-blue-50 rounded-lg border border-slate-200 font-semibold whitespace-nowrap cursor-pointer transition-colors"
                      >
                        Xem văn bản
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 09. Câu hỏi thường gặp */}
          {procedure.faqs.length > 0 && (
            <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
              <div className="border-b border-slate-100 pb-4 flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#0f2b5c] text-amber-300 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                  09
                </span>
                <div>
                  <h2 className="text-lg font-bold text-[#0b1e3d]">
                    Câu hỏi thường gặp về thủ tục này
                  </h2>
                  <p className="text-xs text-slate-500">
                    Giải đáp nhanh những vướng mắc phổ biến của công dân khi chuẩn bị hồ sơ.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {procedure.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-2 text-xs"
                  >
                    <div className="flex items-start gap-2.5 text-[#0b1e3d]">
                      <HelpCircle className="w-4 h-4 text-[#991b1b] shrink-0 mt-0.5" />
                      <span className="text-sm font-bold leading-snug">{faq.question}</span>
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-700 pl-6 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
          {/* Important Notes & Custom Extra Sections (Admin Editable) */}
          {procedure.importantNotes && procedure.importantNotes.length > 0 && (
            <section className="bg-amber-50/70 rounded-2xl border border-amber-200 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-amber-200/80 pb-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
                <h2 className="text-base sm:text-lg font-bold text-amber-950">
                  Lưu ý quan trọng khi thực hiện thủ tục
                </h2>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-amber-950 leading-relaxed">
                {procedure.importantNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-bold text-amber-800 shrink-0 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {procedure.extraSections && procedure.extraSections.length > 0 && (
            <div className="space-y-6">
              {procedure.extraSections.map((extra) => (
                <section
                  key={extra.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-3"
                >
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                    <Bookmark className="w-4 h-4 text-[#0f2b5c] shrink-0" />
                    <h2 className="text-base sm:text-lg font-bold text-[#0b1e3d]">
                      {extra.title}
                    </h2>
                  </div>
                  <div className="text-xs sm:text-[13px] text-slate-700 leading-relaxed whitespace-pre-line">
                    {extra.content}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bottom Action Footer */}
      <div className="no-print bg-[#0b1e3d] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md border border-amber-500/20">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-lg font-bold text-white">
            {sec.detailSupportTitle}
          </h3>
          <p className="text-xs text-slate-300">
            {sec.detailSupportDesc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-semibold border border-white/20 transition-colors whitespace-nowrap cursor-pointer"
          >
            Quay lại danh mục
          </button>

          {procedure.onlineServiceUrl && (
            <a
              href={procedure.onlineServiceUrl}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition-colors shadow-md flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>Nộp hồ sơ trực tuyến ngay</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
